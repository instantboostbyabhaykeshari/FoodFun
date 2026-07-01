const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
  userName: {
    type: String,
    trim: true,
    default: "FoodFun User",
  },
  userEmail: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  userPhoneNumber: {
    type: String,
    required: true,
    trim: true,
  },
  userProfilePicture: {
    type: String,
    default: "https://api.dicebear.com/9.x/initials/svg?seed=FoodFun",
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  checkoutDetails: {
    customerName: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    shippingAddress: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zipCode: { type: String, trim: true },
      country: { type: String, trim: true, default: "India" },
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const User = mongoose.model("User", profileSchema);
module.exports = User;
