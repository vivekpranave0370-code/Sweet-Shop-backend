const express = require("express");
const Sweet = require("../Sweetmodel/sweet");
const router = express.Router();
var multer = require("multer");
var path = require("path");

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); //Appending extension
  },
});

var upload = multer({ storage: storage });

router.post("/upload", upload.single("sweetimage"), async (req, res) => {
  const { title, description, price } = req.body;
  try {
    const newsweet = new Sweet({
      sweetimage: req.file.filename,
      title: title,
      description: description,
      price: price,
    });

    await newsweet.save();
    res.json({ message: "success" });
  } catch (e) {
    res.status(400).json({ message: "error", error: e });
  }
});
router.get("/sweet", async (req, res) => {
  const sweet = await Sweet.find();
  res.json(sweet);
});
router.get("/sweetsearch", async (req, res) => {
  const search = req.query.search;
  const sweet = await Sweet.find({
    $or: [
      { description: { $regex: search, $options: "i" } },
      { title: { $regex: search, $options: "i" } },
    ],
  });
  res.json(sweet);
});
router.get("/totalsweets",async(req,res)=>{
    const count= await Sweet.countDocuments()
    res.json(count)
})
module.exports = router;
