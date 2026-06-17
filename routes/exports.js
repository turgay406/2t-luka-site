const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const ExcelJS = require('exceljs');
const json2xml = require('json2xml');

// Ürünleri Excel Olarak Dışa Aktar
router.get('/products/excel', [auth, adminAuth], async (req, res) => {
  try {
    const products = await Product.find().populate('category brand');
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Ürünler');

    worksheet.columns = [
      { header: 'Ürün Adı', key: 'name', width: 30 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Fiyat', key: 'price', width: 10 },
      { header: 'İndirimli Fiyat', key: 'salePrice', width: 15 },
      { header: 'Stok', key: 'stock', width: 10 },
      { header: 'Kategori', key: 'category', width: 20 },
      { header: 'Marka', key: 'brand', width: 20 },
      { header: 'Durum', key: 'isActive', width: 10 }
    ];

    products.forEach(p => {
      worksheet.addRow({
        name: p.name,
        sku: p.sku,
        price: p.price,
        salePrice: p.salePrice || '-',
        stock: p.stock,
        category: p.category?.name || '-',
        brand: p.brand?.name || '-',
        isActive: p.isActive ? 'Aktif' : 'Pasif'
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=urunler.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Excel oluşturulurken hata oluştu', error: error.message });
  }
});

// Ürünleri XML Olarak Dışa Aktar (Pazaryeri Uyumlu)
router.get('/products/xml', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).populate('category brand');
    
    const xmlData = {
      products: products.map(p => ({
        product: {
          id: p._id,
          name: p.name,
          sku: p.sku,
          barcode: p.barcode || '',
          price: p.price,
          salePrice: p.salePrice || p.price,
          stock: p.stock,
          category: p.category?.name || '',
          brand: p.brand?.name || '',
          description: p.description,
          images: {
            image: p.images.map(img => img)
          }
        }
      }))
    };

    const xml = json2xml(xmlData, { header: true });
    
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    res.status(500).json({ message: 'XML oluşturulurken hata oluştu', error: error.message });
  }
});

// Siparişleri Excel Olarak Dışa Aktar
router.get('/orders/excel', [auth, adminAuth], async (req, res) => {
  try {
    const orders = await Order.find().populate('user');
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Siparişler');

    worksheet.columns = [
      { header: 'Sipariş No', key: 'orderNumber', width: 25 },
      { header: 'Müşteri', key: 'customer', width: 25 },
      { header: 'Tutar', key: 'total', width: 15 },
      { header: 'Durum', key: 'status', width: 15 },
      { header: 'Ödeme', key: 'payment', width: 15 },
      { header: 'Tarih', key: 'date', width: 20 }
    ];

    orders.forEach(o => {
      worksheet.addRow({
        orderNumber: o.orderNumber,
        customer: `${o.user?.firstName} ${o.user?.lastName}`,
        total: `${o.total} ${o.currency}`,
        status: o.status,
        payment: o.paymentStatus,
        date: o.createdAt.toLocaleDateString('tr-TR')
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=siparisler.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Excel oluşturulurken hata oluştu', error: error.message });
  }
});

module.exports = router;
