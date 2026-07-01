import React from "react";
import { Link } from "react-router-dom";
import "../../Styles/Pages/PaymentResult.css";

function PaymentFailed() {
  return (
    <div className="payment-result failed">
      <div className="result-icon">✕</div>
      <h1>Payment Failed</h1>
      <p>Something went wrong with your FoodFun payment. Please try again.</p>
      <div className="result-actions">
        <Link to="/cart" className="result-btn primary">Back to Cart</Link>
        <Link to="/home" className="result-btn outline">Go Home</Link>
      </div>
    </div>
  );
}

export default PaymentFailed;
