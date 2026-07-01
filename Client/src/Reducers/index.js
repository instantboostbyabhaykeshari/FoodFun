import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer from "../Slices/authSlice.js";
import cartSlice from "../Slices/cartSlice.js";

const rootReducer = combineReducers({
  auth: authReducer,
  cart: cartSlice,
});

const store = configureStore({
  reducer: rootReducer,
});

export default store;
