const mongoose = require('mongoose');

const BrandSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  logo: String,
  website: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  socialMedia: {
    facebook: String,
    instagram: String,
    twitter: String,
    youtube: String
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

BrandSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// SEO URL için slug
BrandSchema.virtual('slug').get(function() {
  return this.name.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
});

module.exports = mongoose.model('Brand', BrandSchema); 