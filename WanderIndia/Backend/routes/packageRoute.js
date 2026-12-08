const express=require('express');
const mongoose=require('mongoose');
const TourPackage=require('../models/TourPackage');
const Itinerary=require('../models/Itinerary');
const router=express.Router();

router.get('/',async(req,res)=>{
  try{res.json(await TourPackage.find({active:true}).sort({createdAt:-1}).lean());}
  catch(e){console.error('Package list error:',e);res.status(500).json({message:'Could not load tour packages.'});}
});

router.get('/:id',async(req,res)=>{
  if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:'Invalid package reference.'});
  try{
    const packageItem=await TourPackage.findOne({_id:req.params.id,active:true}).lean();
    if(!packageItem)return res.status(404).json({message:'Package not found.'});
    const itinerary=await Itinerary.find({packageId:packageItem._id}).sort({day:1}).lean();
    res.json({package:packageItem,itinerary});
  }catch(e){console.error('Package detail error:',e);res.status(500).json({message:'Could not load package details.'});}
});

module.exports=router;
