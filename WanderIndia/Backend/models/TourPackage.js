const mongoose = require('mongoose');
const accommodationSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  location: { type: String, trim: true },
  roomCategory: { type: String, trim: true },
  stayDuration: { type: String, trim: true },
  facilities: [{ type: String, trim: true }],
  priceNote: { type: String, trim: true },
  sourceUrl: { type: String, trim: true },
  checkedAt: { type: Date },
  approvalStatus: { type: String, enum: ['draft', 'approved'], default: 'draft' }
}, { _id: false });

const packageDetailsSchema = new mongoose.Schema({
  destinationDetails: { type: String, default: '' },
  meals: { type: String, default: '' },
  transportation: { type: String, default: '' },
  pickupDrop: { type: String, default: '' },
  includedActivities: [{ type: String, trim: true }],
  optionalActivities: [{ type: String, trim: true }],
  additionalCharges: { type: String, default: '' },
  taxesAndFees: { type: String, default: '' },
  inclusions: [{ type: String, trim: true }],
  exclusions: [{ type: String, trim: true }],
  cancellationPolicy: { type: String, default: '' },
  terms: { type: String, default: '' },
  importantInstructions: { type: String, default: '' },
  safetyInformation: { type: String, default: '' },
  disclaimer: { type: String, default: '' },
  accommodations: [accommodationSchema]
}, { _id: false });

const tourPackageSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true},
  region:{type:String,required:true,trim:true},
  category:{type:String,default:'Culture'},
  duration:{type:String,required:true},
  price:{type:Number,required:true,min:0},
  image:{type:String,default:''},
  description:{type:String,required:true},
  details:{type:packageDetailsSchema,default:()=>({})},
  active:{type:Boolean,default:true}
},{timestamps:true});
module.exports=mongoose.model('TourPackage',tourPackageSchema);
