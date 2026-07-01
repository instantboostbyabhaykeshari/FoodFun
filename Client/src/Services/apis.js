import { API_V1, API_BASE } from "../config";

export const auth = {
  SEND_OTP: `${API_V1}/sendOtp`,
  SIGNUP_API: `${API_V1}/signUp`,
  DEMO_LOGIN: `${API_V1}/demoLogin`,
  LOGOUT: `${API_V1}/logout`,
  ME: `${API_V1}/me`,
};

export const order = {
  ALL_ORDER: `${API_V1}/order/allOrder`,
  GET_ALL: `${API_V1}/order/getAllOrders`,
  BY_ID: (id) => `${API_V1}/order/${id}`,
  ADMIN_EVENTS: `${API_V1}/order/admin-events`,
};

export const payment = {
  CAPTURE: `${API_V1}/payment/capturePayment`,
  VERIFY: `${API_V1}/payment/verifyPayment`,
  SUCCESS_EMAIL: `${API_V1}/payment/sendPaymentSuccessEmail`,
  COD: `${API_V1}/cashOnDelivery`,
};

export const category = {
  ALL: `${API_BASE}/api/category/showAllCategories`,
  DETAILS: `${API_BASE}/api/category/details`,
  CREATE: `${API_V1}/admin/categories`,
  DELETE: `${API_V1}/admin/categories`,
};

export const food = {
  BROWSE: `${API_V1}/admin/food-items/browse`,
  DETAILS: `${API_BASE}/api/food-items/details`,
  CREATE: `${API_V1}/admin/food-items/create`,
  EDIT: `${API_V1}/admin/food-items/edit`,
  DELETE: `${API_V1}/admin/food-items/delete`,
};

export const admin = {
  STATS: `${API_V1}/admin/dashboard/stats`,
  USERS: `${API_V1}/admin/users`,
  UPDATE_STATUS: `${API_V1}/admin/orders/status`,
  UPDATE_PAYMENT: `${API_V1}/admin/orders/payment`,
  CATEGORIES: `${API_V1}/admin/categories`,
};

export const contact = {
  CONTACT_US: `${API_V1}/contact-us`,
};

export const geocode = {
  REVERSE: `${API_BASE}/api/reverse-geocode`,
};
