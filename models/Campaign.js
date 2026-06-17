const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  type: {
    type: String,
    enum: ['percentage', 'fixed', 'buy_x_get_y', 'free_shipping', 'category_discount', 'brand_discount'],
    required: true
  },
  value: { type: Number, required: true }, // İndirim yüzdesi veya tutarı
  conditions: {
    minAmount: Number, // Minimum sepet tutarı
    maxAmount: Number, // Maksimum sepet tutarı
    minQuantity: Number, // Minimum ürün adedi
    maxQuantity: Number, // Maksimum ürün adedi
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    brands: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' }],
    users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    userGroups: [String], // customer, dealer, vip vb.
    firstOrder: Boolean, // İlk sipariş indirimi
    cities: [String] // Şehir bazlı kampanya
  },
  discountRules: {
    buyQuantity: Number, // X adet al
    getQuantity: Number, // Y adet bedava
    applyTo: String // cheapest, most_expensive, all
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  usageLimit: Number, // Toplam kullanım limiti
  usageLimitPerUser: Number, // Kullanıcı başına limit
  usedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  priority: { type: Number, default: 0 }, // Kampanya önceliği
  couponCode: String, // Kupon kodu (opsiyonel)
  autoApply: { type: Boolean, default: false }, // Otomatik uygulama
  createdAt: { type: Date, default: Date.now }
});

// Kampanya aktiflik durumu kontrolü
CampaignSchema.methods.isValidNow = function() {
  const now = new Date();
  return this.isActive && 
         this.startDate <= now && 
         this.endDate >= now && 
         (!this.usageLimit || this.usedCount < this.usageLimit);
};

module.exports = mongoose.model('Campaign', CampaignSchema); 