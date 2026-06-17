const jwt = require('jsonwebtoken');
const User = require('../models/User');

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

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Erişim reddedildi. Token bulunamadı.' });
    }

    const jwtSecret = readJwtSecretOrNull();
    if (!jwtSecret) {
      return res.status(500).json({ message: 'Sunucu yapılandırma hatası (JWT_SECRET eksik).' });
    }
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Geçersiz token.' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Hesap devre dışı.' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Geçersiz token.' });
  }
};

module.exports = auth; 
