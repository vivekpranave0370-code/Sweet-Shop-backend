const express = require("express");
const cors=require("cors");
const dotenv=require("dotenv")
dotenv.config()
const adminrouter=require("./controllers/admincontroller")
const userrouter = require("./controllers/usercontroller");
const sweetrouter=require("./controllers/sweetcontroller")
const cartrouter=require("./controllers/cartcontroller")

require("./db");
const app = express();
app.use(cors())
app.use(express.json());
app.use("/uploads",express.static("uploads"))
app.use("/user", userrouter);
app.use("/admin",adminrouter)
app.use("/sweet",sweetrouter)
app.use("/user",cartrouter)
app.listen(3000, (app) => {console.log(app)});
