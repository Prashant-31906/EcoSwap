const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

// REGISTER PAGE
router.get('/register', (req, res) => {
    res.render('register',{error:null}); // views/register.ejs
});

// LOGIN PAGE
router.get('/login', (req, res) => {
    res.render('login',{error:null}); // views/login.ejs
});

// LOGOUT (optional)
router.get('/logout', (req, res) => {
    res.clearCookie('token'); // JWT stored in cookie
    res.redirect('/login');
});
// REGISTER
router.post("/register", async (req,res)=>{
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if(user) return res.render("register", { error: "User already exists" });
    user = await User.create({ name, email, password });
    
    // FIX HERE: user._id ko string me convert karo
    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1d" });
    
    res.cookie("token", token, { httpOnly:true });
    res.redirect("/myprofile");
  } catch (err) {
    console.error(err);
    res.render("register", { error: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req,res)=>{
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if(!user) return res.render("login", { error: "Invalid credentials" });
    
    const isMatch = await user.matchPassword(password);
    if(!isMatch) return res.render("login", { error: "Invalid credentials" });
    
    // FIX HERE: user._id ko string me convert karo
    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.cookie("token", token, { httpOnly:true });
    res.redirect("/myprofile");
  } catch(err){
    console.error(err);
    res.render("login", { error: "Server error" });
  }
});

// LOGOUT
router.get("/logout", (req,res)=>{
  res.clearCookie("token");
  res.redirect("/");
});

// FORGOT PASSWORD
router.post("/forgot", async (req,res)=>{
  const { email } = req.body;
  try{
    const user = await User.findOne({ email });
    if(!user) return res.render("forgot", { error: "No user found" });

    const token = crypto.randomBytes(20).toString("hex");
    user.resetToken = token;
    user.resetTokenExpire = Date.now() + 3600000; // 1 hour
    await user.save();

    // Nodemailer setup
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      to: user.email,
      from: process.env.EMAIL_USER,
      subject: "Password Reset Request",
      text: `Reset your password: http://${req.headers.host}/reset/${token}`
    };

    await transporter.sendMail(mailOptions);
    res.render("forgot", { success: "Reset email sent" });

  } catch(err){
    console.error(err);
    res.render("forgot", { error: "Server error" });
  }
});

// RESET PASSWORD PAGE
router.get("/reset/:token", async (req,res)=>{
  const user = await User.findOne({ resetToken: req.params.token, resetTokenExpire: { $gt: Date.now() }});
  if(!user) return res.send("Invalid or expired token");
  res.render("reset", { token: req.params.token });
});

// RESET PASSWORD SUBMIT
router.post("/reset/:token", async (req,res)=>{
  const user = await User.findOne({ resetToken: req.params.token, resetTokenExpire: { $gt: Date.now() }});
  if(!user) return res.send("Invalid or expired token");
  user.password = req.body.password;
  user.resetToken = undefined;
  user.resetTokenExpire = undefined;
  await user.save();
  res.redirect("/login");
});

module.exports = router;
