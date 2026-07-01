exports.paymentSuccessEmail = ({
  customerName,
  orderId,
  paymentId,
  amount,
  paymentMethod,
  items,
  deliveryAddress,
}) => {
  const address = deliveryAddress
    ? `${deliveryAddress.street}, ${deliveryAddress.city}, ${deliveryAddress.state}`
    : "Not provided";

  const itemList = (items || [])
    .map((item) => `<li>${item.foodItem || item.foodItemName} × ${item.quantity}</li>`)
    .join("");

  return `<!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><title>FoodFun Payment Successful</title></head>
  <body>
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #e85d04; margin: 0;">FoodFun</h1>
      </div>
      <h2 style="color: #2d6a4f;">Payment Successful ✓</h2>
      <p>Dear ${customerName || "Customer"},</p>
      <p>Your payment for FoodFun order has been received successfully.</p>
      <div style="background: #f0fdf4; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Payment ID:</strong> ${paymentId || "N/A"}</p>
        <p><strong>Amount Paid:</strong> ₹${Number(amount).toFixed(2)}</p>
        <p><strong>Payment Method:</strong> ${paymentMethod || "Razorpay"}</p>
        <p><strong>Delivery Address:</strong> ${address}</p>
        ${itemList ? `<p><strong>Items:</strong></p><ul>${itemList}</ul>` : ""}
      </div>
      <p style="color: #999; font-size: 13px; text-align: center; margin-top: 32px;">© ${new Date().getFullYear()} FoodFun. All rights reserved.</p>
    </div>
  </body>
  </html>`;
};
