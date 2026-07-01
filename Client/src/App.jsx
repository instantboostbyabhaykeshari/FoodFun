import React, { useEffect, useState } from "react";
import Profile from "./Components/profile";
import Splash from "./Components/splash";
import WebApp from "./Components/webApp";
import Login from "./Components/login";
import { Route, Routes, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import OtpVerificationPage from "./Components/otpVerificationPage";
import { useSelector } from "react-redux";
import Cart from "./Components/Pages/Cart";
import AllFoodItems from "./Components/Pages/All-Food-Items";
import Order from "./Components/Pages/Order";
import Bookmark from "./Components/Pages/Bookmark";
import Address from "./Components/Pages/Address";
import ContactUs from "./Components/Pages/ContactUs";
import Settings from "./Components/Pages/Settings";
import HelpFAQ from "./Components/Pages/HelpFAQ";
import ProfileDetails from "./Components/Pages/ProfileDetails";
import Checkout from "./Components/Pages/Checkout";
import OrderTracking from "./Components/Pages/OrderTracking";
import AdminDashboard from "./Components/Pages/AdminDashboard";
import PaymentSuccess from "./Components/Pages/PaymentSuccess";
import PaymentFailed from "./Components/Pages/PaymentFailed";
import FoodDetail from "./Components/Pages/FoodDetail";
import { isAdminUser } from "./config";
import { createNotificationSocket } from "./utils/socket";
import { playUserNotificationSound } from "./utils/notifications";
import "./App.css";

const AdminRoute = ({ token, isAdmin, children }) => {
  if (!token) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/home" replace />;
  return children;
};

const UserOnlyRoute = ({ token, isAdmin, children, redirectTo }) => {
  if (token && isAdmin) return <Navigate to="/admin" replace />;
  if (!token) {
    if (redirectTo) localStorage.setItem("redirectAfterLogin", redirectTo);
    return <Navigate to="/login" replace />;
  }
  return children;
};

const SignedInRoute = ({ token, children, redirectTo }) => {
  if (!token) {
    if (redirectTo) localStorage.setItem("redirectAfterLogin", redirectTo);
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const [splashScreen, setSplashScreen] = useState(true);
  const { signUpData, token } = useSelector((state) => state.auth);
  const isAdmin = isAdminUser(signUpData?.email) || signUpData?.role === "admin";

  useEffect(() => {
    const timer = setTimeout(() => setSplashScreen(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!token || isAdmin) return undefined;

    const socket = createNotificationSocket(token);

    socket.on("user:order-confirmed", ({ order }) => {
      playUserNotificationSound();
      toast.success(`Order confirmed: #${order._id.slice(-8).toUpperCase()}`);
    });

    socket.on("user:order-status-updated", ({ order }) => {
      playUserNotificationSound();
      toast.success(`Order #${order._id.slice(-8).toUpperCase()} is ${order.status}`);
    });

    socket.on("user:payment-status-updated", ({ order }) => {
      playUserNotificationSound();
      toast.success(`Payment status updated: ${order.paymentStatus}`);
    });

    return () => socket.disconnect();
  }, [token, isAdmin]);

  if (splashScreen) return <Splash />;

  return (
    <Routes>
      <Route path="/login" element={
        token
          ? <Navigate to={isAdmin ? "/admin" : (localStorage.getItem("redirectAfterLogin") || "/home")} replace />
          : <Login />
      } />
      <Route path="/verification" element={<OtpVerificationPage />} />

      <Route path="/" element={
        token
          ? <Navigate to={isAdmin ? "/admin" : "/home"} replace />
          : <Navigate to="/home" replace />
      } />

      <Route path="/home" element={token && isAdmin ? <Navigate to="/admin" replace /> : <WebApp />} />
      <Route path="/admin" element={<AdminRoute token={token} isAdmin={isAdmin}><AdminDashboard /></AdminRoute>} />
      <Route path="/order-list" element={<Navigate to="/admin" replace />} />

      <Route path="/profile" element={<Profile />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<UserOnlyRoute token={token} isAdmin={isAdmin} redirectTo="/checkout"><Checkout /></UserOnlyRoute>} />
      <Route path="/order" element={<UserOnlyRoute token={token} isAdmin={isAdmin} redirectTo="/order"><Order /></UserOnlyRoute>} />
      <Route path="/track-order/:orderId" element={<SignedInRoute token={token}><OrderTracking /></SignedInRoute>} />
      <Route path="/all-food-items" element={<AllFoodItems />} />
      <Route path="/food/:id" element={<FoodDetail />} />
      <Route path="/bookmark" element={<Bookmark />} />
      <Route path="/profile-details" element={<ProfileDetails />} />
      <Route path="/address" element={<Address />} />
      <Route path="/contact-us" element={<ContactUs />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/help" element={<HelpFAQ />} />
      <Route path="/payment-success" element={<UserOnlyRoute token={token} isAdmin={isAdmin}><PaymentSuccess /></UserOnlyRoute>} />
      <Route path="/payment-failed" element={<UserOnlyRoute token={token} isAdmin={isAdmin}><PaymentFailed /></UserOnlyRoute>} />
    </Routes>
  );
}

export default App;
