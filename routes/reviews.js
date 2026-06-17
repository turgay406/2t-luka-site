const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Ürüne ait yorumları getir
router.get('/product/:productId', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const reviews = await Review.find({ 
      product: req.params.productId,
      isApproved: true 
    })
    .populate('user', 'firstName lastName')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Review.countDocuments({ 
      product: req.params.productId,
      isApproved: true 
    });

    res.json({
      reviews,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Yorumlar alınırken hata oluştu', error: error.message });
  }
});

// Yeni yorum ekle
router.post('/', auth, async (req, res) => {
  try {
    const { product, rating, comment, images } = req.body;

    // Kullanıcının ürünü daha önce değerlendirip değerlendirmediğini kontrol et
    const existingReview = await Review.findOne({ product, user: req.user.id });
    if (existingReview) {
      return res.status(400).json({ message: 'Bu ürünü zaten değerlendirdiniz' });
    }

    const review = new Review({
      product,
      user: req.user.id,
      rating,
      comment,
      images,
      isApproved: false // Otomatik onay kapalı olabilir
    });

    await review.save();
    res.status(201).json({ message: 'Yorumunuz alındı, onaylandıktan sonra yayınlanacaktır', review });
  } catch (error) {
    res.status(500).json({ message: 'Yorum eklenirken hata oluştu', error: error.message });
  }
});

// Yorum beğenme/beğenmekten vazgeçme
router.post('/:id/like', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Yorum bulunamadı' });

    const index = review.likes.indexOf(req.user.id);
    if (index === -1) {
      review.likes.push(req.user.id);
    } else {
      review.likes.splice(index, 1);
    }

    await review.save();
    res.json({ likes: review.likes.length });
  } catch (error) {
    res.status(500).json({ message: 'İşlem sırasında hata oluştu', error: error.message });
  }
});

// ADMIN: Onay bekleyen yorumları getir
router.get('/pending', auth, adminAuth, async (req, res) => {
  try {
    const reviews = await Review.find({ isApproved: false })
      .populate('user', 'firstName lastName email')
      .populate('product', 'name images')
      .sort({ createdAt: 1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Yorumlar alınırken hata oluştu', error: error.message });
  }
});

// ADMIN: Yorum onayla/reddet
router.patch('/:id/approve', auth, adminAuth, async (req, res) => {
  try {
    const { isApproved } = req.body;
    const review = await Review.findByIdAndUpdate(
      req.params.id, 
      { isApproved }, 
      { new: true }
    );
    
    if (!review) return res.status(404).json({ message: 'Yorum bulunamadı' });

    // Puan hesaplamasını tetikle
    await Review.calculateAverageRating(review.product);

    res.json({ message: isApproved ? 'Yorum onaylandı' : 'Yorum reddedildi', review });
  } catch (error) {
    res.status(500).json({ message: 'İşlem sırasında hata oluştu', error: error.message });
  }
});

module.exports = router;
