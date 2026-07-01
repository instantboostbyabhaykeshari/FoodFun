import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import "../../Styles/Pages/PaymentResult.css";

function PaymentSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  const isCod = params.get("cod");

  return (
    <div className="payment-result success">
      <div className="result-icon">✓</div>
      <h1>Order Placed!</h1>
      <p>
        {isCod
          ? "Your FoodFun Cash on Delivery order has been confirmed."
          : "Your FoodFun payment was successful."}
      </p>
      {orderId && <p className="order-ref">Order ID: {orderId.slice(-8).toUpperCase()}</p>}
      <div className="result-actions">
        {orderId && (
          <Link to={`/track-order/${orderId}`} className="result-btn primary">
            Track Order
          </Link>
        )}
        <Link to="/order" className="result-btn">My Orders</Link>
        <Link to="/home" className="result-btn outline">Continue Shopping</Link>
      </div>
    </div>
  );
}

export default PaymentSuccess;
