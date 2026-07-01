const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  updateOrderStatus,
  updatePaymentStatus,
  getAllCategoriesAdmin,
  deleteCategory,
  browseFoodItems,
} = require("../Controllers/admin.js");
const {
  createFoodItem,
  editFoodItem,
  deleteFoodItem,
} = require("../Controllers/FoodItem");
const { createCategory } = require("../Controllers/Category");
const { auth, isAdmin } = require("../Middlewares/authorization.js");

router.get("/dashboard/stats", auth, isAdmin, getDashboardStats);
router.get("/users", auth, isAdmin, getAllUsers);
router.put("/orders/status", auth, isAdmin, updateOrderStatus);
router.put("/orders/payment", auth, isAdmin, updatePaymentStatus);
router.get("/categories", auth, isAdmin, getAllCategoriesAdmin);
router.post("/categories", auth, isAdmin, createCategory);
router.delete("/categories", auth, isAdmin, deleteCategory);
router.post("/food-items/create", auth, isAdmin, createFoodItem);
router.put("/food-items/edit", auth, isAdmin, editFoodItem);
router.delete("/food-items/delete", auth, isAdmin, deleteFoodItem);
router.get("/food-items/browse", browseFoodItems);

module.exports = router;
