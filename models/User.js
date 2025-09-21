const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  
  // NAYE FIELDS ADD KIYE HAIN
  about: { type: String, default: 'EcoSwap Enthusiast | Turning Waste into Wealth' },
  avatar: { type: String, default: '/images/default-avatar.png' }, // Default avatar rakhenge
  
  // In future, you can add communities like this:
  // communities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
  
  resetToken: String,
  resetTokenExpire: Date,
}, { timestamps: true }); // `timestamps: true` se 'createdAt' field automatically mil jayega

// ... baaki ka code aesa hi rahega ...
userSchema.pre("save", async function(next){
  if(!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword){
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);