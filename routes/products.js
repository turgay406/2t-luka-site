const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const router = express.Router();
const auth = require('../middleware/auth');

// Tüm ürünleri getir (filtreleme ve sayfalama ile)
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      brand,
      minPrice,
      maxPrice,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      featured
    } = req.query;

    const query = { isActive: true };

    // Filtreleme
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    if (featured === 'true') query.isFeatured = true;

    // Sıralama
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Product.countDocuments(query);

    res.json({
      products,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      total,
      hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
      hasPrev: parseInt(page) > 1
    });
  } catch (error) {
    res.status(500).json({ message: 'Ürünler alınırken hata oluştu', error: error.message });
  }
});

// Öne çıkan ürünleri getir
router.get('/featured', async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const products = await Product.find({ 
      isActive: true, 
      isFeatured: true 
    })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ soldCount: -1, createdAt: -1 })
      .limit(parseInt(limit));

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Öne çıkan ürünler alınırken hata oluştu', error: error.message });
  }
});

// En çok satanları getir
router.get('/bestsellers', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const products = await Product.find({ isActive: true })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ soldCount: -1 })
      .limit(parseInt(limit));

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'En çok satanlar alınırken hata oluştu', error: error.message });
  }
});

// Yeni ürünleri getir
router.get('/new-arrivals', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const products = await Product.find({ isActive: true })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Yeni ürünler alınırken hata oluştu', error: error.message });
  }
});

// İndirimli ürünleri getir
router.get('/on-sale', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const products = await Product.find({ 
      isActive: true, 
      salePrice: { $exists: true, $ne: null } 
    })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'İndirimli ürünler alınırken hata oluştu', error: error.message });
  }
});

// Ürün ara (gelişmiş arama) - /:id'den ÖNCE olmalı
router.get('/search/advanced', async (req, res) => {
  try {
    const { q, filters = {} } = req.query;
    
    const query = { isActive: true };
    
    if (q) {
      query.$text = { $search: q };
    }

    // Gelişmiş filtreler
    if (filters.categories) query.category = { $in: filters.categories };
    if (filters.brands) query.brand = { $in: filters.brands };
    if (filters.priceRange) {
      query.price = {
        $gte: filters.priceRange.min,
        $lte: filters.priceRange.max
      };
    }
    if (filters.rating) query.rating = { $gte: filters.rating };
    if (filters.inStock) query.stock = { $gt: 0 };

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ score: { $meta: 'textScore' }, soldCount: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Arama sırasında hata oluştu', error: error.message });
  }
});

// Kategorileri getir - /:id'den ÖNCE olmalı
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ order: 1, name: 1 });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Kategoriler alınırken hata oluştu', error: error.message });
  }
});

// Markaları getir - /:id'den ÖNCE olmalı
router.get('/brands/all', async (req, res) => {
  try {
    const brands = await Brand.find({ isActive: true })
      .sort({ order: 1, name: 1 });

    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: 'Markalar alınırken hata oluştu', error: error.message });
  }
});

// Fiyat aralığı getir - /:id'den ÖNCE olmalı
router.get('/price-range', async (req, res) => {
  try {
    const result = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      }
    ]);

    const priceRange = result[0] || { minPrice: 0, maxPrice: 0 };
    res.json(priceRange);
  } catch (error) {
    res.status(500).json({ message: 'Fiyat aralığı alınırken hata oluştu', error: error.message });
  }
});

// Tek ürün detayı getir - DİNAMİK ROUTE (statik route'lardan sonra)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo');

    if (!product) {
      return res.status(404).json({ message: 'Ürün bulunamadı' });
    }

    if (!product.isActive) {
      return res.status(404).json({ message: 'Ürün aktif değil' });
    }

    // Fiyatı kullanıcı rolüne göre ayarla (Bayi kontrolü)
    let finalPrice = product.salePrice || product.price;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = authHeader.split(' ')[1];
        const jwtSecret = String(process.env.JWT_SECRET || '').trim();
        if (!jwtSecret) {
          throw new Error('JWT_SECRET missing');
        }
        const decoded = jwt.verify(token, jwtSecret);
        const user = await require('../models/User').findById(decoded.id);
        
        if (user && user.role === 'dealer' && user.dealerInfo) {
          const specialPrice = user.dealerInfo.specialPrices?.find(
            sp => sp.product.toString() === product._id.toString()
          );
          if (specialPrice) {
            finalPrice = specialPrice.price;
          } else if (user.dealerInfo.discountRate > 0) {
            finalPrice = (product.salePrice || product.price) * (1 - user.dealerInfo.discountRate / 100);
          }
        }
      } catch (err) {
        // Token geçersizse normal fiyatı göster
      }
    }

    // Görüntülenme sayısını artır
    product.viewCount += 1;
    await product.save();

    const productObj = product.toObject();
    productObj.finalPrice = finalPrice;

    res.json(productObj);
  } catch (error) {
    res.status(500).json({ message: 'Ürün detayı alınırken hata oluştu', error: error.message });
  }
});

// Benzer ürünleri getir
router.get('/:id/similar', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Ürün bulunamadı' });
    }

    const similarProducts = await Product.find({
      _id: { $ne: product._id },
      isActive: true,
      $or: [
        { category: product.category },
        { brand: product.brand },
        { tags: { $in: product.tags } }
      ]
    })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .limit(8)
      .sort({ soldCount: -1 });

    res.json(similarProducts);
  } catch (error) {
    res.status(500).json({ message: 'Benzer ürünler alınırken hata oluştu', error: error.message });
  }
});

module.exports = router; 
