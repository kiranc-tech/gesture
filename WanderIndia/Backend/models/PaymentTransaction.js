const mongoose = require('mongoose');

const paymentTransactionSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, default: 'INR', uppercase: true, trim: true },
  method: { type: String, enum: ['cash', 'card', 'upi', 'bank-transfer', 'online', 'other'], required: true },
  reference: { type: String, trim: true, default: '' },
  gatewayEventId: { type: String, trim: true, unique: true, sparse: true },
  note: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['recorded', 'voided'], default: 'recorded' },
  recordedBy: { type: String, required: true },
  receivedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.PaymentTransaction || mongoose.model('PaymentTransaction', paymentTransactionSchema);
