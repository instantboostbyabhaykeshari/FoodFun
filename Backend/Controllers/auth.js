const jwt = require("jsonwebtoken");
const otpGenerator = require("otp-generator");
const User = require("../Models/User.js");
const OTP = require("../Models/OTP.js");
const { buildUserResponse } = require("../utils/checkoutProfile.js");

const isAdminEmail = (email) => {
  const adminEmails = (process.env.ADMIN_EMAIL || "admin@example.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email?.toLowerCase());
};

const DEMO_ACCOUNTS = [
  {
    email: "user@example.com",
    phoneNumber: "9876543210",
    password: "123456",
    role: "user",
    name: "Demo User",
  },
  {
    email: "admin@example.com",
    phoneNumber: "9999999999",
    password: "admin123",
    role: "admin",
    name: "Demo Admin",
  },
];

exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    const otp = otpGenerator.generate(6, {
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });

    await OTP.create({ email, otp });

    return res.status(201).json({
      success: true,
      message: "OTP sent to your email successfully.",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please try again.",
    });
  }
};

exports.signUp = async (req, res) => {
  try {
    const { email, phoneNumber, otp, customerName } = req.body;

    if (!email || !phoneNumber || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email, phone number, and OTP are required.",
      });
    }

    const recentOtp = await OTP.findOne({ email }).sort({ createdAt: -1 });

    if (!recentOtp) {
      return res.status(401).json({
        success: false,
        message: "OTP expired or not found. Please request a new OTP.",
      });
    }

    if (String(otp) !== String(recentOtp.otp)) {
      return res.status(401).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    let user = await User.findOne({ userEmail: email });

    if (user) {
      user.userPhoneNumber = phoneNumber;
      if (customerName) user.userName = customerName;
      if (isAdminEmail(email)) user.role = "admin";
      await user.save();
    } else {
      user = await User.create({
        userEmail: email,
        userPhoneNumber: phoneNumber,
        userName: customerName || "FoodFun User",
        role: isAdminEmail(email) ? "admin" : "user",
      });
    }

    const payload = {
      email: user.userEmail,
      phoneNumber: user.userPhoneNumber,
      userId: user._id,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const options = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      sameSite: "lax",
    };

    return res.cookie("token", token, options).status(200).json({
      success: true,
      token,
      user: buildUserResponse(user),
      message: "Logged in to FoodFun successfully.",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findOne({ userEmail: req.user.email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    return res.status(200).json({
      success: true,
      user: buildUserResponse(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch user." });
  }
};

exports.logout = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({
      success: true,
      message: "Logged out from FoodFun successfully.",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Logout failed.",
    });
  }
};

exports.demoLogin = async (req, res) => {
  try {
    const { email, phoneNumber, password } = req.body;

    if (!email || !phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: "Email, phone number, and password are required.",
      });
    }

    const demoAccount = DEMO_ACCOUNTS.find(
      (a) =>
        a.email.toLowerCase() === email.toLowerCase() &&
        a.phoneNumber === phoneNumber &&
        a.password === password
    );

    if (!demoAccount) {
      return res.status(401).json({
        success: false,
        message: "Invalid demo credentials.",
      });
    }

    let user = await User.findOne({ userEmail: demoAccount.email });

    if (user) {
      user.userPhoneNumber = demoAccount.phoneNumber;
      user.userName = demoAccount.name;
      user.role = demoAccount.role;
      await user.save();
    } else {
      user = await User.create({
        userEmail: demoAccount.email,
        userPhoneNumber: demoAccount.phoneNumber,
        userName: demoAccount.name,
        role: demoAccount.role,
      });
    }

    const payload = {
      email: user.userEmail,
      phoneNumber: user.userPhoneNumber,
      userId: user._id,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const options = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      sameSite: "lax",
    };

    return res.cookie("token", token, options).status(200).json({
      success: true,
      token,
      user: buildUserResponse(user),
      message: "Demo login successful.",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Demo login failed. Please try again.",
    });
  }
};
