exports.deliveryUpdateEmail = ({
  customerName,
  orderId,
  orderStatus,
  items,
  totalAmount,
  deliveryAddress,
}) => {
  const address = deliveryAddress
    ? `${deliveryAddress.street}, ${deliveryAddress.city}, ${deliveryAddress.state}`
    : "Not provided";

  return `<!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><title>FoodFun Delivery Update</title></head>
  <body>
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #e85d04; margin: 0;">FoodFun</h1>
      </div>
      <h2 style="color: #333;">Delivery Update</h2>
      <p>Dear ${customerName || "Customer"},</p>
      <p>Your FoodFun order status has been updated.</p>
      <div style="background: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>New Status:</strong> <span style="color: #e85d04; font-weight: bold;">${orderStatus}</span></p>
        <p><strong>Delivery Address:</strong> ${address}</p>
        <p><strong>Total:</strong> ₹${Number(totalAmount).toFixed(2)}</p>
      </div>
      <a href="${process.env.CLIENT_URL || "http://localhost:3000"}/track-order/${orderId}" style="display: inline-block; background: #e85d04; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Track Order</a>
      <p style="color: #999; font-size: 13px; text-align: center; margin-top: 32px;">© ${new Date().getFullYear()} FoodFun. All rights reserved.</p>
    </div>
  </body>
  </html>`;
};
