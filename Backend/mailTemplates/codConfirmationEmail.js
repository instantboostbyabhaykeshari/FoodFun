const formatItems = (items) =>
  (items || [])
    .map((item) => `<li>${item.foodItem} × ${item.quantity} — ₹${(item.price * item.quantity).toFixed(2)}</li>`)
    .join("");

exports.codConfirmationEmail = ({
  customerName,
  orderId,
  items,
  totalAmount,
  deliveryAddress,
}) => {
  const address = deliveryAddress
    ? `${deliveryAddress.street}, ${deliveryAddress.city}, ${deliveryAddress.state} ${deliveryAddress.zipCode}`
    : "Not provided";

  return `<!DOCTYPE html>
  <html>
  <head><meta charset="UTF-8"><title>FoodFun Cash on Delivery Confirmation</title></head>
  <body>
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #e85d04; margin: 0;">FoodFun</h1>
      </div>
      <h2 style="color: #333;">Cash on Delivery Order Confirmed</h2>
      <p>Dear ${customerName || "Customer"},</p>
      <p>Your FoodFun order has been placed. Please keep cash ready at delivery.</p>
      <div style="background: #fff5eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Payment Method:</strong> Cash on Delivery</p>
        <p><strong>Payment Status:</strong> Pending</p>
        <p><strong>Delivery Address:</strong> ${address}</p>
        <ul>${formatItems(items)}</ul>
        <p style="font-weight: bold; color: #e85d04;">Total: ₹${Number(totalAmount).toFixed(2)}</p>
      </div>
      <p style="color: #999; font-size: 13px; text-align: center; margin-top: 32px;">© ${new Date().getFullYear()} FoodFun. All rights reserved.</p>
    </div>
  </body>
  </html>`;
};
