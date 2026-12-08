const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema({
  type: { type: String, enum: ['slider', 'theme', 'page', 'company', 'about', 'spotlight-video', 'genz-section'], required: true },
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, default: '', trim: true },
  body: { type: String, default: '' },
  image: { type: String, default: '' },
  url: { type: String, default: '' },
  sourceUrl: { type: String, default: '', trim: true },
  sourceOwner: { type: String, default: '', trim: true },
  licence: { type: String, default: '', trim: true },
  attribution: { type: String, default: '', trim: true },
  rightsStatus: { type: String, enum: ['unverified', 'verified', 'owner-provided'], default: 'unverified' },
  verificationStatus: { type: String, enum: ['draft', 'pending', 'verified', 'rejected'], default: 'draft' },
  mediaType: { type: String, enum: ['image', 'video', 'mixed', 'text'], default: 'image' },
  fallbackUrl: { type: String, default: '', trim: true },
  verifiedBy: { type: String, default: '', trim: true },
  verifiedAt: { type: Date },
  notes: { type: String, default: '', trim: true },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('SiteContent', siteContentSchema);
