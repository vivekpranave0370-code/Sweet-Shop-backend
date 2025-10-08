const mongoose=require("mongoose")
const cartschema=new mongoose.Schema({
    productid:{type:mongoose.Schema.ObjectId,ref:"sweet"},
    userid:{type:mongoose.Schema.ObjectId,ref:"user"},
    count:{type:Number ,default:1}
})
const Cart=mongoose.model("cart",cartschema)
module.exports=Cart