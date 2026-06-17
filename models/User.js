const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phone: String,
  role: { type: String, enum: ['customer', 'admin', 'dealer'], default: 'customer' },
  addresses: [{
    title: String,
    firstName: String,
    lastName: String,
    company: String,
    address: String,
    city: String,
    district: String,
    postalCode: String,
    country: { type: String, default: 'TR' },
    phone: String,
    isDefault: Boolean
  }],
  dealerInfo: {
    companyName: String,
    taxNumber: String,
    taxOffice: String,
    discountRate: { type: Number, default: 0 },
    specialPrices: [{
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      price: Number
    }]
  },
  preferences: {
    language: { type: String, default: 'tr' },
    currency: { type: String, default: 'TRY' },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    }
  },
  points: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  lastLogin: Date,
  isActive: { type: Boolean, default: true },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', UserSchema); 