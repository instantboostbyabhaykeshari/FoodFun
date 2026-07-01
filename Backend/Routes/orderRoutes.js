const express = require("express");
const router = express.Router();
const { orderStatus, getAllOrders, getOrderById } = require("../Controllers/Order.js");
const { auth, isAdmin } = require("../Middlewares/authorization.js");

router.post("/allOrder", auth, orderStatus);
router.get("/getAllOrders", auth, isAdmin, getAllOrders);
router.get("/:orderId", auth, getOrderById);

module.exports = router;
