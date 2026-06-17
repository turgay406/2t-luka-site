const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Campaign = require('../models/Campaign');
const Banner = require('../models/Banner');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const multer = require('multer');
const cloudinary = require('../utils/cloudinary');

// Middleware - Tüm admin route'ları için yetki kontrolü
router.use(auth);
router.use(adminAuth);

// Dashboard İstatistikleri
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));

    const stats = await Promise.all([
      // Toplam sayılar
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Order.countDocuments(),
      
      // Bu ay
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfMonth }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      
      // Bu hafta
      Order.countDocuments({ createdAt: { $gte: startOfWeek } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfWeek }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      
      // En çok satan ürünler
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' } } },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } }
      ]),
      
      // Son siparişler
      Order.find().sort({ createdAt: -1 }).limit(10).populate('user', 'firstName lastName email')
    ]);

    res.json({
      totalCustomers: stats[0],
      totalProducts: stats[1],
      totalOrders: stats[2],
      monthlyOrders: stats[3],
      monthlyRevenue: stats[4][0]?.total || 0,
      weeklyOrders: stats[5],
      weeklyRevenue: stats[6][0]?.total || 0,
      topProducts: stats[7],
      recentOrders: stats[8]
    });
  } catch (error) {
    res.status(500).json({ message: 'Dashboard verileri alınırken hata oluştu', error: error.message });
  }
});

// ÜRÜN YÖNETİMİ
router.get('/products', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category, brand, status } = req.query;
    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (status) query.isActive = status === 'active';

    const products = await Product.find(query)
      .populate('category', 'name')
      .populate('brand', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Ürünler alınırken hata oluştu', error: error.message });
  }
});

router.post('/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: 'Ürün oluşturulurken hata oluştu', error: error.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: 'Ürün güncellenirken hata oluştu', error: error.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Ürün bulunamadı' });
    res.json({ message: 'Ürün başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ message: 'Ürün silinirken hata oluştu', error: error.message });
  }
});

// TOPLU ÜRÜN İŞLEMLERİ
router.post('/products/bulk-import', async (req, res) => {
  try {
    const { products } = req.body;
    const results = await Product.insertMany(products, { ordered: false });
    res.json({ message: `${results.length} ürün başarıyla içe aktarıldı`, results });
  } catch (error) {
    res.status(400).json({ message: 'Toplu ürün içe aktarımında hata oluştu', error: error.message });
  }
});

router.post('/products/bulk-update', async (req, res) => {
  try {
    const { updates } = req.body;
    const promises = updates.map(update => 
      Product.findByIdAndUpdate(update.id, update.data, { new: true })
    );
    const results = await Promise.all(promises);
    res.json({ message: 'Ürünler başarıyla güncellendi', results });
  } catch (error) {
    res.status(400).json({ message: 'Toplu ürün güncellemesinde hata oluştu', error: error.message });
  }
});

// SİPARİŞ YÖNETİMİ
router.get('/orders', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, dateFrom, dateTo, search } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.lastName': { $regex: search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(query)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Siparişler alınırken hata oluştu', error: error.message });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status, trackingNumber, notes } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, trackingNumber, notes, updatedAt: new Date() },
      { new: true }
    );
    
    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    
    // Durum değişikliği bildirimi gönder
    // await sendOrderStatusNotification(order);
    
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Sipariş durumu güncellenirken hata oluştu', error: error.message });
  }
});

// KULLANICI YÖNETİMİ
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = {};
    
    if (role && role !== 'all') query.role = role;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Kullanıcılar alınırken hata oluştu', error: error.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const { password, ...updateData } = req.body || {};

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı' });

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined) {
        user[key] = updateData[key];
      }
    });

    if (typeof password === 'string' && password.trim() !== '') {
      user.password = password;
    }

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;
    res.json(userObj);
  } catch (error) {
    res.status(400).json({ message: 'Kullanıcı güncellenirken hata oluştu', error: error.message });
  }
});

// KATEGORİ YÖNETİMİ
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ order: 1, name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Kategoriler alınırken hata oluştu', error: error.message });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const category = new Category(req.body);
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: 'Kategori oluşturulurken hata oluştu', error: error.message });
  }
});

// KAMPANYA YÖNETİMİ
router.get('/campaigns', async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ message: 'Kampanyalar alınırken hata oluştu', error: error.message });
  }
});

router.post('/campaigns', async (req, res) => {
  try {
    const campaign = new Campaign(req.body);
    await campaign.save();
    res.status(201).json(campaign);
  } catch (error) {
    res.status(400).json({ message: 'Kampanya oluşturulurken hata oluştu', error: error.message });
  }
});

// BANNER YÖNETİMİ
router.get('/banners', async (req, res) => {
  try {
    const banners = await Banner.find().sort({ order: 1 });
    res.json(banners);
  } catch (error) {
    res.status(500).json({ message: 'Bannerlar alınırken hata oluştu', error: error.message });
  }
});

router.post('/banners', async (req, res) => {
  try {
    const banner = new Banner(req.body);
    await banner.save();
    res.status(201).json(banner);
  } catch (error) {
    res.status(400).json({ message: 'Banner oluşturulurken hata oluştu', error: error.message });
  }
});

// ANALİTİK RAPORLAR
router.get('/analytics/sales', async (req, res) => {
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
          totalSales: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(salesData);
  } catch (error) {
    res.status(500).json({ message: 'Satış analitikleri alınırken hata oluştu', error: error.message });
  }
});

router.get('/analytics/products', async (req, res) => {
  try {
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
      { $limit: 20 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productInfo'
        }
      }
    ]);

    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ message: 'Ürün analitikleri alınırken hata oluştu', error: error.message });
  }
});

module.exports = router; 
