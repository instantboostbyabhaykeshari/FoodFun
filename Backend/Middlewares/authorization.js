const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

exports.auth = (req, res, next) => {
  try {
    const token =
      req.cookies.token ||
      req.body.token ||
      (req.header("Authorization") && req.header("Authorization").replace("Bearer ", ""));

    if (!token) {
      return res.status(401).json({ success: false, message: "Please log in to FoodFun." });
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decode;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
};

exports.isAdmin = (req, res, next) => {
  try {
    const adminEmails = (process.env.ADMIN_EMAIL || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const userEmail = req.user?.email?.toLowerCase();
    const isAdminByRole = req.user?.role === "admin";
    const isAdminByEmail = adminEmails.includes(userEmail);

    if (!isAdminByRole && !isAdminByEmail) {
      return res.status(403).json({ success: false, message: "Admin access required." });
    }

    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: "Admin access denied." });
  }
};
