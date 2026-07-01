const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

let io;

const adminEmails = () =>
  (process.env.ADMIN_EMAIL || "admin@example.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

const isAdminPayload = (payload) =>
  payload?.role === "admin" || adminEmails().includes(payload?.email?.toLowerCase());

const sanitizeOrder = (order) => {
  const orderObject = order?.toObject ? order.toObject() : order;

  return {
    _id: orderObject._id,
    customerName: orderObject.customerName,
    email: orderObject.email,
    phone: orderObject.phone,
    items: orderObject.items || [],
    totalAmount: orderObject.totalAmount,
    paymentMethod: orderObject.paymentMethod,
    paymentStatus: orderObject.paymentStatus,
    status: orderObject.status,
    shippingAddress: orderObject.shippingAddress,
    location: orderObject.location,
    createdAt: orderObject.createdAt || new Date(),
    user: orderObject.user,
  };
};

const setupSocket = (server, allowedOrigins) => {
  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required."));
      }

      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      return next();
    } catch (err) {
      return next(new Error("Invalid session."));
    }
  });

  io.on("connection", (socket) => {
    const email = socket.user?.email?.toLowerCase();

    if (isAdminPayload(socket.user)) {
      socket.join("admins");
    }

    if (email) {
      socket.join(`user:${email}`);
    }

    socket.emit("notifications:ready", {
      role: isAdminPayload(socket.user) ? "admin" : "user",
    });
  });
};

const emitAdminNewOrderNotification = (order) => {
  if (!io) return;

  io.to("admins").emit("admin:new-order", {
    type: "new-order",
    order: sanitizeOrder(order),
    receivedAt: new Date(),
  });
};

const emitUserNotification = (email, eventName, payload) => {
  if (!io || !email) return;

  io.to(`user:${email.toLowerCase()}`).emit(eventName, payload);
};

module.exports = {
  setupSocket,
  emitAdminNewOrderNotification,
  emitUserNotification,
};
