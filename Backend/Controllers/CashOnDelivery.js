const Order = require("../Models/Order.js");
const User = require("../Models/User.js");
const mailSender = require("../utils/mailSender.js");
const { orderConfirmationEmail } = require("../mailTemplates/orderConfirmationEmail.js");
const { codConfirmationEmail } = require("../mailTemplates/codConfirmationEmail.js");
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

exports.cashOnDelivery = async (req, res) => {
  try {
    const {
      foodItems,
      totalAmount: clientTotal,
      customerName,
      phone,
      shippingAddress,
      location,
      deliveryCharge,
    } = req.body;

    if (!foodItems || foodItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty.",
      });
    }

    if (!shippingAddress?.street) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    const user = await User.findOne({ userEmail: req.user.email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const totals = calculateTotals(foodItems, deliveryCharge || 40);

    const newOrder = await Order.create({
      user: user._id,
      email: req.user.email,
      customerName: customerName || user.userName,
      phone: phone || user.userPhoneNumber,
      items: buildOrderItems(foodItems),
      subtotal: totals.subtotal,
      tax: totals.tax,
      deliveryCharge: totals.deliveryCharge,
      totalAmount: clientTotal || totals.totalAmount,
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
      status: "Confirmed",
      shippingAddress,
      location,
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
        paymentMethod: "Cash on Delivery",
        deliveryAddress: newOrder.shippingAddress,
        orderStatus: newOrder.status,
      })
    );

    await mailSender(
      req.user.email,
      "FoodFun Cash on Delivery Confirmation",
      codConfirmationEmail({
        customerName: newOrder.customerName,
        orderId: newOrder._id,
        items: newOrder.items,
        totalAmount: newOrder.totalAmount,
        deliveryAddress: newOrder.shippingAddress,
      })
    );

    return res.status(200).json({
      success: true,
      message: "Cash on Delivery order placed successfully.",
      orderId: newOrder._id,
      user: buildUserResponse(user),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Failed to place Cash on Delivery order.",
    });
  }
};
