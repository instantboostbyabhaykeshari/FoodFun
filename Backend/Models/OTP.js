const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");
const { OTPVerificationEmail } = require("../mailTemplates/OTPVerificationTemplate.js");

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 10 * 60,
  },
});

async function sendVerificationEmail(email, otp) {
  try {
    await mailSender(
      email,
      "FoodFun Login Verification",
      OTPVerificationEmail(email, otp)
    );
  } catch (err) {
    console.log("OTP email send failed:", err);
    throw err;
  }
}

otpSchema.pre("save", async function (next) {
  await sendVerificationEmail(this.email, this.otp);
  next();
});

const OTP = mongoose.model("OTP", otpSchema);
module.exports = OTP;
