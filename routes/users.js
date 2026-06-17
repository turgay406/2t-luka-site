const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

// KULLANICI PROFİL YÖNETİMİ

// Profil bilgilerini getir
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    res.json(user);

  } catch (error) {
    res.status(500).json({ message: 'Profil bilgileri alınırken hata', error: error.message });
  }
});

// Profil güncelle
router.put('/profile', auth, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, addresses, preferences } = req.body;

    // Email benzersizlik kontrolü
    if (email) {
      const existingUser = await User.findOne({ 
        email, 
        _id: { $ne: req.user.id } 
      });
      
      if (existingUser) {
        return res.status(400).json({ message: 'Bu email zaten kullanılıyor' });
      }
    }

    const updateData = {
      firstName,
      lastName,
      email,
      phone,
      addresses,
      preferences,
      updatedAt: new Date()
    };

    // Undefined değerleri temizle
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profil başarıyla güncellendi',
      user
    });

  } catch (error) {
    res.status(500).json({ message: 'Profil güncellenirken hata', error: error.message });
  }
});

// Şifre değiştir
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Mevcut şifre ve yeni şifre gerekli' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Yeni şifre en az 6 karakter olmalı' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    // Mevcut şifre kontrolü
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mevcut şifre yanlış' });
    }

    // Yeni şifreyi hashle (salt rounds: 12 - User model pre-save hook ile tutarlı)
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await User.findByIdAndUpdate(req.user.id, {
      password: hashedPassword,
      updatedAt: new Date()
    });

    res.json({ message: 'Şifre başarıyla değiştirildi' });

  } catch (error) {
    res.status(500).json({ message: 'Şifre değiştirilirken hata', error: error.message });
  }
});

// Adres ekle
router.post('/addresses', auth, async (req, res) => {
  try {
    const { title, firstName, lastName, phone, address, city, district, postalCode, isDefault } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    const newAddress = {
      title,
      firstName,
      lastName,
      phone,
      address,
      city,
      district,
      postalCode,
      isDefault: isDefault || false
    };

    // Eğer varsayılan adres ise, diğerlerini false yap
    if (newAddress.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push(newAddress);
    await user.save();

    res.json({
      message: 'Adres başarıyla eklendi',
      address: user.addresses[user.addresses.length - 1]
    });

  } catch (error) {
    res.status(500).json({ message: 'Adres eklenirken hata', error: error.message });
  }
});

// Adres güncelle
router.put('/addresses/:addressId', auth, async (req, res) => {
  try {
    const { addressId } = req.params;
    const updateData = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === addressId);
    if (addressIndex === -1) {
      return res.status(404).json({ message: 'Adres bulunamadı' });
    }

    // Eğer varsayılan adres yapılıyorsa, diğerlerini false yap
    if (updateData.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    // Adresi güncelle
    Object.keys(updateData).forEach(key => {
      user.addresses[addressIndex][key] = updateData[key];
    });

    await user.save();

    res.json({
      message: 'Adres başarıyla güncellendi',
      address: user.addresses[addressIndex]
    });

  } catch (error) {
    res.status(500).json({ message: 'Adres güncellenirken hata', error: error.message });
  }
});

// Adres sil
router.delete('/addresses/:addressId', auth, async (req, res) => {
  try {
    const { addressId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === addressId);
    if (addressIndex === -1) {
      return res.status(404).json({ message: 'Adres bulunamadı' });
    }

    user.addresses.splice(addressIndex, 1);
    await user.save();

    res.json({ message: 'Adres başarıyla silindi' });

  } catch (error) {
    res.status(500).json({ message: 'Adres silinirken hata', error: error.message });
  }
});

// Sipariş geçmişi
router.get('/orders', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = { user: req.user.id };
    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('items.product', 'name images price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Sipariş geçmişi alınırken hata', error: error.message });
  }
});

// Sipariş detayı
router.get('/orders/:orderId', auth, async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user.id
    }).populate('items.product', 'name images price');

    if (!order) {
      return res.status(404).json({ message: 'Sipariş bulunamadı' });
    }

    res.json(order);

  } catch (error) {
    res.status(500).json({ message: 'Sipariş detayı alınırken hata', error: error.message });
  }
});

// Favori ürünler
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'name images price salePrice rating reviews stock');

    res.json(user.favorites || []);

  } catch (error) {
    res.status(500).json({ message: 'Favori ürünler alınırken hata', error: error.message });
  }
});

// Favorilere ekle/çıkar
router.post('/favorites/:productId', auth, async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    const favoriteIndex = user.favorites.indexOf(productId);
    let message;

    if (favoriteIndex > -1) {
      // Favorilerden çıkar
      user.favorites.splice(favoriteIndex, 1);
      message = 'Ürün favorilerden çıkarıldı';
    } else {
      // Favorilere ekle
      user.favorites.push(productId);
      message = 'Ürün favorilere eklendi';
    }

    await user.save();

    res.json({
      message,
      favorites: user.favorites
    });

  } catch (error) {
    res.status(500).json({ message: 'Favori işlemi yapılırken hata', error: error.message });
  }
});

// DEALER YÖNETİMİ (Admin Only)

// Kullanıcı istatistikleri (/:userId route'undan önce tanımlanmalı)
router.get('/stats/overview', [auth, adminAuth], async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          active: {
            $sum: { $cond: ['$isActive', 1, 0] }
          }
        }
      }
    ]);

    const totalUsers = await User.countDocuments();
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    });

    res.json({
      totalUsers,
      newUsersThisMonth,
      roleBreakdown: stats,
      activeUsers: await User.countDocuments({ isActive: true })
    });

  } catch (error) {
    res.status(500).json({ message: 'Kullanıcı istatistikleri alınırken hata', error: error.message });
  }
});

// Tüm kullanıcıları listele
router.get('/', [auth, adminAuth], async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Kullanıcılar alınırken hata', error: error.message });
  }
});

// Kullanıcı detayı (Admin)
router.get('/:userId', [auth, adminAuth], async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    // Kullanıcının sipariş istatistikleri
    const orderStats = await Order.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' }
        }
      }
    ]);

    res.json({
      user,
      stats: orderStats[0] || {
        totalOrders: 0,
        totalSpent: 0,
        avgOrderValue: 0
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Kullanıcı detayı alınırken hata', error: error.message });
  }
});

// Dealer oluştur
router.post('/create-dealer', [auth, adminAuth], async (req, res) => {
  try {
    const { 
      firstName, 
      lastName, 
      email, 
      phone, 
      company,
      discountRate,
      addresses,
      isActive = true
    } = req.body;

    // Email kontrolü
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Bu email zaten kayıtlı' });
    }

    // Geçici şifre oluştur (User pre-save hook otomatik hashleyecek)
    const tempPassword = Math.random().toString(36).slice(-8);

    const dealer = new User({
      firstName,
      lastName,
      email,
      phone,
      password: tempPassword,
      role: 'dealer',
      company,
      dealerInfo: {
        discountRate: discountRate || 0,
        isActive
      },
      addresses: addresses || [],
      isActive
    });

    await dealer.save();

    // Şifre bilgisini email ile gönder (simulated)
    console.log(`Dealer oluşturuldu: ${email} - Geçici şifre: ${tempPassword}`);

    res.json({
      message: 'Dealer başarıyla oluşturuldu',
      dealer: {
        ...dealer.toObject(),
        password: undefined,
        tempPassword // Sadece bu response için
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Dealer oluşturulurken hata', error: error.message });
  }
});

// Dealer güncelle
router.put('/dealer/:userId', [auth, adminAuth], async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    if (user.role !== 'dealer') {
      return res.status(400).json({ message: 'Bu kullanıcı dealer değil' });
    }

    // Dealer özel bilgilerini güncelle
    if (updateData.discountRate !== undefined) {
      user.dealerInfo.discountRate = updateData.discountRate;
    }
    if (updateData.dealerActive !== undefined) {
      user.dealerInfo.isActive = updateData.dealerActive;
    }

    // Genel bilgileri güncelle
    Object.keys(updateData).forEach(key => {
      if (key !== 'discountRate' && key !== 'dealerActive' && updateData[key] !== undefined) {
        user[key] = updateData[key];
      }
    });

    user.updatedAt = new Date();
    await user.save();

    res.json({
      message: 'Dealer başarıyla güncellendi',
      user: { ...user.toObject(), password: undefined }
    });

  } catch (error) {
    res.status(500).json({ message: 'Dealer güncellenirken hata', error: error.message });
  }
});

// Kullanıcı durumunu değiştir
router.put('/:userId/status', [auth, adminAuth], async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { 
        isActive,
        updatedAt: new Date()
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    res.json({
      message: `Kullanıcı ${isActive ? 'aktif' : 'pasif'} edildi`,
      user
    });

  } catch (error) {
    res.status(500).json({ message: 'Kullanıcı durumu değiştirilirken hata', error: error.message });
  }
});

// Kullanıcı sil
router.delete('/:userId', [auth, adminAuth], async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    // Kullanıcının aktif siparişi var mı kontrol et
    const activeOrders = await Order.countDocuments({
      user: userId,
      status: { $in: ['pending', 'confirmed', 'shipped'] }
    });

    if (activeOrders > 0) {
      return res.status(400).json({ 
        message: 'Aktif siparişi olan kullanıcı silinemez' 
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({ message: 'Kullanıcı başarıyla silindi' });

  } catch (error) {
    res.status(500).json({ message: 'Kullanıcı silinirken hata', error: error.message });
  }
});

module.exports = router; 