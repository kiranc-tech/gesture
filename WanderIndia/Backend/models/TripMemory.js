const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  type: { type: String, enum: ['photo', 'video'], required: true },
  url: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  creator: { type: String, default: '', trim: true },
  sourceUrl: { type: String, required: true, trim: true },
  licence: { type: String, required: true, trim: true },
  attribution: { type: String, required: true, trim: true },
  verifiedAt: { type: Date },
  rightsStatus: { type: String, enum: ['unverified', 'verified', 'owner-provided'], default: 'unverified' }
}, { _id: true });

const stopSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  visitedOn: { type: Date }
}, { _id: true });

const tripMemorySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  destination: { type: String, required: true, trim: true },
  tripStart: { type: Date, required: true },
  tripEnd: { type: Date, required: true },
  description: { type: String, required: true, trim: true },
  experience: { type: String, required: true, trim: true },
  media: { type: [mediaSchema], default: [] },
  stops: { type: [stopSchema], default: [] },
  sourceNote: { type: String, required: true, trim: true },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  publicationStatus: { type: String, enum: ['draft', 'published'], default: 'draft' },
  verifiedAt: { type: Date },
  verifiedBy: { type: String, default: '' },
  createdBy: { type: String, default: '' }
}, { timestamps: true });

tripMemorySchema.index({ publicationStatus: 1, verificationStatus: 1, tripStart: -1 });

module.exports = mongoose.model('TripMemory', tripMemorySchema);
