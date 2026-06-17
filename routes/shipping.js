const express = require('express');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const ShippingService = require('../services/shippingService');
const router = express.Router();

// KARGO FİRMASI ENTEGRASYONLARI

// Kargo fiyat hesaplama
router.post('/calculate-shipping', async (req, res, next) => {
  try {
    const { items, shippingAddress, cargoCompany = 'yurtici' } = req.body;

    // Toplam ağırlık hesaplama
    let totalWeight = 0;
    items.forEach(item => {
      totalWeight += (item.weight || 0.5) * item.quantity;
    });

    const result = await ShippingService.calculateRates(cargoCompany, {
      totalWeight,
      shippingAddress
    });

    res.json({
      cargoCompany,
      totalWeight,
      shippingAddress,
      ...result
    });

  } catch (error) {
    next(error);
  }
});

// TÜM KARGO FİRMALARI İÇİN FİYAT KARŞILAŞTIRMA
router.post('/compare-shipping', async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;

    let totalWeight = 0;
    items.forEach(item => {
      totalWeight += (item.weight || 0.5) * item.quantity;
    });

    const providers = ['yurtici', 'mng', 'aras'];
    const shippingOptions = await Promise.all(providers.map(async (provider) => {
      const result = await ShippingService.calculateRates(provider, { totalWeight, shippingAddress });
      return {
        company: result.provider,
        code: provider,
        ...result
      };
    }));

    // Fiyata göre sırala
    shippingOptions.sort((a, b) => a.cost - b.cost);

    res.json({
      totalWeight,
      shippingAddress,
      options: shippingOptions,
      recommended: shippingOptions[0]
    });

  } catch (error) {
    next(error);
  }
});

const NotificationService = require('../services/notificationService');

// KARGO TAKİP NUMARASI OLUŞTUR
router.post('/create-shipment', [auth, adminAuth], async (req, res, next) => {
  try {
    const { orderId, cargoCompany } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    // Basit takip numarası oluşturma (Gerçek API'lar burada çağrılacak)
    const trackingNumber = `${cargoCompany.toUpperCase()}${Date.now()}`;
    const estimatedDelivery = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    // Siparişi güncelle
    const updatedOrder = await Order.findByIdAndUpdate(orderId, {
      'shipping.company': cargoCompany,
      'shipping.trackingNumber': trackingNumber,
      'shipping.estimatedDelivery': estimatedDelivery,
      'shipping.status': 'shipped',
      status: 'shipped'
    }, { new: true });

    // SMS Gönder
    NotificationService.sendShippingSMS(updatedOrder).catch(err => console.error('SMS Hatası:', err));

    res.json({
      success: true,
      trackingNumber,
      cargoCompany,
      estimatedDelivery,
      message: 'Kargo gönderi oluşturuldu'
    });

  } catch (error) {
    next(error);
  }
});

// KARGO TAKİP SORGULAMA
router.get('/track/:trackingNumber', async (req, res, next) => {
  try {
    const { trackingNumber } = req.params;

    const order = await Order.findOne({ 'shipping.trackingNumber': trackingNumber });
    
    if (!order) {
      return res.status(404).json({ message: 'Takip numarası bulunamadı' });
    }

    // Simüle edilmiş takip geçmişi
    const trackingHistory = [
      { status: 'Sipariş Hazırlandı', date: order.createdAt },
      { status: 'Kargoya Verildi', date: order.updatedAt },
      { status: 'Transfer Merkezinde', date: new Date() }
    ];

    res.json({
      trackingNumber,
      company: order.shipping.company,
      status: 'Transfer Merkezinde',
      history: trackingHistory,
      estimatedDelivery: order.shipping.estimatedDelivery
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;
