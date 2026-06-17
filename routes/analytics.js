const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

// Middleware
router.use(auth);
router.use(adminAuth);

// Genel istatistikler
router.get('/overview', async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      revenueGrowth,
      orderGrowth
    ] = await Promise.all([
      // Toplam gelir
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: startDate } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      // Toplam sipariş
      Order.countDocuments({ createdAt: { $gte: startDate } }),
      // Toplam müşteri
      User.countDocuments({ role: 'customer', createdAt: { $gte: startDate } }),
      // Toplam ürün
      Product.countDocuments({ isActive: true }),
      // Gelir büyümesi (önceki dönemle karşılaştırma)
      Order.aggregate([
        { 
          $match: { 
            status: { $ne: 'cancelled' }, 
            createdAt: { 
              $gte: new Date(startDate.getTime() - (days * 24 * 60 * 60 * 1000)),
              $lt: startDate
            } 
          } 
        },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      // Sipariş büyümesi
      Order.countDocuments({
        createdAt: { 
          $gte: new Date(startDate.getTime() - (days * 24 * 60 * 60 * 1000)),
          $lt: startDate
        }
      })
    ]);

    const currentRevenue = totalRevenue[0]?.total || 0;
    const previousRevenue = revenueGrowth[0]?.total || 0;
    const revenueGrowthPercent = previousRevenue > 0 
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 
      : 0;

    const orderGrowthPercent = orderGrowth > 0 
      ? ((totalOrders - orderGrowth) / orderGrowth) * 100 
      : 0;

    res.json({
      totalRevenue: currentRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      revenueGrowth: revenueGrowthPercent,
      orderGrowth: orderGrowthPercent,
      averageOrderValue: totalOrders > 0 ? currentRevenue / totalOrders : 0
    });
  } catch (error) {
    res.status(500).json({ message: 'İstatistikler alınırken hata oluştu' });
  }
});

// Satış trendi
router.get('/sales-trend', async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const salesData = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(salesData);
  } catch (error) {
    res.status(500).json({ message: 'Satış trendi alınırken hata oluştu' });
  }
});

// En çok satan ürünler
router.get('/top-products', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' }
    ]);

    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ message: 'En çok satan ürünler alınırken hata oluştu' });
  }
});

// Kategori performansı
router.get('/category-performance', async (req, res) => {
  try {
    const categoryStats = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json(categoryStats);
  } catch (error) {
    res.status(500).json({ message: 'Kategori performansı alınırken hata oluştu' });
  }
});

// Müşteri analizi
router.get('/customer-analysis', async (req, res) => {
  try {
    const [
      newCustomers,
      returningCustomers,
      topCustomers,
      customersByLocation
    ] = await Promise.all([
      // Yeni müşteriler (ilk siparişi son 30 gün içinde)
      User.aggregate([
        {
          $lookup: {
            from: 'orders',
            localField: '_id',
            foreignField: 'user',
            as: 'orders'
          }
        },
        {
          $match: {
            'orders.0.createdAt': { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          }
        },
        { $count: 'newCustomers' }
      ]),
      
      // Tekrar eden müşteriler
      Order.aggregate([
        {
          $group: {
            _id: '$user',
            orderCount: { $sum: 1 }
          }
        },
        { $match: { orderCount: { $gt: 1 } } },
        { $count: 'returningCustomers' }
      ]),

      // En çok harcama yapan müşteriler
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$user',
            totalSpent: { $sum: '$total' },
            orderCount: { $sum: 1 }
          }
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' }
      ]),

      // Şehir bazında müşteri dağılımı
      Order.aggregate([
        {
          $group: {
            _id: '$shippingAddress.city',
            customerCount: { $addToSet: '$user' },
            orderCount: { $sum: 1 }
          }
        },
        {
          $project: {
            city: '$_id',
            customerCount: { $size: '$customerCount' },
            orderCount: 1
          }
        },
        { $sort: { customerCount: -1 } },
        { $limit: 10 }
      ])
    ]);

    res.json({
      newCustomers: newCustomers[0]?.newCustomers || 0,
      returningCustomers: returningCustomers[0]?.returningCustomers || 0,
      topCustomers,
      customersByLocation
    });
  } catch (error) {
    res.status(500).json({ message: 'Müşteri analizi alınırken hata oluştu' });
  }
});

module.exports = router; 