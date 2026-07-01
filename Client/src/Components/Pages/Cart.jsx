import React from "react";

import { useDispatch, useSelector } from "react-redux";

import { FaPlus, FaMinus, FaBagShopping } from "react-icons/fa6";

import { MdDelete } from "react-icons/md";

import { removeFoodItemFromCart, updateFoodItemQuantity } from "../../Slices/cartSlice";

import { IoMdArrowRoundBack } from "react-icons/io";

import PageLayout from "../PageLayout";
import { Link, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import "../../Styles/Pages/Cart.css";



const DELIVERY_CHARGE = 40;

const TAX_RATE = 0.05;



function Cart() {

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const { foodItemAddedToCart } = useSelector((state) => state.cart);

  const { token } = useSelector((state) => state.auth);



  const handleIncreaseQuantity = (foodItemName) => {

    const item = foodItemAddedToCart.find((i) => i.foodItemName === foodItemName);

    dispatch(updateFoodItemQuantity({ foodItemName, quantity: item.quantity + 1 }));

  };



  const handleDecreaseQuantity = (foodItemName) => {

    const item = foodItemAddedToCart.find((i) => i.foodItemName === foodItemName);

    if (item.quantity > 1) {

      dispatch(updateFoodItemQuantity({ foodItemName, quantity: item.quantity - 1 }));

    }

  };



  const handleRemoveItem = (foodItemName) => {

    dispatch(removeFoodItemFromCart(foodItemName));

    toast.success("Item removed from cart");

  };



  const subtotal = Array.isArray(foodItemAddedToCart)

    ? foodItemAddedToCart.reduce((total, item) => total + item.foodItemPrice * item.quantity, 0)

    : 0;

  const tax = subtotal > 0 ? Math.round(subtotal * TAX_RATE) : 0;

  const grandTotal = subtotal + DELIVERY_CHARGE + tax;



  const handleCheckout = () => {

    if (grandTotal <= 0) {

      toast.error("Your cart is empty.");

      return;

    }

    if (!token) {

      localStorage.setItem("redirectAfterLogin", "/checkout");

      toast("Please log in to checkout with FoodFun.", { icon: "🔐" });

      navigate("/login");

      return;

    }

    navigate("/checkout");

  };



  const hasItems = Array.isArray(foodItemAddedToCart) && foodItemAddedToCart.length > 0;



  return (
    <PageLayout className="cartPage">
      <div className="ff-page cartPageContent">

        <div className="ff-page-header">

          <Link to="/all-food-items" className="ff-back-btn" aria-label="Back to menu">

            <IoMdArrowRoundBack size={20} />

          </Link>

          <h1>Your Cart</h1>

        </div>



        {hasItems ? (

          <div className="cartLayout">

            <div className="cartItemsList">

              {foodItemAddedToCart.map((item) => (

                <div key={item.foodItemName} className="cartItem">

                  <div className="cartItemImage">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt={item.foodItemName} />
                    ) : (
                      <FaBagShopping />
                    )}
                  </div>

                  <div className="cartItemDetails">

                    <h3 className="cartItemName">{item.foodItemName}</h3>

                    <p className="cartItemPrice">₹{item.foodItemPrice.toLocaleString("en-IN")} each</p>

                    <div className="cartItemActions">

                      <div className="quantityControl">

                        <button type="button" onClick={() => handleDecreaseQuantity(item.foodItemName)} aria-label="Decrease quantity">

                          <FaMinus />

                        </button>

                        <span>{item.quantity}</span>

                        <button type="button" onClick={() => handleIncreaseQuantity(item.foodItemName)} aria-label="Increase quantity">

                          <FaPlus />

                        </button>

                      </div>

                      <span className="cartItemTotal">₹{(item.foodItemPrice * item.quantity).toLocaleString("en-IN")}</span>

                      <button type="button" className="removeBtn" onClick={() => handleRemoveItem(item.foodItemName)} aria-label="Remove item">

                        <MdDelete size={18} />

                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>



            <div className="orderSummary">

              <h2>Order Summary</h2>

              <div className="summaryRow"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>

              <div className="summaryRow"><span>Delivery Charge</span><span>₹{DELIVERY_CHARGE.toFixed(2)}</span></div>

              <div className="summaryRow"><span>Tax (5%)</span><span>₹{tax.toFixed(2)}</span></div>

              <div className="summaryRow grandTotal"><span>Grand Total</span><span>₹{grandTotal.toFixed(2)}</span></div>

              <button type="button" className="ff-btn ff-btn-block checkoutBtn" onClick={handleCheckout}>
                {token ? "Proceed to Checkout" : "Sign In to Checkout"}
              </button>
              {!token && (
                <p className="cartLoginNote">Your cart is saved. Sign in only when you're ready to place your order.</p>
              )}

            </div>

          </div>

        ) : (

          <div className="ff-empty-state">

            <div className="ff-empty-state-icon">🛒</div>

            <h3>Your cart is empty</h3>

            <p>Add delicious items from the FoodFun menu to get started.</p>

            <Link to="/all-food-items" className="ff-btn">Browse Menu</Link>

          </div>

        )}

      </div>
    </PageLayout>
  );

}



export default Cart;

