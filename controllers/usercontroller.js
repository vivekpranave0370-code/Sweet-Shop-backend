const express = require("express");
const User = require("../Usermodel/user");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const transporter = require("../email");


router.post("/resetpassword", async (req, res) => {
  const { email } = req.body;
  const existinguser = await User.findOne({ Email:email });

  if (!existinguser) {
    res.status(400).json({ message: "you haven't registered yet" });
  } else {
    try{
      const token=jwt.sign({id:existinguser._id},"password")
    await transporter.sendMail({
      from: '"Pranave" <'+process.env.GOOGLE_EMAILADDRESS+'>',
      to: email,
      text: `Please reset your password from below link:
http://localhost:4000/resetpassword?token=${token}
`,
    });
    res.json({ message: "email send successfully" });

}
    catch(error){
        res.status(400).json({ message: "email error",error });

  }}
});

router.post("/userregister", async (req, res) => {
  const { username, email, number, password, confirmpassword } = req.body;
  const existinguser = await User.findOne({ email });
  if (existinguser) {
    res.status(400).json({ message: "User already existed" });
    return;
  }
  if (password == "") {
    res.status(400).json({ message: "enter the password" });
    return;
  }
  if (password != confirmpassword) {
    res.status(400).json({ message: "reenter password" });
  } else {
    try {
      let hash = bcrypt.hashSync(password, 10);

      const newuser = new User({
        Username: username,
        Email: email,
        number: number,
        Password: hash,
      });
      await newuser.save();
      res.json({ message: "success" });
    } catch (e) {
      res.status(400).json({ message: "error", error: e });
    }
  }
});

// let isvalid = bcrypt.compareSync()
router.post("/userlogin", async (req, res) => {
  const { email, password } = req.body;
  const newuser = await User.findOne({ Email: email }).exec();
  console.log(newuser);

  const token = jwt.sign({ id: newuser._id }, "password");
  res.json({ message: "Login Successful", token });
});

router.get("/profile", async (req, res) => {
  const token = req.headers.authorization.slice(7);
  const decode = jwt.verify(token, "password");
  const user = await User.findOne({ _id: decode.id });
  res.json(user);
});
router.put("/profile", async (req, res) => {
  const token = req.headers.authorization.slice(7);
  const decode = jwt.verify(token, "password");
  const user = await User.findOne({ _id: decode.id });
  const { username, email, number } = req.body;
  await user.updateOne({ Username: username, Email: email, number });
  res.json({ message: "success" });
});
router.get("/totalusers", async (req, res) => {
  const count = await User.countDocuments();
  res.json(count);
});
router.post("/newpassword",async(req,res)=>{
  try{
  const {newpassword,confirmpassword,token}=req.body;
  const decode=jwt.verify(token,"password")
    const user=await User.findOne({_id:decode.id})
    if(newpassword==confirmpassword){
      user.Password=bcrypt.hashSync(newpassword,10)
      await user.save()
      res.json({message:("successfully changed")})
    }
    else{
     res.status(400).json ({message:"Password is wrong"})
    }
}
  catch{
    res.status(400).json("failed to verify")
  }
})



module.exports = router;
