const mongoose=require("mongoose")
const sweetschema= new mongoose.Schema({
    sweetimage:{type:String,required:true},
    title:{type:String,required:true},
    description:{type:String,required:true},
    price:{type:String,required:true}
})
const Sweet=mongoose.model('sweet',sweetschema)
module.exports=Sweet