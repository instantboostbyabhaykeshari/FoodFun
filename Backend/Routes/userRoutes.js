const express = require("express");
const router = express.Router();
const { sendOTP, signUp, logout, getMe, demoLogin } = require("../Controllers/auth.js");
const { auth } = require("../Middlewares/authorization.js");

router.post("/sendOtp", sendOTP);
router.post("/signUp", signUp);
router.post("/demoLogin", demoLogin);
router.get("/me", auth, getMe);
router.post("/logout", auth, logout);

module.exports = router;
