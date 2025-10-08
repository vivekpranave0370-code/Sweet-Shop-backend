
const mongoose=require("mongoose");
const orderschema=new mongoose.Schema({
   userid :{type:mongoose.Schema.ObjectId,ref:"user"},
 
   price:{type:String,required:true},
   products:[{
    productid:{type:mongoose.Schema.ObjectId,ref:"sweet"}
    ,count:{type:Number,required:true}
   }],
   address:{type:String,required:true},
   country:{type:String,required:true},
   zipcode:{type:String,required:true},
   state:{type:String,required:true},
   city:{type:String,required:false},
   paid:{type:Boolean,default:false}
},{timestamps:true})
const Order=mongoose.model('order',orderschema)
module.exports=Order