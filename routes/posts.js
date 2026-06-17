const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Tüm yayınlanmış postları getir
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 9, category, tag } = req.query;
    const query = { isPublished: true };

    if (category) query.category = category;
    if (tag) query.tags = { $in: [tag] };

    const posts = await Post.find(query)
      .populate('author', 'firstName lastName')
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Yazılar alınırken hata oluştu', error: error.message });
  }
});

// Tekil post getir (slug ile)
router.get('/:slug', async (req, res) => {
  try {
    const post = await Post.findOneAndUpdate(
      { slug: req.params.slug, isPublished: true },
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate('author', 'firstName lastName');

    if (!post) return res.status(404).json({ message: 'Yazı bulunamadı' });

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Yazı alınırken hata oluştu', error: error.message });
  }
});

// ADMIN: Tüm postları getir
router.get('/admin/all', auth, adminAuth, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Yazılar alınırken hata oluştu', error: error.message });
  }
});

// ADMIN: Yeni post oluştur
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const post = new Post({
      ...req.body,
      author: req.user.id
    });
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Yazı oluşturulurken hata oluştu', error: error.message });
  }
});

// ADMIN: Post güncelle
router.put('/:id', auth, adminAuth, async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!post) return res.status(404).json({ message: 'Yazı bulunamadı' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Yazı güncellenirken hata oluştu', error: error.message });
  }
});

// ADMIN: Post sil
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Yazı bulunamadı' });
    res.json({ message: 'Yazı silindi' });
  } catch (error) {
    res.status(500).json({ message: 'Yazı silinirken hata oluştu', error: error.message });
  }
});

module.exports = router;
