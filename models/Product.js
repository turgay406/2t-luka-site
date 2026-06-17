const mongoose = require('mongoose');

const ProductImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  alt: { type: String, default: '' },
  sortOrder: { type: Number, default: 0 },
  isPrimary: { type: Boolean, default: false }
}, { _id: false });

const CompatibleVehicleSchema = new mongoose.Schema({
  make: { type: String, default: '' },
  model: { type: String, default: '' },
  yearStart: Number,
  yearEnd: Number,
  engine: { type: String, default: '' },
  bodyType: { type: String, default: '' },
  chassisCode: { type: String, default: '' }
}, { _id: false });

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  shortDescription: String,
  price: { type: Number, required: true },
  salePrice: Number,
  sku: { type: String, unique: true, required: true },
  stockCode: String,
  supplierCode: String,
  supplierName: String,
  oemCode: String,
  oemCodes: { type: [String], default: [] },
  barcode: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
  images: { type: [ProductImageSchema], default: [] },
  compatibleVehicles: { type: [CompatibleVehicleSchema], default: [] },
  qualityType: {
    type: String,
    enum: ['OEM', 'OEM_EQUIVALENT', 'AFTERMARKET', 'USED', 'REFURBISHED'],
    default: 'AFTERMARKET'
  },
  warrantyNote: { type: String, default: '' },
  partType: { type: String, default: '' },
  stock: { type: Number, default: 0 },
  minStock: { type: Number, default: 5 },
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number
  },
  slug: String,
  seoTitle: String,
  seoDescription: String,
  seoKeywords: { type: [String], default: [] },
  tags: [String],
  variants: [{
    name: String,
    options: [String],
    price: Number
  }],
  specifications: [{
    name: String,
    value: String
  }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  marketplace: {
    trendyol: {
      productId: String,
      isActive: Boolean,
      lastSync: Date
    },
    n11: {
      productId: String,
      isActive: Boolean,
      lastSync: Date
    },
    hepsiburada: {
      productId: String,
      isActive: Boolean,
      lastSync: Date
    }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auto-update updatedAt on save
ProductSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Auto-update updatedAt on findOneAndUpdate, updateOne, etc.
ProductSchema.pre(['findOneAndUpdate', 'updateOne', 'findByIdAndUpdate'], function (next) {
  this.set({ updatedAt: new Date() });
  next();
});

ProductSchema.index({ stockCode: 1 });
ProductSchema.index({ supplierCode: 1 });
ProductSchema.index({ barcode: 1 });
ProductSchema.index({ oemCodes: 1 });
ProductSchema.index({ slug: 1 });
ProductSchema.index({ category: 1, brand: 1 });
ProductSchema.index({ stockCode: 1, oemCodes: 1 });
ProductSchema.index({ name: 'text', description: 'text', tags: 'text', stockCode: 'text', oemCodes: 'text' });

module.exports = mongoose.model('Product', ProductSchema); 
