import React, { useState } from "react";
import OtpInput from "react-otp-input";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signUp, sendOtp } from "../Services/Operations/authAPI";
import { BsArrowCounterclockwise } from "react-icons/bs";
import toast from "react-hot-toast";
import "../Styles/Pages/otpVerificationPage.css";

function OtpVerificationPage() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { signUpData, loading } = useSelector((state) => state.auth);

  const handleVerifyAndSignUp = (event) => {
    event.preventDefault();
    if (otp.length < 6) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }
    const { email, mobileNo } = signUpData;
    dispatch(signUp(email, mobileNo, otp, navigate));
  };

  const resendOtp = async () => {
    const toastId = toast.loading("Resending OTP...");
    try {
      await sendOtp(signUpData.email);
      toast.success("OTP resent to your email.");
    } catch {
      toast.error("Failed to resend OTP.");
    }
    toast.dismiss(toastId);
  };

  if (!signUpData?.email) {
    navigate("/login");
    return null;
  }

  return (
    <div className="verify">
      {loading ? (
        <div className="spinnerDiv"><div className="spinner" /></div>
      ) : (
        <div className="verify-content">
          <div className="otpVerificationPageDetails">
            <h2>FoodFun Verification</h2>
            <p className="weHaveSentVerificationCode">
              Enter the 6-digit code sent to <strong>{signUpData.email}</strong>
            </p>
          </div>
          <form className="otpVerificationForm" onSubmit={handleVerifyAndSignUp}>
            <OtpInput
              containerStyle={{ justifyContent: "center", gap: "8px" }}
              value={otp}
              onChange={setOtp}
              numInputs={6}
              inputType="tel"
              renderInput={(props) => (
                <input {...props} placeholder="-" className="verifyOtpInput" />
              )}
            />
            <button className="verifyEmailButton" type="submit">
              Verify & Continue
            </button>
          </form>
          <div className="resendOTP" onClick={resendOtp}>
            <BsArrowCounterclockwise />
            <p>Resend OTP</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default OtpVerificationPage;
