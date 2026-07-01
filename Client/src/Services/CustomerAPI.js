import { toast } from "react-hot-toast";
import apiConnector from "./apiConnector.js";
import { payment } from "./apis.js";
import { setSuccessfulPaymentToken, cartEmpty } from "../Slices/cartSlice.js";
import { setSignUpData } from "../Slices/authSlice.js";

function loadScript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const saveUserProfile = (dispatch, user) => {
  if (!user) return;

  const userData = {
    email: user.email,
    mobileNo: user.phoneNumber,
    name: user.name,
    role: user.role,
    checkoutDetails: user.checkoutDetails,
  };

  dispatch(setSignUpData(userData));
  localStorage.setItem("signUpdata", JSON.stringify(userData));
};

export async function BuyFoodOrder(token, foodItems, user, navigate, dispatch, checkoutData) {
  const toastId = toast.loading("Processing payment...");
  try {
    const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!res) {
      toast.error("Razorpay SDK failed to load.");
      return;
    }

    const subtotal = foodItems.reduce(
      (total, item) => total + item.foodItemPrice * item.quantity,
      0
    );
    const deliveryCharge = checkoutData?.deliveryCharge ?? 40;
    const tax = checkoutData?.tax ?? Math.round(subtotal * 0.05);
    const totalAmount = subtotal + deliveryCharge + tax;

    const orderResponse = await apiConnector(
      "POST",
      payment.CAPTURE,
      { foodItems, totalAmount, subtotal, deliveryCharge, tax },
      { Authorization: `Bearer ${token}` }
    );

    if (!orderResponse.data.success) {
      throw new Error(orderResponse.data.message);
    }

    const razorpayKey = orderResponse.data.key || import.meta.env.VITE_RAZORPAY_KEY_ID;

    const options = {
      key: razorpayKey,
      currency: orderResponse.data.data.currency,
      amount: orderResponse.data.data.amount,
      order_id: orderResponse.data.data.id,
      name: "FoodFun",
      description: "Thank you for ordering with FoodFun!",
      prefill: {
        name: checkoutData?.customerName || user?.name || "FoodFun Customer",
        email: user.email,
        contact: checkoutData?.phone || user?.mobileNo,
      },
      handler: async function (response) {
        await verifyOrderPayment(
          {
            ...response,
            foodItems,
            totalAmount,
            customerName: checkoutData?.customerName,
            phone: checkoutData?.phone,
            shippingAddress: checkoutData?.shippingAddress,
            location: checkoutData?.location,
          },
          token,
          navigate,
          dispatch
        );
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
    paymentObject.on("payment.failed", () => {
      toast.error("Payment failed. Please try again.");
      navigate("/payment-failed");
    });
  } catch (error) {
    toast.error(error?.response?.data?.message || "Could not process payment.");
  }
  toast.dismiss(toastId);
}

async function verifyOrderPayment(bodyData, token, navigate, dispatch) {
  const toastId = toast.loading("Verifying payment...");
  try {
    const response = await apiConnector(
      "POST",
      payment.VERIFY,
      { bodyData },
      { Authorization: `Bearer ${token}` }
    );

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    dispatch(setSuccessfulPaymentToken(response.data.successfulPaymentToken));
    saveUserProfile(dispatch, response.data.user);
    dispatch(cartEmpty([]));
    toast.success("Payment successful! Order placed.");
    navigate(`/payment-success?orderId=${response.data.orderId}`);
  } catch (error) {
    toast.error("Payment verification failed.");
    navigate("/payment-failed");
  }
  toast.dismiss(toastId);
}

export const cashOnDelivry = async (token, foodItems, checkoutData, navigate, dispatch) => {
  const toastId = toast.loading("Placing order...");
  try {
    const subtotal = foodItems.reduce(
      (total, item) => total + item.foodItemPrice * item.quantity,
      0
    );
    const deliveryCharge = checkoutData?.deliveryCharge ?? 40;
    const tax = checkoutData?.tax ?? Math.round(subtotal * 0.05);
    const totalAmount = subtotal + deliveryCharge + tax;

    const response = await apiConnector(
      "POST",
      payment.COD,
      {
        foodItems,
        totalAmount,
        customerName: checkoutData?.customerName,
        phone: checkoutData?.phone,
        shippingAddress: checkoutData?.shippingAddress,
        location: checkoutData?.location,
        deliveryCharge,
        tax,
      },
      { Authorization: `Bearer ${token}` }
    );

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    dispatch(cartEmpty([]));
    saveUserProfile(dispatch, response.data.user);
    toast.success("Order placed! Pay on delivery.");
    navigate(`/payment-success?orderId=${response.data.orderId}&cod=true`);
  } catch (err) {
    toast.error(err?.response?.data?.message || "Failed to place order.");
  }
  toast.dismiss(toastId);
};
