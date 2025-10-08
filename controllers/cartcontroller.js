const express = require("express");
const router = express.Router();
const Cart = require("../Cart.model/cart");
const Order = require("../Order.model/Order");
const jwt = require("jsonwebtoken");
const PayU = require("payu-websdk");
const crypto = require("crypto")


router.get("/usercart", async (req, res) => {
  const token = req.headers.authorization.slice(7);

  const decode = jwt.verify(token, "password");
  const cart = await Cart.find({ userid: decode.id }).populate("productid");
  res.json(cart);
});
router.post("/checkout", async (req, res) => {
  const token = req.headers.authorization.slice(7);

  const decode = jwt.verify(token, "password");
  const userid = decode.id;
  const existing = await Cart.find({ userid });
  const items = await Cart.find({ userid }).populate("productid");
  const price = items.reduce(
    (acc, item) => acc + item.productid.price * item.count,
    0
  );

  const { address, country, zipcode, state, city } = req.body;
  try {
    const neworder = new Order({
      address: address,
      country: country,
      zipcode: zipcode,
      state: state,
      city: city,
      price: price,
      products: existing,
      userid: userid,
    });

    await neworder.save();
    res.json({ message: "success",neworder });
    await Cart.deleteMany({userid})
  } catch (e) {
    res.status(400).json({ message: "error", error: e });
  }
});
router.post("/usercart/:id", async (req, res) => {
  const token = req.headers.authorization.slice(7);

  const decode = jwt.verify(token, "password");
  const userid = decode.id;
  try {
    const existing = await Cart.findOne({ productid: req.params.id, userid });
    if (existing) {
      existing.count++;
      await existing.save();
      res.json({ message: "success" });
      return;
    }
    const newcart = new Cart({
      productid: req.params.id,
      count: 1,
      userid: userid,
    });
    await newcart.save();
    res.json({ message: "success" });
  } catch (e) {
    res.status(400).json({ message: "error", error: e });
  }
});
router.get("/getprice", async (req, res) => {
  const token = req.headers.authorization.slice(7);

  const decode = jwt.verify(token, "password");
  const userid = decode.id;
  const items = await Cart.find({ userid }).populate("productid");
  const price = items.reduce(
    (acc, item) => acc + item.productid.price * item.count,
    0
  );
  res.json({ price });
});
router.get("/successfull",async (req,res) =>{
    const token=req.headers.authorization.slice(7);
    const decode=jwt.verify(token,"password");
    const userid=decode.id;
    const order = await Order.findOne({ userid }).sort({createdAt:-1}).populate("products.productid");
  res.json(order);

})
router.delete("/usercart/:id", async (req, res) => {
  const token = req.headers.authorization.slice(7);
  const decode = jwt.verify(token, "password");
  const userid = decode.id;
  try {
    const existing = await Cart.findOne({ productid: req.params.id, userid });

    if (existing) {
      existing.count--;
      if (existing.count == 0) {
        await Cart.deleteOne({ productid: req.params.id, userid });
      } else {
        await existing.save();
      }
      res.json({ message: "success" });
    } else {
      res.status(404).json({ message: "product not found" });
    }
  } catch (e) {
    res.status(400).json({ message: "error" });
  }
});
router.delete("/cartdelete/:id", async (req, res) => {
  try {
    const token = req.headers.authorization.slice(7);
    const decode = jwt.verify(token, "password");
    const userid = decode.id;
    await Cart.deleteOne({ productid: req.params.id, userid });
    res.json({ message: "succes" });
  } catch {
    res.status(400).json({ message: "error" });
  }
});
router.get("/cartcount", async (req, res) => {
  const token = req.headers.authorization.slice(7);
  const decode = jwt.verify(token, "password");

  const count = await Cart.countDocuments({ userid: decode.id });
  res.json({ count });
});

const payuClient = new PayU({
  key: process.env.MERCHANT_KEY,
  salt: process.env.MERCHANT_SALT
},"TEST");     // Possible value  = TEST/LIVE
function generateHash(params, salt) {
  let hashString = params["key"] + "|" + params["txnid"] + "|" + params["amount"] + "|" + params["productinfo"] + "|" + params["firstname"] + "|" + params["email"] + "||||||" + salt;

  // Generate the hash
  const hash = sha512(hashString);

  return hash;
}

function sha512(str) {
  const hash = crypto.createHash('sha512')
  hash.update(str)
  return hash.digest("hex");
}
router.post("/test",async(req,res)=>{
  const { address: address,
    country: country,
    zipcode: zipcode,
    state: state,
    city: city,
    price: price,
  txnid} = req.body
  
  const params={
    "key":process.env.MERCHANT_KEY,
    "txnid":txnid,
    "amount":price   ,
    "productinfo":"cartinfo",
    "firstname":"pranave",
    "address":address,
    "city":city,
    "state":state,
    "zipcode":zipcode,
    "country":country,
    "email":"vivekpranave0370@gmail.com",
    "phone":"9074926530",
    "surl":"http://localhost:3000/user/paysuccess?txnid="+txnid,
    "furl":"http://localhost:3000/user/payfail"
  }
  
  const hash = generateHash(params, process.env.MERCHANT_SALT);

params["hash"] = hash;
  let val = payuClient.paymentInitiate(params)
  res.send(val)
  console.log(val)
});
router.post("/paysuccess",async(req,res)=>{
  console.log("sq",req.query)
  console.log("sb",req.body)
  let val = await payuClient.verifyPayment(req.query.txnid)
    console.log(val)
    await Order.findByIdAndUpdate(req.query.txnid,{paid:true})
  res.redirect("http://localhost:4000/payment")
})
router.post("/payfail",async(req,res)=>{
  console.log("fq",req.query)
  console.log("fb",req.body)
  res.redirect("http://localhost:4000/usercart")
})


module.exports = router;
