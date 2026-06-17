const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

const readJwtSecretOrNull = () => {
  const secret = String(process.env.JWT_SECRET || '').trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') return null;
  if (!global.__warnedMissingJwtSecret) {
    global.__warnedMissingJwtSecret = true;
    console.warn('WARN: JWT_SECRET is not set. Using insecure development fallback secret.');
  }
  return 'dev-insecure-jwt-secret';
};

// Kullanıcı kayıt
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;

    // Email kontrolü
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Bu email adresi zaten kullanılıyor' });
    }

    // Yeni kullanıcı oluştur
    const user = new User({
      email,
      password,
      firstName,
      lastName,
      phone
    });

    await user.save();

    // JWT token oluştur
    const jwtSecret = readJwtSecretOrNull();
    if (!jwtSecret) {
      return res.status(500).json({ message: 'Sunucu yapılandırma hatası (JWT_SECRET eksik).' });
    }
    const token = jwt.sign(
      { id: user._id },
      jwtSecret,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Kayıt başarılı',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Kayıt sırasında hata oluştu', error: error.message });
  }
});

// Kullanıcı giriş
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Kullanıcı kontrolü
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Geçersiz email veya şifre' });
    }

    // Şifre kontrolü
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Geçersiz email veya şifre' });
    }

    // Aktif hesap kontrolü
    if (!user.isActive) {
      return res.status(400).json({ message: 'Hesabınız devre dışı bırakılmış' });
    }

    // Son giriş tarihini güncelle
    user.lastLogin = new Date();
    await user.save();

    // JWT token oluştur
    const jwtSecret = readJwtSecretOrNull();
    if (!jwtSecret) {
      return res.status(500).json({ message: 'Sunucu yapılandırma hatası (JWT_SECRET eksik).' });
    }
    const token = jwt.sign(
      { id: user._id },
      jwtSecret,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Giriş başarılı',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        points: user.points,
        totalSpent: user.totalSpent
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Giriş sırasında hata oluştu', error: error.message });
  }
});

// Profil, şifre değiştirme ve adres işlemleri /api/users route'unda tanımlıdır.
// (Çakışmayı önlemek için auth.js'den kaldırıldı)

// Token doğrula
router.get('/verify', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Kullanıcı bulunamadı' });
    }
    res.json({ valid: true, user });
  } catch (error) {
    res.status(401).json({ valid: false, message: 'Geçersiz token' });
  }
});

module.exports = router; 
