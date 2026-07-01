const { instance } = require("../Config/razorpay.js");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Order = require("../Models/Order");
const User = require("../Models/User");
const mailSender = require("../utils/mailSender.js");
const { orderConfirmationEmail } = require("../mailTemplates/orderConfirmationEmail.js");
const { paymentSuccessEmail } = require("../mailTemplates/paymentSuccessEmail.js");
const { emitAdminNewOrderNotification, emitUserNotification } = require("../utils/socket.js");
const { buildUserResponse, saveCheckoutDetails } = require("../utils/checkoutProfile.js");

const buildOrderItems = (foodItems) =>
  foodItems.map((item) => ({
    foodItem: item.foodItemName || item.foodItem,
    quantity: item.quantity,
    price: item.foodItemPrice || item.price,
  }));

const calculateTotals = (foodItems, deliveryCharge = 40, taxRate = 0.05) => {
  const subtotal = foodItems.reduce(
    (sum, item) => sum + (item.foodItemPrice || item.price) * item.quantity,
    0
  );
  const tax = Math.round(subtotal * taxRate);
  const totalAmount = subtotal + deliveryCharge + tax;
  return { subtotal, tax, deliveryCharge, totalAmount };
};

const createOrderRecord = async ({
  userId,
  email,
  customerName,
  phone,
  foodItems,
  shippingAddress,
  location,
  paymentMethod,
  paymentStatus,
  status,
  razorpayOrderId,
  razorpayPaymentId,
}) => {
  const { subtotal, tax, deliveryCharge, totalAmount } = calculateTotals(foodItems);

  return Order.create({
    user: userId,
    email,
    customerName,
    phone,
    items: buildOrderItems(foodItems),
    subtotal,
    tax,
    deliveryCharge,
    totalAmount,
    paymentMethod,
    paymentStatus,
    status: status || "Confirmed",
    shippingAddress,
    location,
    razorpayOrderId,
    razorpayPaymentId,
    isDelivered: status === "Delivered",
    deliveredAt: status === "Delivered" ? new Date() : undefined,
  });
};

exports.captureOrderPayment = async (req, res) => {
  const { foodItems, totalAmount: clientTotal, deliveryCharge, tax, subtotal } = req.body;

  if (!foodItems || foodItems.length === 0) {
    return res.status(400).json({ success: false, message: "Cart is empty." });
  }

  try {
    const totals = calculateTotals(foodItems, deliveryCharge || 40);
    const amount = clientTotal || totals.totalAmount;

    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `foodfun_${Date.now()}`,
    };

    const paymentResponse = await instance.orders.create(options);

    return res.json({
      success: true,
      data: paymentResponse,
      key: process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY,
      totals: { ...totals, totalAmount: amount },
    });
  } catch (error) {
    console.log("ORDER PAYMENT ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not initiate payment." });
  }
};

exports.verifyOrderPayment = async (req, res) => {
  const bodyData = req.body.bodyData || req.body;
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    foodItems,
    customerName,
    phone,
    shippingAddress,
    location,
  } = bodyData;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !foodItems) {
    return res.status(400).json({ success: false, message: "Payment verification failed." });
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET;
  const expectedSignature = crypto.createHmac("sha256", secret).update(body).digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ success: false, message: "Invalid payment signature." });
  }

  try {
    const user = await User.findOne({ userEmail: req.user.email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const newOrder = await createOrderRecord({
      userId: user._id,
      email: req.user.email,
      customerName: customerName || user.userName,
      phone: phone || user.userPhoneNumber,
      foodItems,
      shippingAddress,
      location,
      paymentMethod: "Razorpay",
      paymentStatus: "Paid",
      status: "Confirmed",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    await saveCheckoutDetails(user, {
      customerName: customerName || user.userName,
      phone: phone || user.userPhoneNumber,
      shippingAddress,
    });

    emitAdminNewOrderNotification(newOrder);
    emitUserNotification(req.user.email, "user:order-confirmed", {
      type: "order-confirmed",
      order: newOrder,
    });

    await mailSender(
      req.user.email,
      "FoodFun Order Confirmation",
      orderConfirmationEmail({
        customerName: newOrder.customerName,
        orderId: newOrder._id,
        items: newOrder.items,
        totalAmount: newOrder.totalAmount,
        paymentMethod: "Razorpay",
        deliveryAddress: newOrder.shippingAddress,
        orderStatus: newOrder.status,
      })
    );

    await mailSender(
      req.user.email,
      "FoodFun Payment Successful",
      paymentSuccessEmail({
        customerName: newOrder.customerName,
        orderId: newOrder._id,
        paymentId: razorpay_payment_id,
        amount: newOrder.totalAmount,
        paymentMethod: "Razorpay",
        items: newOrder.items,
        deliveryAddress: newOrder.shippingAddress,
      })
    );

    const successfulPaymentToken = jwt.sign(
      { orderId: newOrder._id },
      process.env.JWT_PAYMENT_SECRET || process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      success: true,
      message: "Payment verified and order placed.",
      orderId: newOrder._id,
      successfulPaymentToken,
      user: buildUserResponse(user),
    });
  } catch (error) {
    console.log("ORDER PROCESSING ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not process order." });
  }
};

exports.sendOrderSuccessEmail = async (req, res) => {
  const { orderId, paymentId, amount } = req.body;

  if (!orderId) {
    return res.status(400).json({ success: false, message: "Order ID is required." });
  }

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    await mailSender(
      req.user.email,
      "FoodFun Payment Successful",
      paymentSuccessEmail({
        customerName: order.customerName,
        orderId: order._id,
        paymentId: paymentId || order.razorpayPaymentId,
        amount: amount ? amount / 100 : order.totalAmount,
        paymentMethod: order.paymentMethod,
        items: order.items,
        deliveryAddress: order.shippingAddress,
      })
    );

    return res.status(200).json({ success: true, message: "Payment confirmation email sent." });
  } catch (error) {
    console.log("EMAIL ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not send payment email." });
  }
};
