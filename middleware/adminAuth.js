const adminAuth = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Önce giriş yapmalısınız.' });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Yetkilendirme hatası.' });
  }
};

module.exports = adminAuth; 