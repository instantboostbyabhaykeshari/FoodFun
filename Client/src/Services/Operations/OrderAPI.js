import toast from "react-hot-toast";
import apiConnector from "../apiConnector";
import { order, admin, food, category } from "../apis";

export const fetchAllOrder = (email) => {
  return async () => {
    try {
      const response = await apiConnector("POST", order.ALL_ORDER, { email });
      return response;
    } catch (err) {
      toast.error("Failed to fetch orders.");
      throw err;
    }
  };
};

export const fetchOrderById = async (orderId) => {
  const response = await apiConnector("GET", order.BY_ID(orderId));
  return response.data;
};

export const fetchAllOrdersAdmin = async () => {
  const response = await apiConnector("GET", order.GET_ALL);
  return response.data;
};

export const fetchDashboardStats = async () => {
  const response = await apiConnector("GET", admin.STATS);
  return response.data;
};

export const updateOrderStatus = async (orderId, status, paymentStatus) => {
  const response = await apiConnector("PUT", admin.UPDATE_STATUS, {
    orderId,
    status,
    paymentStatus,
  });
  return response.data;
};

export const updatePaymentStatus = async (orderId, paymentStatus) => {
  const response = await apiConnector("PUT", admin.UPDATE_PAYMENT, {
    orderId,
    paymentStatus,
  });
  return response.data;
};

export const browseFoodItems = async (search = "", categoryId = "") => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (categoryId) params.append("categoryId", categoryId);
  const url = `${food.BROWSE}?${params.toString()}`;
  const response = await apiConnector("GET", url);
  return response.data;
};

export const fetchCategories = async () => {
  const response = await apiConnector("GET", category.ALL);
  return response.data;
};

export const fetchCategoryFoods = async (categoryName) => {
  const response = await apiConnector("POST", category.DETAILS, { categoryName });
  return response.data;
};

export const fetchAdminCategories = async () => {
  const response = await apiConnector("GET", admin.CATEGORIES);
  return response.data;
};

export const createCategory = async (name, description) => {
  const response = await apiConnector("POST", category.CREATE, { name, description });
  return response.data;
};

export const deleteCategory = async (categoryId) => {
  const response = await apiConnector("DELETE", category.DELETE, { categoryId });
  return response.data;
};

export const deleteFoodItem = async (foodItemId) => {
  const response = await apiConnector("DELETE", food.DELETE, { foodItemId });
  return response.data;
};

export const fetchFoodItemDetails = async (foodItemId) => {
  const response = await apiConnector("GET", `${food.DETAILS}?foodItemId=${foodItemId}`);
  return response.data;
};

export const fetchAdminUsers = async () => {
  const response = await apiConnector("GET", admin.USERS);
  return response.data;
};
