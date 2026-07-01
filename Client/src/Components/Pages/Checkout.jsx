import React, { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";
import { setSignUpData } from "../../Slices/authSlice.js";

import { IoMdArrowRoundBack } from "react-icons/io";

import toast from "react-hot-toast";

import { BuyFoodOrder, cashOnDelivry } from "../../Services/CustomerAPI.js";
import apiConnector from "../../Services/apiConnector.js";
import { auth } from "../../Services/apis.js";

import PageLayout from "../PageLayout";

import "../../Styles/Pages/Checkout.css";



const DELIVERY_CHARGE = 40;

const TAX_RATE = 0.05;

const buildCheckoutForm = (user) => {
  const savedDetails = user?.checkoutDetails || {};
  const savedAddress = savedDetails.shippingAddress || {};

  return {
    customerName: savedDetails.customerName || user?.name || "",
    email: user?.email || "",
    phone: savedDetails.phone || user?.mobileNo || "",
    street: savedAddress.street || "",
    city: savedAddress.city || "",
    state: savedAddress.state || "",
    zipCode: savedAddress.zipCode || "",
    country: savedAddress.country || "India",
  };
};

const hasSavedAddress = (form) => Boolean(form.street && form.city);



function Checkout() {

  const navigate = useNavigate();

  const dispatch = useDispatch();

  const { foodItemAddedToCart } = useSelector((state) => state.cart);

  const { token, signUpData } = useSelector((state) => state.auth);



  const [form, setForm] = useState(() => buildCheckoutForm(signUpData));

  const [editingDetails, setEditingDetails] = useState(
    () => !hasSavedAddress(buildCheckoutForm(signUpData))
  );

  const [paymentMethod, setPaymentMethod] = useState("razorpay");

  const [location, setLocation] = useState(null);

  const [loading, setLoading] = useState(false);



  useEffect(() => {

    if (!token) {

      localStorage.setItem("redirectAfterLogin", "/checkout");

      toast.error("Please log in to checkout with FoodFun.");

      navigate("/login");

      return;

    }

    if (!foodItemAddedToCart?.length) {

      navigate("/cart");

    }

  }, [token, foodItemAddedToCart, navigate]);

  useEffect(() => {

    if (!token) return;

    let isActive = true;

    apiConnector("GET", auth.ME)
      .then((response) => {
        const user = response.data.user;
        const userData = {
          email: user.email,
          mobileNo: user.phoneNumber,
          name: user.name,
          role: user.role,
          checkoutDetails: user.checkoutDetails,
        };
        const nextForm = buildCheckoutForm(userData);

        dispatch(setSignUpData(userData));
        localStorage.setItem("signUpdata", JSON.stringify(userData));

        if (isActive) {
          setForm(nextForm);
          setEditingDetails(!hasSavedAddress(nextForm));
        }
      })
      .catch(() => {
        const fallbackForm = buildCheckoutForm(signUpData);
        setForm(fallbackForm);
        setEditingDetails(!hasSavedAddress(fallbackForm));
      });

    return () => {
      isActive = false;
    };

  }, [token, dispatch]);



  useEffect(() => {

    if (navigator.geolocation) {

      navigator.geolocation.getCurrentPosition(

        (pos) => {

          setLocation({

            latitude: pos.coords.latitude,

            longitude: pos.coords.longitude,

          });

        },

        () => toast("Location access denied. Delivery will use your address.", { icon: "📍" })

      );

    }

  }, []);



  const subtotal = foodItemAddedToCart.reduce(

    (t, item) => t + item.foodItemPrice * item.quantity,

    0

  );

  const tax = Math.round(subtotal * TAX_RATE);

  const grandTotal = subtotal + DELIVERY_CHARGE + tax;



  const handleChange = (e) => {

    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  };



  const validateForm = () => {

    if (!form.customerName || !form.email || !form.phone || !form.street || !form.city) {

      toast.error("Please fill in all required fields.");

      return false;

    }

    return true;

  };



  const checkoutData = {

    customerName: form.customerName,

    phone: form.phone,

    deliveryCharge: DELIVERY_CHARGE,

    tax,

    shippingAddress: {

      street: form.street,

      city: form.city,

      state: form.state,

      zipCode: form.zipCode,

      country: form.country,

    },

    location,

  };



  const handlePlaceOrder = async () => {

    if (!validateForm()) return;

    setLoading(true);

    try {

      if (paymentMethod === "razorpay") {

        await BuyFoodOrder(

          token,

          foodItemAddedToCart,

          { ...signUpData, name: form.customerName },

          navigate,

          dispatch,

          checkoutData

        );

      } else {

        await cashOnDelivry(

          token,

          foodItemAddedToCart,

          checkoutData,

          navigate,

          dispatch

        );

      }

    } finally {

      setLoading(false);

    }

  };



  return (
    <PageLayout className="checkout-page">
      <div className="ff-page checkoutContent">

        <div className="ff-page-header">

          <Link to="/cart" className="ff-back-btn" aria-label="Back to cart">

            <IoMdArrowRoundBack size={20} />

          </Link>

          <h1>Checkout</h1>

        </div>



        <div className="checkoutGrid">

          <div className="checkoutMain">

            <section className="checkout-section">

              <h3>Delivery Details</h3>

              {hasSavedAddress(form) && !editingDetails ? (

                <div className="saved-checkout-details">

                  <p className="saved-label">Deliver to saved address</p>

                  <strong>{form.customerName}</strong>

                  <span>{form.phone} - {form.email}</span>

                  <span>{form.street}, {form.city}{form.state ? `, ${form.state}` : ""} {form.zipCode}</span>

                  <button type="button" className="ff-btn ff-btn-outline" onClick={() => setEditingDetails(true)}>

                    Edit details

                  </button>

                </div>

              ) : (

              <div className="checkout-form">

                <div className="ff-form-group">

                  <label className="ff-label" htmlFor="customerName">Full Name *</label>

                  <input id="customerName" className="ff-input" name="customerName" placeholder="Enter your full name" value={form.customerName} onChange={handleChange} required />

                </div>

                <div className="ff-form-group">

                  <label className="ff-label" htmlFor="email">Email *</label>

                  <input id="email" className="ff-input" name="email" placeholder="Email address" value={form.email} onChange={handleChange} readOnly />

                </div>

                <div className="ff-form-group">

                  <label className="ff-label" htmlFor="phone">Phone *</label>

                  <input id="phone" className="ff-input" name="phone" placeholder="10-digit mobile number" value={form.phone} onChange={handleChange} required />

                </div>

                <div className="ff-form-group">

                  <label className="ff-label" htmlFor="street">Street Address *</label>

                  <input id="street" className="ff-input" name="street" placeholder="House no., street, area" value={form.street} onChange={handleChange} required />

                </div>

                <div className="checkout-row">

                  <div className="ff-form-group">

                    <label className="ff-label" htmlFor="city">City *</label>

                    <input id="city" className="ff-input" name="city" placeholder="City" value={form.city} onChange={handleChange} required />

                  </div>

                  <div className="ff-form-group">

                    <label className="ff-label" htmlFor="state">State</label>

                    <input id="state" className="ff-input" name="state" placeholder="State" value={form.state} onChange={handleChange} />

                  </div>

                </div>

                <div className="checkout-row">

                  <div className="ff-form-group">

                    <label className="ff-label" htmlFor="zipCode">ZIP Code</label>

                    <input id="zipCode" className="ff-input" name="zipCode" placeholder="PIN code" value={form.zipCode} onChange={handleChange} />

                  </div>

                  <div className="ff-form-group">

                    <label className="ff-label" htmlFor="country">Country</label>

                    <input id="country" className="ff-input" name="country" placeholder="Country" value={form.country} onChange={handleChange} />

                  </div>

                </div>

                {location && (

                  <p className="location-note">📍 Location captured for delivery tracking</p>

                )}

              </div>

              )}

            </section>



            <section className="checkout-section">

              <h3>Payment Method</h3>

              <div className="payment-options">

                <label className={`payment-option ${paymentMethod === "razorpay" ? "active" : ""}`}>

                  <input type="radio" name="payment" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} />

                  <div className="payment-option-content">

                    <strong>Razorpay</strong>

                    <span>Pay securely online</span>

                  </div>

                </label>

                <label className={`payment-option ${paymentMethod === "cod" ? "active" : ""}`}>

                  <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />

                  <div className="payment-option-content">

                    <strong>Cash on Delivery</strong>

                    <span>Pay when your order arrives</span>

                  </div>

                </label>

              </div>

            </section>

          </div>



          <aside className="checkoutSidebar">

            <section className="checkout-section">

              <h3>Order Summary</h3>

              <div className="checkout-items">

                {foodItemAddedToCart.map((item) => (

                  <div key={item.foodItemName} className="checkout-item">

                    <span>{item.foodItemName} × {item.quantity}</span>

                    <span>₹{(item.foodItemPrice * item.quantity).toFixed(2)}</span>

                  </div>

                ))}

              </div>

              <div className="checkout-totals">

                <div><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>

                <div><span>Delivery</span><span>₹{DELIVERY_CHARGE.toFixed(2)}</span></div>

                <div><span>Tax (5%)</span><span>₹{tax.toFixed(2)}</span></div>

                <div className="grand-total"><span>Total</span><span>₹{grandTotal.toFixed(2)}</span></div>

              </div>

              <button type="button" className="ff-btn ff-btn-block checkout-btn" onClick={handlePlaceOrder} disabled={loading}>

                {loading ? "Processing..." : `Place Order — ₹${grandTotal.toFixed(2)}`}

              </button>

            </section>

          </aside>

        </div>

      </div>
    </PageLayout>
  );

}



export default Checkout;

