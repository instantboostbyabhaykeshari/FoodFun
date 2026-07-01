import toast from "react-hot-toast";
import apiConnector from "../apiConnector";
import { auth } from "../apis";
import { setLoading, setSignUpData, setToken } from "../../Slices/authSlice";

export function signUp(email, phoneNumber, otp, navigate, redirectTo) {
  return async (dispatch) => {
    const toastId = toast.loading("Verifying OTP...");
    dispatch(setLoading(true));
    try {
      const response = await apiConnector("POST", auth.SIGNUP_API, {
        email,
        phoneNumber,
        otp,
      });

      dispatch(setToken(response.data.token));
      localStorage.setItem("token", JSON.stringify(response.data.token));

      if (response.data.user) {
        const userData = {
          email: response.data.user.email,
          mobileNo: response.data.user.phoneNumber,
          name: response.data.user.name,
          role: response.data.user.role,
          checkoutDetails: response.data.user.checkoutDetails,
        };
        dispatch(setSignUpData(userData));
        localStorage.setItem("signUpdata", JSON.stringify(userData));
      }

      toast.success("Welcome to FoodFun!");

      const savedRedirect = redirectTo || localStorage.getItem("redirectAfterLogin");
      localStorage.removeItem("redirectAfterLogin");

      if (response.data.user?.role === "admin") {
        navigate("/admin");
      } else if (savedRedirect) {
        navigate(savedRedirect);
      } else {
        navigate("/home");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Verification failed.");
    }
    dispatch(setLoading(false));
    toast.dismiss(toastId);
  };
}

export const logout = (navigate) => {
  return async (dispatch) => {
    try {
      await apiConnector("POST", auth.LOGOUT, {});
    } catch {
      /* ignore */
    }
    dispatch(setToken(null));
    dispatch(setSignUpData(null));
    localStorage.removeItem("token");
    localStorage.removeItem("signUpdata");
    toast.success("Logged out from FoodFun");
    navigate("/home");
  };
};

export const sendOtp = async (email) => {
  return apiConnector("POST", auth.SEND_OTP, { email });
};

export function demoLogin(email, phoneNumber, password, navigate) {
  return async (dispatch) => {
    const toastId = toast.loading("Signing in...");
    dispatch(setLoading(true));
    try {
      const response = await apiConnector("POST", auth.DEMO_LOGIN, {
        email,
        phoneNumber,
        password,
      });

      dispatch(setToken(response.data.token));
      localStorage.setItem("token", JSON.stringify(response.data.token));

      if (response.data.user) {
        const userData = {
          email: response.data.user.email,
          mobileNo: response.data.user.phoneNumber,
          name: response.data.user.name,
          role: response.data.user.role,
          checkoutDetails: response.data.user.checkoutDetails,
        };
        dispatch(setSignUpData(userData));
        localStorage.setItem("signUpdata", JSON.stringify(userData));
      }

      toast.success("Signed in successfully!");

      const savedRedirect = localStorage.getItem("redirectAfterLogin");
      localStorage.removeItem("redirectAfterLogin");

      if (response.data.user?.role === "admin") {
        navigate("/admin");
      } else if (savedRedirect) {
        navigate(savedRedirect);
      } else {
        navigate("/home");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Demo login failed.");
    }
    dispatch(setLoading(false));
    toast.dismiss(toastId);
  };
}
