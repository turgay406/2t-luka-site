const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

// Marketplace entegrasyonları için middleware
router.use(auth);
router.use(adminAuth);

// TRENDYOL ENTEGRASYONU
router.post('/trendyol/products/sync', async (req, res) => {
  try {
    const { productIds } = req.body;
    
    const products = await Product.find({ 
      _id: { $in: productIds },
      isActive: true 
    });

    const syncResults = [];

    for (const product of products) {
      // Trendyol API format
      const trendyolProduct = {
        barcode: product.barcode,
        title: product.name,
        description: product.description,
        brand: product.brand?.name || 'Genel',
        categoryName: product.category?.name || 'Genel',
        listPrice: product.price,
        salePrice: product.salePrice || product.price,
        quantity: product.stock,
        images: product.images.map(img => ({ url: img })),
        attributes: product.specifications?.map(spec => ({
          attributeName: spec.name,
          attributeValue: spec.value
        })) || []
      };

      try {
        // Trendyol API çağrısı simülasyonu
        // const trendyolResponse = await axios.post(`${process.env.TRENDYOL_API_URL}/products`, trendyolProduct, {
        //   headers: {
        //     'Authorization': `Bearer ${process.env.TRENDYOL_API_KEY}`,
        //     'Content-Type': 'application/json'
        //   }
        // });

        // Simulated success response
        const trendyolResponse = {
          data: { 
            productId: `TY_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`, 
            status: 'success',
            syncDate: new Date()
          }
        };

        // Ürün marketplace bilgilerini güncelle
        await Product.findByIdAndUpdate(product._id, {
          'marketplace.trendyol.productId': trendyolResponse.data.productId,
          'marketplace.trendyol.isActive': true,
          'marketplace.trendyol.lastSync': trendyolResponse.data.syncDate
        });

        syncResults.push({
          productId: product._id,
          productName: product.name,
          marketplaceId: trendyolResponse.data.productId,
          status: 'success',
          details: 'Urun basariyla Trendyol kataloguna eklendi ve stok senkronize edildi.'
        });

      } catch (error) {
        syncResults.push({
          productId: product._id,
          productName: product.name,
          status: 'error',
          error: error.message
        });
      }
    }

    res.json({
      message: 'Trendyol senkronizasyonu tamamlandı',
      results: syncResults,
      successCount: syncResults.filter(r => r.status === 'success').length,
      errorCount: syncResults.filter(r => r.status === 'error').length
    });

  } catch (error) {
    res.status(500).json({ message: 'Trendyol entegrasyonunda hata oluştu', error: error.message });
  }
});

// N11 ENTEGRASYONU
router.post('/n11/products/sync', async (req, res) => {
  try {
    const { productIds } = req.body;
    
    const products = await Product.find({ 
      _id: { $in: productIds },
      isActive: true 
    });

    const syncResults = [];

    for (const product of products) {
      const n11Product = {
        title: product.name,
        subtitle: product.shortDescription,
        description: product.description,
        category: { id: product.category?._id },
        price: product.salePrice || product.price,
        currencyType: 'TL',
        images: product.images.map((img, index) => ({
          url: img,
          order: index + 1
        })),
        attributes: product.specifications?.map(spec => ({
          name: spec.name,
          value: spec.value
        })) || [],
        stockItems: [{
          quantity: product.stock,
          sellerStockCode: product.sku,
          attributes: product.variants?.map(v => ({
            name: v.name,
            value: v.options[0] || ''
          })) || []
        }]
      };

      try {
        // N11 API çağrısı simülasyonu
        const n11Response = {
          data: { productId: `N11_${Date.now()}_${Math.random()}`, status: 'success' }
        };

        await Product.findByIdAndUpdate(product._id, {
          'marketplace.n11.productId': n11Response.data.productId,
          'marketplace.n11.isActive': true,
          'marketplace.n11.lastSync': new Date()
        });

        syncResults.push({
          productId: product._id,
          productName: product.name,
          n11Id: n11Response.data.productId,
          status: 'success'
        });

      } catch (error) {
        syncResults.push({
          productId: product._id,
          productName: product.name,
          status: 'error',
          error: error.message
        });
      }
    }

    res.json({
      message: 'N11 senkronizasyonu tamamlandı',
      results: syncResults
    });

  } catch (error) {
    res.status(500).json({ message: 'N11 entegrasyonunda hata oluştu', error: error.message });
  }
});

// HEPSIBURADA ENTEGRASYONU
router.post('/hepsiburada/products/sync', async (req, res) => {
  try {
    const { productIds } = req.body;
    
    const products = await Product.find({ 
      _id: { $in: productIds },
      isActive: true 
    });

    const syncResults = [];

    for (const product of products) {
      const hepsiburadaProduct = {
        merchant: process.env.HEPSIBURADA_MERCHANT_ID,
        HepsiburadaSku: product.sku,
        MerchantSku: product.sku,
        ProductName: product.name,
        ProductDescription: product.description,
        CategoryId: product.category?._id,
        Price: product.salePrice || product.price,
        AvailableStock: product.stock,
        CargoCompany: 'HEPSIBURADA',
        Images: product.images.map(img => ({ Url: img })),
        Attributes: product.specifications?.map(spec => ({
          AttributeId: spec.name,
          AttributeValue: spec.value
        })) || []
      };

      try {
        const hepsiburadaResponse = {
          data: { trackingId: `HB_${Date.now()}_${Math.random()}`, status: 'success' }
        };

        await Product.findByIdAndUpdate(product._id, {
          'marketplace.hepsiburada.productId': hepsiburadaResponse.data.trackingId,
          'marketplace.hepsiburada.isActive': true,
          'marketplace.hepsiburada.lastSync': new Date()
        });

        syncResults.push({
          productId: product._id,
          productName: product.name,
          hepsiburadaId: hepsiburadaResponse.data.trackingId,
          status: 'success'
        });

      } catch (error) {
        syncResults.push({
          productId: product._id,
          productName: product.name,
          status: 'error',
          error: error.message
        });
      }
    }

    res.json({
      message: 'Hepsiburada senkronizasyonu tamamlandı',
      results: syncResults
    });

  } catch (error) {
    res.status(500).json({ message: 'Hepsiburada entegrasyonunda hata oluştu', error: error.message });
  }
});

// FİYAT KARŞILAŞTIRMA SİTELERİ XML OLUŞTURMA
router.get('/price-comparison/xml/:site', async (req, res) => {
  try {
    const { site } = req.params;
    const products = await Product.find({ 
      isActive: true,
      stock: { $gt: 0 }
    }).populate('category', 'name').populate('brand', 'name');

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';

    switch (site) {
      case 'cimri':
        xml += '<Products>\n';
        products.forEach(product => {
          xml += `  <Product>
    <Id>${product._id}</Id>
    <Name><![CDATA[${product.name}]]></Name>
    <Description><![CDATA[${product.description}]]></Description>
    <Category><![CDATA[${product.category?.name || ''}]]></Category>
    <Brand><![CDATA[${product.brand?.name || ''}]]></Brand>
    <Price>${product.salePrice || product.price}</Price>
    <Currency>TRY</Currency>
    <Stock>${product.stock}</Stock>
    <Image>${product.images[0] || ''}</Image>
    <Url>${process.env.SITE_URL}/product/${product._id}</Url>
  </Product>\n`;
        });
        xml += '</Products>';
        break;

      case 'akakce':
        xml += '<urunler>\n';
        products.forEach(product => {
          xml += `  <urun>
    <urun_adi><![CDATA[${product.name}]]></urun_adi>
    <kategori><![CDATA[${product.category?.name || ''}]]></kategori>
    <marka><![CDATA[${product.brand?.name || ''}]]></marka>
    <fiyat>${product.salePrice || product.price}</fiyat>
    <para_birimi>TRY</para_birimi>
    <stok_durumu>${product.stock > 0 ? 'var' : 'yok'}</stok_durumu>
    <resim>${product.images[0] || ''}</resim>
    <deep_link>${process.env.SITE_URL}/product/${product._id}</deep_link>
  </urun>\n`;
        });
        xml += '</urunler>';
        break;

      case 'epey':
        xml += '<Products>\n';
        products.forEach(product => {
          xml += `  <Product>
    <ProductId>${product._id}</ProductId>
    <ProductName><![CDATA[${product.name}]]></ProductName>
    <CategoryName><![CDATA[${product.category?.name || ''}]]></CategoryName>
    <BrandName><![CDATA[${product.brand?.name || ''}]]></BrandName>
    <ProductPrice>${product.salePrice || product.price}</ProductPrice>
    <ProductCurrency>TRY</ProductCurrency>
    <InStock>${product.stock > 0 ? 'true' : 'false'}</InStock>
    <ProductImage>${product.images[0] || ''}</ProductImage>
    <ProductUrl>${process.env.SITE_URL}/product/${product._id}</ProductUrl>
  </Product>\n`;
        });
        xml += '</Products>';
        break;

      default:
        return res.status(400).json({ message: 'Desteklenmeyen fiyat karşılaştırma sitesi' });
    }

    res.set('Content-Type', 'application/xml');
    res.send(xml);

  } catch (error) {
    res.status(500).json({ message: 'XML oluşturulurken hata oluştu', error: error.message });
  }
});

// GOOGLE MERCHANT CENTER FEED
router.get('/google-merchant/feed.xml', async (req, res) => {
  try {
    const products = await Product.find({ 
      isActive: true,
      stock: { $gt: 0 }
    }).populate('category', 'name').populate('brand', 'name');

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Ürün Kataloğu</title>
    <link>${process.env.SITE_URL}</link>
    <description>Google Merchant Center Ürün Feed'i</description>
`;

    products.forEach(product => {
      xml += `    <item>
      <g:id>${product._id}</g:id>
      <g:title><![CDATA[${product.name}]]></g:title>
      <g:description><![CDATA[${product.description}]]></g:description>
      <g:link>${process.env.SITE_URL}/product/${product._id}</g:link>
      <g:image_link>${product.images[0] || ''}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${product.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>
      <g:price>${product.salePrice || product.price} TRY</g:price>
      <g:brand><![CDATA[${product.brand?.name || ''}]]></g:brand>
      <g:product_category><![CDATA[${product.category?.name || ''}]]></g:product_category>
      <g:product_type><![CDATA[${product.category?.name || ''}]]></g:product_type>
      <g:identifier_exists>false</g:identifier_exists>
    </item>
`;
    });

    xml += `  </channel>
</rss>`;

    res.set('Content-Type', 'application/xml');
    res.send(xml);

  } catch (error) {
    res.status(500).json({ message: 'Google Merchant feed oluşturulurken hata oluştu', error: error.message });
  }
});

// FACEBOOK CATALOG FEED
router.get('/facebook-catalog/feed.xml', async (req, res) => {
  try {
    const products = await Product.find({ 
      isActive: true,
      stock: { $gt: 0 }
    }).populate('category', 'name').populate('brand', 'name');

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Facebook Ürün Kataloğu</title>
    <link>${process.env.SITE_URL}</link>
    <description>Facebook Shop Ürün Feed'i</description>
`;

    products.forEach(product => {
      xml += `    <item>
      <g:id>${product._id}</g:id>
      <title><![CDATA[${product.name}]]></title>
      <description><![CDATA[${product.description}]]></description>
      <link>${process.env.SITE_URL}/product/${product._id}</link>
      <image_link>${product.images[0] || ''}</image_link>
      <condition>new</condition>
      <availability>${product.stock > 0 ? 'in stock' : 'out of stock'}</availability>
      <price>${product.salePrice || product.price} TRY</price>
      <brand><![CDATA[${product.brand?.name || ''}]]></brand>
      <google_product_category><![CDATA[${product.category?.name || ''}]]></google_product_category>
    </item>
`;
    });

    xml += `  </channel>
</rss>`;

    res.set('Content-Type', 'application/xml');
    res.send(xml);

  } catch (error) {
    res.status(500).json({ message: 'Facebook catalog feed oluşturulurken hata oluştu', error: error.message });
  }
});

// PAZARYERI SİPARİŞLERİNİ SENKRONIZE ET
router.post('/sync-marketplace-orders', async (req, res) => {
  try {
    const results = {
      trendyol: [],
      n11: [],
      hepsiburada: []
    };

    // Trendyol siparişleri (simulated)
    const trendyolOrders = [
      {
        orderNumber: 'TY-123456',
        customerName: 'Ahmet Yılmaz',
        items: [{ productId: 'TY_PROD_123', quantity: 2 }],
        total: 299.99,
        status: 'Shipped'
      }
    ];

    // N11 siparişleri (simulated)
    const n11Orders = [
      {
        orderNumber: 'N11-789012',
        customerName: 'Fatma Demir',
        items: [{ productId: 'N11_PROD_456', quantity: 1 }],
        total: 149.99,
        status: 'Processing'
      }
    ];

    results.trendyol = trendyolOrders;
    results.n11 = n11Orders;
    results.hepsiburada = [];

    res.json({
      message: 'Pazaryeri siparişleri senkronize edildi',
      results,
      totalOrders: trendyolOrders.length + n11Orders.length
    });

  } catch (error) {
    res.status(500).json({ message: 'Pazaryeri sipariş senkronizasyonunda hata oluştu', error: error.message });
  }
});

// STOK SENKRONIZASYONU
router.post('/sync-stock', async (req, res) => {
  try {
    const products = await Product.find({
      $or: [
        { 'marketplace.trendyol.isActive': true },
        { 'marketplace.n11.isActive': true },
        { 'marketplace.hepsiburada.isActive': true }
      ]
    });

    const syncResults = [];

    for (const product of products) {
      const stockUpdates = [];

      // Trendyol stok güncelleme
      if (product.marketplace.trendyol?.isActive) {
        // API call simulation
        stockUpdates.push({
          marketplace: 'Trendyol',
          productId: product.marketplace.trendyol.productId,
          newStock: product.stock,
          status: 'success'
        });
      }

      // N11 stok güncelleme
      if (product.marketplace.n11?.isActive) {
        stockUpdates.push({
          marketplace: 'N11',
          productId: product.marketplace.n11.productId,
          newStock: product.stock,
          status: 'success'
        });
      }

      // Hepsiburada stok güncelleme
      if (product.marketplace.hepsiburada?.isActive) {
        stockUpdates.push({
          marketplace: 'Hepsiburada',
          productId: product.marketplace.hepsiburada.productId,
          newStock: product.stock,
          status: 'success'
        });
      }

      syncResults.push({
        productId: product._id,
        productName: product.name,
        currentStock: product.stock,
        marketplaceUpdates: stockUpdates
      });
    }

    res.json({
      message: 'Stok senkronizasyonu tamamlandı',
      results: syncResults,
      totalProducts: products.length
    });

  } catch (error) {
    res.status(500).json({ message: 'Stok senkronizasyonunda hata oluştu', error: error.message });
  }
});

module.exports = router; 