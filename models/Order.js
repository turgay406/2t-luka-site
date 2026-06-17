const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerEmail: { type: String, default: '' },
  customerName: { type: String, default: '' },
  customerPhone: { type: String, default: '' },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, default: '' },
    sku: { type: String, default: '' },
    stockCode: { type: String, default: '' },
    oemCode: { type: String, default: '' },
    oemCodes: { type: [String], default: [] },
    quantity: Number,
    price: Number,
    unitPrice: Number,
    salePrice: Number,
    totalPrice: Number,
    image: { type: String, default: '' },
    variant: String
  }],
  subtotal: Number,
  tax: Number,
  shippingCost: Number,
  discount: Number,
  total: Number,
  discountTotal: Number,
  shippingFee: Number,
  taxTotal: Number,
  grandTotal: Number,
  currency: { type: String, default: 'TRY' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'preparing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded'],
    default: 'pending'
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'bank_transfer', 'cash_on_delivery', 'mobile', 'manual'],
    default: 'manual'
  },
  paymentDetails: {
    transactionId: String,
    provider: String,
    installments: Number
  },
  shippingAddress: {
    firstName: String,
    lastName: String,
    company: String,
    address: String,
    city: String,
    district: String,
    postalCode: String,
    country: String,
    phone: String,
    fullName: String,
    addressLine: String
  },
  billingAddress: {
    firstName: String,
    lastName: String,
    company: String,
    address: String,
    city: String,
    district: String,
    postalCode: String,
    country: String,
    phone: String,
    fullName: String,
    addressLine: String,
    taxNumber: String,
    taxOffice: String
  },
  shippingMethod: String,
  shipping: {
    company: String,
    trackingNumber: String,
    estimatedDelivery: Date,
    status: { type: String, default: 'pending' },
    cost: Number
  },
  shippingStatus: {
    type: String,
    enum: ['not_shipped', 'preparing', 'shipped', 'delivered'],
    default: 'not_shipped'
  },
  cargoCompany: { type: String, default: '' },
  trackingNumber: { type: String, default: '' },
  stockReservationStatus: {
    type: String,
    enum: ['none', 'reserved', 'released'],
    default: 'none'
  },
  estimatedDelivery: Date,
  notes: String,
  customerNote: { type: String, default: '' },
  adminNotes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Sipariş numarası otomatik oluşturma
OrderSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (!this.createdAt) this.createdAt = new Date();
  if (this.userId && !this.user) this.user = this.userId;
  if (this.user && !this.userId) this.userId = this.user;
  if (this.status && !this.orderStatus) this.orderStatus = this.status;
  if (this.orderStatus && !this.status) this.status = this.orderStatus;
  if (!this.orderNumber) {
    this.orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Order', OrderSchema); 
