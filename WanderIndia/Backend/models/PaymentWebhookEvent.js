const mongoose = require('mongoose');

const paymentWebhookEventSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  orderId: { type: String, required: true },
  sequence: { type: Number, required: true },
  state: { type: String, enum: ['processing', 'processed'], default: 'processing' }
}, { timestamps: true });

module.exports = mongoose.models.PaymentWebhookEvent || mongoose.model('PaymentWebhookEvent', paymentWebhookEventSchema);
