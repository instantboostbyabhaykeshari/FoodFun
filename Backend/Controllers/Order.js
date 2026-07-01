const Order = require("../Models/Order.js");

const DELIVERED_STATUSES = ["Delivered", "Cancelled"];

exports.orderStatus = async (req, res) => {
  try {
    const email = req.user?.email || req.body.email;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const allOrders = await Order.find({ email })
      .sort({ createdAt: -1 })
      .populate("user")
      .exec();

    const fetchRecentOrders = allOrders.filter(
      (order) => !DELIVERED_STATUSES.includes(order.status)
    );
    const foodOrder = allOrders.filter((order) =>
      DELIVERED_STATUSES.includes(order.status)
    );

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully.",
      foodOrder,
      fetchRecentOrders,
      allOrders,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Error fetching orders.",
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate("user").exec();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const adminEmails = (process.env.ADMIN_EMAIL || "admin@example.com")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const isAdmin =
      req.user?.role === "admin" || adminEmails.includes(req.user?.email?.toLowerCase());

    if (!isAdmin && order.email?.toLowerCase() !== req.user?.email?.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own orders.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Error fetching order details.",
    });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const allOrder = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user")
      .exec();

    return res.status(200).json({
      success: true,
      message: "All orders fetched successfully.",
      allOrder,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error fetching all orders.",
    });
  }
};
