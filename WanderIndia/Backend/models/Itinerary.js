const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema({
  packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'TourPackage', required: true },
  packageTitle: { type: String, required: true, trim: true },
  day: { type: Number, required: true, min: 1 },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  activities: [{ type: String, trim: true }],
  accommodation: { type: String, default: '', trim: true }
}, { timestamps: true });

itinerarySchema.index({ packageId: 1, day: 1 }, { unique: true });
module.exports = mongoose.model('Itinerary', itinerarySchema);
