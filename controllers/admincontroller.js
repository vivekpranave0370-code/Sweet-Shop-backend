const express=require ("express")
const router=express.Router();
const jwt=require("jsonwebtoken");
const Order = require("../Order.model/Order");
const Sweet = require("../Sweetmodel/sweet");
const Cart = require("../Cart.model/cart");


router.post("/login" ,async(req,res)=>{
   const  {email,password}=req.body;

   if (email!=="admin123@gmail.com"){
 res.status(400).json({message:"enter the email"})
 return;
   }
   if(password!=="0987"){
    res.status(400).json({message:"enter the password"})
    return;
   }
  const  token=jwt.sign("admin login","password")
  res.json({message:"login successfull",token})
})
router.get("/username",async(req,res)=>{
  const data= await Order.find().populate("userid","Username").select("userid createdAt ")
  res.json(data)
})
router.get("/totalorder",async(req,res)=>{
  const order=await Order.countDocuments()
  res.json(order);
})
router.delete("/admintrash/:id",async(req,res)=>{ 
 
 await Order.deleteOne({_id:req.params.id})  
 res.json({message:"deleted"})
})
router.delete("/productdelete/:id",async(req,res)=>{
await Sweet.deleteOne({_id:req.params.id})
res.json({message:"deleted"})
})
router.get("/totalsales",async(req,res)=>{
  const cartlist=await Order.find()
  const sale=   cartlist.reduce((acc,item)=> acc+Number(item.price),0)
  res.json(sale)
})
router.get("/barchart",async(req,res)=>{
  const chart= await Order.aggregate([
    {$unwind:"$products"},
    {$group:{
      _id:"$products.productid",
      sold:{$sum:"$products.count"}
    }},
    {
      $lookup:{
        from:"sweets",
        localField:"_id",
        foreignField:"_id",
        as:"product"
      }
    },
      {
        $project:{
          name:{$arrayElemAt:["$product.title",0]},
          sold:1
        }
      }
    
  ])
  res.json(chart)
})
router.get("/itemdetails",async(req,res)=>{
  const order=await Order.find({paid:true}).populate("userid")
  res.json(order);
})
router.get("/displaydetails/:id",async(req,res)=>{
  const order=await Order.findOne({paid:true,_id:req.params.id}).populate("products.productid")
  res.json(order);
})

module.exports=router;