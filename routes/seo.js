const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const router = express.Router();

// Sitemap oluştur
router.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = process.env.SITE_URL || 'https://yoursite.com';
    
    // Statik sayfalar
    const staticPages = [
      { url: '/', priority: '1.0', changefreq: 'daily' },
      { url: '/products', priority: '0.9', changefreq: 'daily' },
      { url: '/about', priority: '0.7', changefreq: 'monthly' },
      { url: '/contact', priority: '0.7', changefreq: 'monthly' }
    ];

    // Ürün sayfaları
    const products = await Product.find({ isActive: true })
      .select('_id updatedAt')
      .limit(1000);
    
    // Kategori sayfaları
    const categories = await Category.find({ isActive: true })
      .select('_id updatedAt');

    // Marka sayfaları
    const brands = await Brand.find({ isActive: true })
      .select('_id updatedAt');

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    // Statik sayfalar
    staticPages.forEach(page => {
      sitemap += `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    });

    // Ürün sayfaları
    products.forEach(product => {
      const lastMod = product.updatedAt || product.createdAt || new Date();
      sitemap += `
  <url>
    <loc>${baseUrl}/product/${product._id}</loc>
    <lastmod>${new Date(lastMod).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    // Kategori sayfaları
    categories.forEach(category => {
      const lastMod = category.updatedAt || category.createdAt || new Date();
      sitemap += `
  <url>
    <loc>${baseUrl}/category/${category._id}</loc>
    <lastmod>${new Date(lastMod).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    sitemap += '\n</urlset>';

    res.set('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    res.status(500).json({ message: 'Sitemap oluşturulurken hata oluştu' });
  }
});

// Robots.txt
router.get('/robots.txt', (req, res) => {
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /dashboard/
Sitemap: ${process.env.SITE_URL || 'https://yoursite.com'}/api/seo/sitemap.xml`;

  res.set('Content-Type', 'text/plain');
  res.send(robotsTxt);
});

module.exports = router; 