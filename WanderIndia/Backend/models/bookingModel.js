const mongoose = require('mongoose');
const bookingSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration', index: true },
  first_name: { type: String, required: true, trim: true },
  last_name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, default: '' },
  date: { type: Date, required: true },
  tickets: { type: Number, required: true, min: 1 },
  destination: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  amountPaid: { type: Number, default: 0, min: 0 },
  currency: { type: String, default: 'INR' },
  tx_ref: { type: String, required: true, unique: true },
  bookingSource: { type: String, enum: ['online', 'walk-in', 'admin'], default: 'online' },
  paymentStatus: { type: String, enum: ['Pending', 'Processing', 'Paid', 'Failed', 'Expired', 'Cancelled', 'Confirmed', 'Completed', 'Demo'], default: 'Pending' },
  bookingStatus: { type: String, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'], default: 'Pending' },
  gatewayOrderId: { type: String, default: '', index: true },
  checkoutUrl: { type: String, default: '' },
  gatewayEnvironment: { type: String, enum: ['sandbox', 'live', 'demo'], default: 'sandbox' },
  gatewayEventSequence: { type: Number, default: 0 },
  paidGatewayEventId: { type: String, default: '' }
}, { timestamps: true });
bookingSchema.virtual('balanceDue').get(function(){return Math.max(0,Number(this.amount||0)-Number(this.amountPaid||0));});
bookingSchema.set('toJSON',{virtuals:true});
module.exports=mongoose.models.Booking || mongoose.model('Booking',bookingSchema);
