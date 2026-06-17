const express = require('express');
const Campaign = require('../models/Campaign');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Aktif kampanyaları getir
router.get('/campaigns', async (req, res) => {
  try {
    const now = new Date();
    const campaigns = await Campaign.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now }
    })
    .populate('conditions.products', 'name price images')
    .populate('conditions.categories', 'name')
    .populate('conditions.brands', 'name')
    .sort({ priority: -1 });

    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ message: 'Kampanyalar alınırken hata oluştu', error: error.message });
  }
});

// Kupon doğrula
router.post('/coupons/validate', auth, async (req, res) => {
  try {
    const { code, cartTotal, items } = req.body;

    const campaign = await Campaign.findOne({
      couponCode: code,
      isActive: true,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() }
    })
    .populate('conditions.products')
    .populate('conditions.categories')
    .populate('conditions.brands');

    if (!campaign) {
      return res.json({ valid: false, message: 'Geçersiz kupon kodu' });
    }

    // Kullanım limiti kontrolü
    if (campaign.usageLimit && campaign.usedCount >= campaign.usageLimit) {
      return res.json({ valid: false, message: 'Kupon kullanım limiti doldu' });
    }

    // Kullanıcı başına limit kontrolü
    if (campaign.usageLimitPerUser) {
      const userUsageCount = await Order.countDocuments({
        user: req.user.id,
        'appliedCoupons.code': code
      });

      if (userUsageCount >= campaign.usageLimitPerUser) {
        return res.json({ valid: false, message: 'Bu kuponu daha fazla kullanamazsınız' });
      }
    }

    // Koşul kontrolleri
    const conditions = campaign.conditions;

    // Minimum/maksimum tutar kontrolü
    if (conditions.minAmount && cartTotal < conditions.minAmount) {
      return res.json({ 
        valid: false, 
        message: `Minimum ${conditions.minAmount}₺ alışveriş yapmalısınız` 
      });
    }

    if (conditions.maxAmount && cartTotal > conditions.maxAmount) {
      return res.json({ 
        valid: false, 
        message: `Maksimum ${conditions.maxAmount}₺ için geçerlidir` 
      });
    }

    // Ürün/kategori/marka kontrolü
    let eligibleItems = items;

    if (conditions.products && conditions.products.length > 0) {
      eligibleItems = items.filter(item => 
        conditions.products.some(p => p._id.toString() === item.product._id)
      );
    }

    if (conditions.categories && conditions.categories.length > 0) {
      eligibleItems = eligibleItems.filter(item => 
        conditions.categories.some(c => c._id.toString() === item.product.category)
      );
    }

    if (conditions.brands && conditions.brands.length > 0) {
      eligibleItems = eligibleItems.filter(item => 
        conditions.brands.some(b => b._id.toString() === item.product.brand)
      );
    }

    if (eligibleItems.length === 0) {
      return res.json({ 
        valid: false, 
        message: 'Sepetinizde kampanya kapsamındaki ürün bulunamadı' 
      });
    }

    // Kullanıcı grubu kontrolü
    if (conditions.userGroups && conditions.userGroups.length > 0) {
      if (!conditions.userGroups.includes(req.user.role)) {
        return res.json({ 
          valid: false, 
          message: 'Bu kupon sizin kullanıcı grubunuz için geçerli değil' 
        });
      }
    }

    // İlk sipariş kontrolü
    if (conditions.firstOrder) {
      const existingOrderCount = await Order.countDocuments({ user: req.user.id });
      if (existingOrderCount > 0) {
        return res.json({ 
          valid: false, 
          message: 'Bu kupon sadece ilk siparişinizde geçerlidir' 
        });
      }
    }

    // İndirim hesaplama
    let discountAmount = 0;
    const eligibleTotal = eligibleItems.reduce((total, item) => {
      const price = item.product.salePrice || item.product.price;
      return total + (price * item.quantity);
    }, 0);

    switch (campaign.type) {
      case 'percentage':
        discountAmount = eligibleTotal * (campaign.value / 100);
        break;
      case 'fixed':
        discountAmount = Math.min(campaign.value, eligibleTotal);
        break;
      case 'free_shipping':
        discountAmount = 29.99; // Kargo ücreti
        break;
      default:
        discountAmount = 0;
    }

    res.json({
      valid: true,
      discountAmount: Math.round(discountAmount * 100) / 100,
      type: campaign.type,
      description: campaign.description
    });

  } catch (error) {
    res.status(500).json({ valid: false, message: 'Kupon doğrulanırken hata oluştu' });
  }
});

// Sepet hatırlatma e-postası gönder
router.post('/cart-reminder', auth, async (req, res) => {
  try {
    const { cartItems } = req.body;
    
    // E-posta gönderme işlemi burada yapılacak
    // Şimdilik basit bir response döndürüyoruz
    
    res.json({ 
      message: 'Sepet hatırlatma e-postası gönderildi',
      reminderSent: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Hatırlatma gönderilirken hata oluştu' });
  }
});

// Çıkış teklifi oluştur
router.post('/exit-offer', async (req, res) => {
  try {
    const { cartTotal, userInfo } = req.body;

    // Dinamik teklif oluşturma mantığı
    let offerPercentage = 10; // Varsayılan %10
    
    if (cartTotal > 500) {
      offerPercentage = 15;
    } else if (cartTotal > 200) {
      offerPercentage = 12;
    }

    const offer = {
      title: 'Bekleyin! Size Özel Teklif!',
      message: `Alışverişinizi tamamlamadan önce %${offerPercentage} indirim kazanın!`,
      discountCode: `EXIT${offerPercentage}`,
      discountPercentage: offerPercentage,
      validUntil: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 saat geçerli
      minAmount: Math.max(50, cartTotal * 0.8) // Minimum tutar
    };

    res.json(offer);
  } catch (error) {
    res.status(500).json({ message: 'Çıkış teklifi oluşturulurken hata oluştu' });
  }
});

// Kişiselleştirilmiş ürün önerileri
router.get('/recommendations', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Kullanıcının geçmiş siparişlerine göre öneri algoritması
    const userOrders = await Order.find({ user: userId })
      .populate('items.product', 'category brand tags');

    // Kategori ve marka tercihlerini analiz et
    const categoryPreferences = {};
    const brandPreferences = {};
    const tagPreferences = {};

    userOrders.forEach(order => {
      order.items.forEach(item => {
        if (item.product.category) {
          categoryPreferences[item.product.category] = 
            (categoryPreferences[item.product.category] || 0) + item.quantity;
        }
        if (item.product.brand) {
          brandPreferences[item.product.brand] = 
            (brandPreferences[item.product.brand] || 0) + item.quantity;
        }
        if (item.product.tags) {
          item.product.tags.forEach(tag => {
            tagPreferences[tag] = (tagPreferences[tag] || 0) + 1;
          });
        }
      });
    });

    // En çok tercih edilen kategorilerden öneriler getir
    const topCategories = Object.keys(categoryPreferences)
      .sort((a, b) => categoryPreferences[b] - categoryPreferences[a])
      .slice(0, 3);

    let recommendations = [];
    
    if (topCategories.length > 0) {
      const Product = require('../models/Product');
      recommendations = await Product.find({
        category: { $in: topCategories },
        isActive: true
      })
      .populate('category', 'name')
      .populate('brand', 'name')
      .sort({ soldCount: -1, rating: -1 })
      .limit(12);
    }

    res.json({
      recommendations,
      preferences: {
        categories: categoryPreferences,
        brands: brandPreferences,
        tags: tagPreferences
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Öneriler alınırken hata oluştu' });
  }
});

// Puan sistemi - Puan kazanma
router.post('/points/earn', auth, async (req, res) => {
  try {
    const { orderId, action = 'purchase' } = req.body;

    let pointsEarned = 0;
    
    if (action === 'purchase') {
      const order = await Order.findById(orderId);
      if (order && order.user.toString() === req.user.id) {
        // Her 10₺ için 1 puan
        pointsEarned = Math.floor(order.total / 10);
      }
    } else if (action === 'review') {
      pointsEarned = 25; // Ürün yorumu için 25 puan
    } else if (action === 'referral') {
      pointsEarned = 100; // Arkadaş davet için 100 puan
    }

    if (pointsEarned > 0) {
      await User.findByIdAndUpdate(req.user.id, {
        $inc: { points: pointsEarned }
      });

      res.json({
        message: `${pointsEarned} puan kazandınız!`,
        pointsEarned,
        action
      });
    } else {
      res.json({ message: 'Puan kazanılamadı' });
    }

  } catch (error) {
    res.status(500).json({ message: 'Puan işleminde hata oluştu' });
  }
});

// Puan kullanma
router.post('/points/redeem', auth, async (req, res) => {
  try {
    const { pointsToRedeem } = req.body;
    
    const user = await User.findById(req.user.id);
    
    if (user.points < pointsToRedeem) {
      return res.status(400).json({ message: 'Yetersiz puan' });
    }

    // 100 puan = 10₺ indirim
    const discountAmount = pointsToRedeem / 10;

    await User.findByIdAndUpdate(req.user.id, {
      $inc: { points: -pointsToRedeem }
    });

    res.json({
      message: `${pointsToRedeem} puan kullanıldı`,
      discountAmount,
      remainingPoints: user.points - pointsToRedeem
    });

  } catch (error) {
    res.status(500).json({ message: 'Puan kullanımında hata oluştu' });
  }
});

// WhatsApp sipariş işlemi
router.post('/whatsapp-order', async (req, res) => {
  try {
    const { 
      customerInfo, 
      items, 
      notes,
      phoneNumber 
    } = req.body;

    // WhatsApp API entegrasyonu burada yapılacak
    // Şimdilik basit bir sipariş oluşturma simülasyonu
    
    const orderData = {
      customerName: customerInfo.name,
      customerPhone: phoneNumber,
      items: items,
      notes: notes,
      source: 'whatsapp',
      createdAt: new Date()
    };

    // WhatsApp mesajı formatla
    const whatsappMessage = `
🛍️ *Yeni WhatsApp Siparişi*

👤 Müşteri: ${orderData.customerName}
📱 Telefon: ${orderData.customerPhone}

🛒 *Ürünler:*
${items.map(item => `• ${item.name} - ${item.quantity} adet`).join('\n')}

📝 *Not:* ${notes || 'Yok'}

⏰ Sipariş Saati: ${new Date().toLocaleString('tr-TR')}
    `;

    res.json({
      success: true,
      message: 'WhatsApp siparişi alındı',
      orderData,
      whatsappMessage
    });

  } catch (error) {
    res.status(500).json({ message: 'WhatsApp siparişi işlenirken hata oluştu' });
  }
});

module.exports = router; 