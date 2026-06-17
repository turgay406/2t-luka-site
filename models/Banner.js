const mongoose = require('mongoose');

const BannerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: String,
  image: { type: String, required: true },
  mobileImage: String, // Mobil için ayrı görsel
  link: String, // Banner tıklandığında gidilecek link
  buttonText: String,
  position: {
    type: String,
    enum: ['hero', 'sidebar', 'category', 'product', 'footer'],
    default: 'hero'
  },
  page: String, // Hangi sayfada gösterileceği (home, category-electronics vb.)
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  startDate: Date,
  endDate: Date,
  targetAudience: {
    userGroups: [String], // customer, dealer, vip
    cities: [String],
    ageRange: {
      min: Number,
      max: Number
    },
    gender: String
  },
  analytics: {
    views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

// Banner aktiflik durumu kontrolü
BannerSchema.methods.isActiveNow = function() {
  const now = new Date();
  return this.isActive && 
         (!this.startDate || this.startDate <= now) && 
         (!this.endDate || this.endDate >= now);
};

module.exports = mongoose.model('Banner', BannerSchema); 