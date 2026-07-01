import React, { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { IoMdArrowRoundBack } from "react-icons/io";

import { fetchOrderById } from "../../Services/Operations/OrderAPI";

import Header from "../header";

import Bottom from "../bottom";

import "../../Styles/Pages/OrderTracking.css";



const STEPS = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];

const STEP_LABELS = {

  Pending: "Order Placed",

  Confirmed: "Confirmed",

  Preparing: "Preparing",

  "Out for Delivery": "Out for Delivery",

  Delivered: "Delivered",

};



const stepIndex = (status) => {

  const idx = STEPS.indexOf(status);

  return idx >= 0 ? idx : 0;

};



function OrderTracking() {

  const { orderId } = useParams();

  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");



  const loadOrder = async () => {

    try {

      const data = await fetchOrderById(orderId);

      setOrder(data.order);

      setError("");

    } catch {

      setError("Could not load order tracking. Please try again.");

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    loadOrder();

    const interval = setInterval(loadOrder, 10000);

    return () => clearInterval(interval);

  }, [orderId]);



  const currentStep = order ? stepIndex(order.status) : 0;



  return (

    <div className="tracking-page">

      <Header />

      <div className="ff-page trackingContent">

        <div className="ff-page-header">

          <Link to="/order" className="ff-back-btn" aria-label="Back to orders">

            <IoMdArrowRoundBack size={20} />

          </Link>

          <h1>Track Order</h1>

        </div>



        {loading ? (

          <div className="tracking-loader"><div className="loader-spinner" /></div>

        ) : error ? (

          <p className="tracking-error">{error}</p>

        ) : order ? (

          <>

            <div className="tracking-card">

              <p className="order-id">FoodFun Order #{order._id.slice(-8).toUpperCase()}</p>

              <p className="order-status-badge">{order.status}</p>

              <p className="order-payment">

                {order.paymentMethod} · {order.paymentStatus}

              </p>

            </div>



            <div className="progress-steps">

              {STEPS.map((step, i) => (

                <div key={step} className={`progress-step ${i <= currentStep ? "completed" : ""} ${i === currentStep ? "active" : ""}`}>

                  <div className="step-dot">{i < currentStep ? "✓" : i + 1}</div>

                  <p>{STEP_LABELS[step]}</p>

                </div>

              ))}

            </div>



            <div className="tracking-details">

              <h3>Order Items</h3>

              {order.items.map((item, i) => (

                <div key={i} className="tracking-item">

                  <span>{item.foodItem} × {item.quantity}</span>

                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>

                </div>

              ))}

              <div className="tracking-total">

                <strong>Total: ₹{order.totalAmount.toFixed(2)}</strong>

              </div>

            </div>



            <div className="tracking-details">

              <h3>Delivery Address</h3>

              <p>

                {order.shippingAddress?.street}, {order.shippingAddress?.city},{" "}

                {order.shippingAddress?.state} {order.shippingAddress?.zipCode}

              </p>

              {order.location?.latitude && (

                <p className="location-info">

                  📍 Live location: {order.location.latitude.toFixed(4)}, {order.location.longitude.toFixed(4)}

                </p>

              )}

            </div>

          </>

        ) : null}

      </div>

      <Bottom />

    </div>

  );

}



export default OrderTracking;

