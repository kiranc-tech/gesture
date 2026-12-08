const mongoose=require('mongoose');
const destinationSchema=new mongoose.Schema({name:{type:String,required:true,trim:true},state:{type:String,required:true,trim:true},category:{type:String,default:'Culture'},image:{type:String,default:''},summary:{type:String,required:true},featured:{type:Boolean,default:false},active:{type:Boolean,default:true}},{timestamps:true});
module.exports=mongoose.model('Destination',destinationSchema);
