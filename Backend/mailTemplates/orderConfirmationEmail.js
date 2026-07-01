const formatItems = (items) =>
  items
    .map(
      (item) =>
        `<li style="padding: 6px 0;">${item.foodItem || item.foodItemName} × ${item.quantity} — ₹${(item.price * item.quantity).toFixed(2)}</li>`
    )
    .join("");

exports.orderConfirmationEmail = ({
  customerName,
  orderId,
  items,
  totalAmount,
  paymentMethod,
  deliveryAddress,
  orderStatus,
}) => {
  const address = deliveryAddress
    ? `${deliveryAddress.street}, ${deliveryAddress.city}, ${deliveryAddress.state} ${deliveryAddress.zipCode}`
    : "Not provided";

  return `<!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><title>FoodFun Order Confirmation</title></head>
  <body>
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #1a1a1a;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #e85d04; margin: 0;">FoodFun</h1>
      </div>
      <h2 style="color: #333;">Order Confirmation</h2>
      <p>Dear ${customerName || "Customer"},</p>
      <p>Thank you for ordering with FoodFun! Your order has been placed successfully.</p>
      <div style="background: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Status:</strong> ${orderStatus || "Pending"}</p>
        <p><strong>Payment Method:</strong> ${paymentMethod}</p>
        <p><strong>Delivery Address:</strong> ${address}</p>
        <p><strong>Items:</strong></p>
        <ul style="padding-left: 20px;">${formatItems(items)}</ul>
        <p style="font-size: 18px; font-weight: bold; color: #e85d04;">Total: ₹${Number(totalAmount).toFixed(2)}</p>
      </div>
      <a href="${process.env.CLIENT_URL || "http://localhost:3000"}/track-order/${orderId}" style="display: inline-block; background: #e85d04; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">Track Your Order</a>
      <p style="color: #999; font-size: 13px; text-align: center; margin-top: 32px;">© ${new Date().getFullYear()} FoodFun. All rights reserved.</p>
    </div>
  </body>
  </html>`;
};
