const Order = require("../Models/Order.js");
const User = require("../Models/User.js");
const Category = require("../Models/Category.js");
const FoodItem = require("../Models/FoodItem.js");
const mailSender = require("../utils/mailSender.js");
const { deliveryUpdateEmail } = require("../mailTemplates/deliveryUpdateEmail.js");
const { emitUserNotification } = require("../utils/socket.js");

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      totalUsers,
      totalFoodItems,
      revenueResult,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["Pending", "Confirmed", "Preparing", "Out for Delivery"] } }),
      Order.countDocuments({ status: "Delivered" }),
      Order.countDocuments({ status: "Cancelled" }),
      User.countDocuments(),
      FoodItem.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ["Paid", "Pending"] }, status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        totalUsers,
        totalFoodItems,
        totalRevenue: revenueResult[0]?.total || 0,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Failed to load dashboard stats." });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select("-__v");
    return res.status(200).json({ success: true, users });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch users." });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId, status, paymentStatus } = req.body;

    if (!orderId || !status) {
      return res.status(400).json({ success: false, message: "Order ID and status are required." });
    }

    const updateData = { status };
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (status === "Delivered") {
      updateData.isDelivered = true;
      updateData.deliveredAt = new Date();
    }

    const order = await Order.findByIdAndUpdate(orderId, updateData, { new: true }).populate("user");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    await mailSender(
      order.email,
      "FoodFun Delivery Update",
      deliveryUpdateEmail({
        customerName: order.customerName,
        orderId: order._id,
        orderStatus: order.status,
        items: order.items,
        totalAmount: order.totalAmount,
        deliveryAddress: order.shippingAddress,
      })
    );

    emitUserNotification(order.email, "user:order-status-updated", {
      type: "order-status-updated",
      order,
    });

    return res.status(200).json({
      success: true,
      message: "Order status updated.",
      order,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Failed to update order status." });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { orderId, paymentStatus } = req.body;

    if (!orderId || !paymentStatus) {
      return res.status(400).json({ success: false, message: "Order ID and payment status are required." });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    emitUserNotification(order.email, "user:payment-status-updated", {
      type: "payment-status-updated",
      order,
    });

    return res.status(200).json({ success: true, message: "Payment status updated.", order });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to update payment status." });
  }
};

exports.getAllCategoriesAdmin = async (req, res) => {
  try {
    const categories = await Category.find().populate("foodItems");
    return res.status(200).json({ success: true, categories });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch categories." });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.body;
    await Category.findByIdAndDelete(categoryId);
    return res.status(200).json({ success: true, message: "Category deleted." });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to delete category." });
  }
};

exports.browseFoodItems = async (req, res) => {
  try {
    const { search, categoryId } = req.query;
    const filter = { status: "Published", isAvailable: true };

    if (categoryId) filter.category = categoryId;
    if (search) {
      filter.$or = [
        { foodItemName: { $regex: search, $options: "i" } },
        { foodItemDescription: { $regex: search, $options: "i" } },
      ];
    }

    const foodItems = await FoodItem.find(filter).populate("category").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, foodItems });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch food items." });
  }
};
