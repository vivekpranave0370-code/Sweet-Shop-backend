const mongoose=require("mongoose");
const userschema=new mongoose.Schema({
Username:{type:String,unique:true,required:true},
Email:{type:String,unique:true,required:true},
number:{type:String,unique:true},
Password:{type:String,required:true}

})
const User=mongoose.model("user",userschema)
module.exports=User















