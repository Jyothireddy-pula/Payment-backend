const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  paymentId: { type: String, default: null },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['created', 'paid', 'failed', 'refunded'], default: 'created' },
  method: { type: String, default: null },
  email: { type: String, default: null },
  contact: { type: String, default: null },
  description: { type: String, default: '' },
  plan: { type: String, default: 'custom' },
  fraudFlag: { type: String, default: null },
  riskScore: { type: Number, default: 0 },
  webhookVerified: { type: Boolean, default: false },
  receipt: { type: String, default: null },
  notes: { type: Object, default: {} },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
