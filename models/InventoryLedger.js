const mongoose = require('mongoose');

const InventoryLedgerSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  movementType: {
    type: String,
    enum: ['INITIAL', 'IN', 'OUT', 'RESERVE', 'RELEASE', 'ADJUSTMENT', 'IMPORT', 'BULK_UPDATE', 'XML_IMPORT'],
    required: true
  },
  quantity: { type: Number, required: true },
  previousStock: { type: Number, required: true },
  newStock: { type: Number, required: true },
  reason: { type: String, default: '' },
  referenceType: { type: String, default: '' },
  referenceId: { type: String, default: '' },
  actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorEmail: { type: String, default: '' },
  source: { type: String, default: '' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now, immutable: true }
}, { versionKey: false });

InventoryLedgerSchema.index({ productId: 1, createdAt: -1 });
InventoryLedgerSchema.index({ movementType: 1, createdAt: -1 });
InventoryLedgerSchema.index({ referenceType: 1, referenceId: 1 });
InventoryLedgerSchema.index({ actorUserId: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryLedger', InventoryLedgerSchema);
