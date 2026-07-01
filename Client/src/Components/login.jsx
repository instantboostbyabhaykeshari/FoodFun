import { Link, useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { setSignUpData } from "../Slices/authSlice.js";
import { sendOtp, demoLogin } from "../Services/Operations/authAPI.js";
import { DEMO_USER, DEMO_ADMIN } from "../constants/demoAccounts.js";
import "../Styles/login.css";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const checkoutRedirect = localStorage.getItem("redirectAfterLogin") === "/checkout";

  const [formData, setFormData] = useState({ email: "", mobileNo: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleInput = (event) => {
    event.target.value = event.target.value.replace(/[^0-9]/, "");
    if (event.target.value.length > 10) {
      event.target.value = event.target.value.slice(0, 10);
    }
  };

  const handleFormData = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleDemoLogin = (account) => {
    dispatch(demoLogin(account.email, account.phone, account.password, navigate));
  };

  const handleDemoFormSubmit = (event) => {
    event.preventDefault();
    if (!formData.email || !formData.mobileNo || !formData.password) {
      toast.error("Enter email, phone, and password.");
      return;
    }
    dispatch(demoLogin(formData.email, formData.mobileNo, formData.password, navigate));
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    if (!formData.email) {
      toast.error("Please enter your email.");
      return;
    }
    if (!formData.mobileNo || formData.mobileNo.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Sending OTP to your email...");
    try {
      await sendOtp(formData.email);
      dispatch(setSignUpData({ email: formData.email, mobileNo: formData.mobileNo }));
      localStorage.setItem("signUpdata", JSON.stringify({ email: formData.email, mobileNo: formData.mobileNo }));
      toast.success("OTP sent! Check your email.");
      navigate("/verification");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send OTP.");
    }
    setLoading(false);
    toast.dismiss(toastId);
  };

  return (
    <div className="loginPageContainer">
      <div className="loginBrandPanel">
        <div className="loginBrandContent">
          <h1 className="brandTitle">FoodFun</h1>
          <p className="brandTagline">
            {checkoutRedirect
              ? "Sign in to complete your order."
              : "Fresh food delivered to your door."}
          </p>
        </div>
      </div>

      <div className="loginContent">
        <div className="loginHeader">
          {checkoutRedirect ? (
            <>
              <span className="loginCheckoutBadge">Checkout</span>
              <h2>Sign in to place your order</h2>
              <p className="loginSubtitle">Your cart is saved. Use demo credentials below to test checkout.</p>
            </>
          ) : (
            <>
              <h2>Sign in</h2>
              <p className="loginSubtitle">Browse without an account — sign in only when you checkout.</p>
            </>
          )}
        </div>

        <section className="demoCredentialsPanel">
          <h3>Demo login for reviewers</h3>
          <div className="demoCredentialBlock">
            <p className="demoCredentialTitle">User account</p>
            <dl className="demoCredentialList">
              <div><dt>Email</dt><dd>{DEMO_USER.email}</dd></div>
              <div><dt>Phone</dt><dd>{DEMO_USER.phone}</dd></div>
              <div><dt>Password</dt><dd>{DEMO_USER.password}</dd></div>
            </dl>
            <button type="button" className="demoLoginBtn" onClick={() => handleDemoLogin(DEMO_USER)}>
              Sign in as Demo User
            </button>
          </div>
          <div className="demoCredentialBlock">
            <p className="demoCredentialTitle">Admin account</p>
            <dl className="demoCredentialList">
              <div><dt>Email</dt><dd>{DEMO_ADMIN.email}</dd></div>
              <div><dt>Phone</dt><dd>{DEMO_ADMIN.phone}</dd></div>
              <div><dt>Password</dt><dd>{DEMO_ADMIN.password}</dd></div>
            </dl>
            <button type="button" className="demoLoginBtn demoLoginBtnAdmin" onClick={() => handleDemoLogin(DEMO_ADMIN)}>
              Sign in as Demo Admin
            </button>
          </div>
        </section>

        <div className="loginDivider"><span>or use demo credentials manually</span></div>

        <form onSubmit={handleDemoFormSubmit} className="loginForm">
          <TextField
            label="Email address"
            value={formData.email}
            name="email"
            type="email"
            onChange={handleFormData}
            className="loginTextField"
            fullWidth
          />
          <TextField
            label="Mobile number"
            value={formData.mobileNo}
            name="mobileNo"
            onInput={handleInput}
            onChange={handleFormData}
            className="loginTextField"
            fullWidth
          />
          <TextField
            label="Password"
            value={formData.password}
            name="password"
            type="password"
            onChange={handleFormData}
            className="loginTextField"
            fullWidth
          />
          <Button variant="contained" type="submit" className="loginButton" fullWidth>
            Sign in with password
          </Button>
        </form>

        <div className="loginDivider"><span>or sign in with OTP</span></div>

        <form onSubmit={handleSendOtp} className="loginForm">
          <TextField
            required
            label="Email for OTP"
            value={formData.email}
            name="email"
            type="email"
            onChange={handleFormData}
            className="loginTextField"
            fullWidth
          />
          <TextField
            required
            label="Mobile for OTP"
            value={formData.mobileNo}
            name="mobileNo"
            onInput={handleInput}
            onChange={handleFormData}
            className="loginTextField"
            fullWidth
          />
          <Button variant="outlined" type="submit" disabled={loading} className="loginOtpButton" fullWidth>
            {loading ? "Sending..." : "Send OTP to Email"}
          </Button>
        </form>

        {!checkoutRedirect && (
          <Link to="/home" className="loginSkipLink" onClick={() => localStorage.removeItem("redirectAfterLogin")}>
            Continue browsing without signing in
          </Link>
        )}
      </div>
    </div>
  );
};

export default Login;
