const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const auth = require('../middleware/auth');
const InvoiceService = require('../services/invoiceService');
const NotificationService = require('../services/notificationService');
const router = express.Router();

// Fatura PDF İndir
router.get('/:id/invoice', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product')
      .populate('user');

    if (!order) return res.status(404).json({ message: 'Sipariş bulunamadı' });
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Yetkisiz erişim' });
    }

    const pdfBuffer = await InvoiceService.generateInvoicePDF(order);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=fatura-${order.orderNumber}.pdf`);
    res.send(Buffer.from(pdfBuffer));
  } catch (error) {
    res.status(500).json({ message: 'Fatura oluşturulurken hata oluştu', error: error.message });
  }
});

// Kullanıcının siparişlerini getir
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user.id };
    
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('items.product', 'name images price')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Siparişler alınırken hata oluştu', error: error.message });
  }
});

// Tek sipariş detayı
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images price')
      .populate('user', 'firstName lastName email');

    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Kullanıcı sadece kendi siparişini görebilir (admin hariç)
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bu siparişi görme yetkiniz yok' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Sipariş detayı alınırken hata oluştu', error: error.message });
  }
});

// Yeni sipariş oluştur
router.post('/', auth, async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      shippingMethod,
      notes
    } = req.body;

    // Ürün ve stok kontrolü
    const productChecks = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.product);
        if (!product) {
          throw new Error(`Ürün bulunamadı: ${item.product}`);
        }
        if (product.stock < item.quantity) {
          throw new Error(`Yetersiz stok: ${product.name}`);
        }
        return { product, item };
      })
    );

    // Fiyat hesaplamaları
    let subtotal = 0;
    const orderItems = productChecks.map(({ product, item }) => {
      const price = product.salePrice || product.price;
      
      // Bayi fiyatı kontrolü
      let finalPrice = price;
      if (req.user.role === 'dealer' && req.user.dealerInfo) {
        const specialPrice = req.user.dealerInfo.specialPrices?.find(
          sp => sp.product.toString() === product._id.toString()
        );
        if (specialPrice) {
          finalPrice = specialPrice.price;
        } else if (req.user.dealerInfo.discountRate > 0) {
          finalPrice = price * (1 - req.user.dealerInfo.discountRate / 100);
        }
      }

      subtotal += finalPrice * item.quantity;
      
      return {
        product: product._id,
        quantity: item.quantity,
        price: finalPrice,
        variant: item.variant
      };
    });

    const tax = subtotal * 0.18; // %18 KDV
    const shippingCost = subtotal >= 500 ? 0 : 49.90; // Ücretsiz kargo limiti
    const total = subtotal + tax + shippingCost;

    // Sipariş oluştur
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      subtotal,
      tax,
      shippingCost,
      total,
      shippingAddress,
      billingAddress,
      paymentMethod,
      shippingMethod,
      notes
    });

    await order.save();

    // Stok güncelle
    await Promise.all(
      productChecks.map(({ product, item }) =>
        Product.findByIdAndUpdate(
          product._id,
          { 
            $inc: { 
              stock: -item.quantity,
              soldCount: item.quantity
            }
          }
        )
      )
    );

    // Puan Sistemi: Her 100 TL alışverişe 1 puan (1 TL) kazan
    const earnedPoints = Math.floor(total / 100);

    // Kullanıcı toplam harcamasını ve puanlarını güncelle
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 
        totalSpent: total,
        points: earnedPoints
      }
    });

    // Socket bildirimi gönder
    if (global.socketHelpers) {
      global.socketHelpers.sendAdminNotification({
        type: 'new_order',
        message: `Yeni sipariş: ${order.orderNumber}`,
        orderId: order._id
      });
    }

    // Sipariş kaydedildikten sonra SMS gönder (Hata olsa bile sipariş sürecini bozmasın)
    const savedOrder = await Order.findById(order._id).populate('user');
    NotificationService.sendOrderConfirmationSMS(savedOrder).catch(err => console.error('SMS Hatası:', err));

    res.status(201).json({ message: 'Sipariş başarıyla oluşturuldu', order });
  } catch (error) {
    res.status(400).json({ message: 'Sipariş oluşturulurken hata oluştu', error: error.message });
  }
});

// Sipariş iptal et
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Kullanıcı sadece kendi siparişini iptal edebilir
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bu siparişi iptal etme yetkiniz yok' });
    }

    // Sadece beklemede olan siparişler iptal edilebilir
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Bu sipariş artık iptal edilemez' });
    }

    order.status = 'cancelled';
    await order.save();

    // Stok iade et
    await Promise.all(
      order.items.map(item =>
        Product.findByIdAndUpdate(
          item.product,
          { 
            $inc: { 
              stock: item.quantity,
              soldCount: -item.quantity
            }
          }
        )
      )
    );

    res.json({ message: 'Sipariş başarıyla iptal edildi', order });
  } catch (error) {
    res.status(500).json({ message: 'Sipariş iptal edilirken hata oluştu', error: error.message });
  }
});

// Sipariş durumunu takip et
router.get('/:id/tracking', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images');

    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Kullanıcı sadece kendi siparişini takip edebilir
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bu siparişi takip etme yetkiniz yok' });
    }

    const trackingInfo = {
      orderNumber: order.orderNumber,
      status: order.status,
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
      timeline: [
        { 
          status: 'pending', 
          label: 'Sipariş Alındı', 
          completed: true,
          date: order.createdAt
        },
        { 
          status: 'confirmed', 
          label: 'Sipariş Onaylandı', 
          completed: ['confirmed', 'processing', 'shipped', 'delivered'].includes(order.status),
          date: order.status === 'confirmed' ? order.updatedAt : null
        },
        { 
          status: 'processing', 
          label: 'Hazırlanıyor', 
          completed: ['processing', 'shipped', 'delivered'].includes(order.status),
          date: order.status === 'processing' ? order.updatedAt : null
        },
        { 
          status: 'shipped', 
          label: 'Kargoya Verildi', 
          completed: ['shipped', 'delivered'].includes(order.status),
          date: order.status === 'shipped' ? order.updatedAt : null
        },
        { 
          status: 'delivered', 
          label: 'Teslim Edildi', 
          completed: order.status === 'delivered',
          date: order.status === 'delivered' ? order.updatedAt : null
        }
      ]
    };

    res.json(trackingInfo);
  } catch (error) {
    res.status(500).json({ message: 'Takip bilgisi alınırken hata oluştu', error: error.message });
  }
});

// Sipariş tekrarla
router.post('/:id/reorder', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Kullanıcı sadece kendi siparişini tekrarlayabilir
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bu siparişi tekrarlama yetkiniz yok' });
    }

    // Stok kontrolü
    const availableItems = [];
    const unavailableItems = [];

    for (const item of order.items) {
      if (item.product.isActive && item.product.stock >= item.quantity) {
        availableItems.push(item);
      } else {
        unavailableItems.push({
          name: item.product.name,
          reason: item.product.isActive ? 'Yetersiz stok' : 'Ürün artık satışta değil'
        });
      }
    }

    res.json({
      availableItems: availableItems.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        variant: item.variant
      })),
      unavailableItems
    });
  } catch (error) {
    res.status(500).json({ message: 'Sipariş tekrarlanırken hata oluştu', error: error.message });
  }
});

module.exports = router; 