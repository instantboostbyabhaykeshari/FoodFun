import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import { useSelector } from "react-redux";

import toast from "react-hot-toast";

import {

  fetchAllOrdersAdmin,

  fetchDashboardStats,

  updateOrderStatus,

  updatePaymentStatus,

  fetchAdminCategories,

  createCategory,

  deleteCategory,

  fetchAdminUsers,

} from "../../Services/Operations/OrderAPI";

import apiConnector from "../../Services/apiConnector";

import { food } from "../../Services/apis";

import { createNotificationSocket } from "../../utils/socket";

import { playAdminNotificationSound } from "../../utils/notifications";

import Header from "../header";

import Bottom from "../bottom";

import "../../Styles/Pages/AdminDashboard.css";



const ORDER_STATUSES = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded", "Unpaid"];

const summarizeItems = (items = []) =>
  items
    .slice(0, 3)
    .map((item) => `${item.foodItem} x ${item.quantity}`)
    .join(", ");



const statusBadgeClass = (status) => {

  const map = {

    Pending: "ff-badge-warning",

    Confirmed: "ff-badge-info",

    Preparing: "ff-badge-info",

    "Out for Delivery": "ff-badge",

    Delivered: "ff-badge-success",

    Cancelled: "ff-badge-danger",

    Paid: "ff-badge-success",

    Failed: "ff-badge-danger",

    Unpaid: "ff-badge-warning",

    Refunded: "ff-badge-info",

  };

  return map[status] || "ff-badge";

};



function AdminDashboard() {

  const { token } = useSelector((state) => state.auth);

  const [tab, setTab] = useState("overview");

  const [stats, setStats] = useState(null);

  const [orders, setOrders] = useState([]);

  const [newOrderCount, setNewOrderCount] = useState(0);

  const [users, setUsers] = useState([]);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [newCategory, setNewCategory] = useState({ name: "", description: "" });

  const [newFood, setNewFood] = useState({

    foodItemName: "",

    foodItemDescription: "",

    price: "",

    category: "",

    cookTime: "30",

    status: "Published",

  });



  const loadData = async () => {

    setLoading(true);

    try {

      const [statsData, ordersData, usersData, catData] = await Promise.all([

        fetchDashboardStats(),

        fetchAllOrdersAdmin(),

        fetchAdminUsers(),

        fetchAdminCategories(),

      ]);

      setStats(statsData.stats);

      setOrders(ordersData.allOrder || []);

      setUsers(usersData.users || []);

      setCategories(catData.categories || []);

    } catch {

      toast.error("Failed to load FoodFun admin dashboard.");

    }

    setLoading(false);

  };



  useEffect(() => {

    loadData();

  }, []);

  useEffect(() => {
    if (!token) return undefined;

    const socket = createNotificationSocket(token);

    socket.on("admin:new-order", ({ order }) => {
      setOrders((currentOrders) => {
        const withoutDuplicate = currentOrders.filter((currentOrder) => currentOrder._id !== order._id);
        return [order, ...withoutDuplicate];
      });

      setStats((currentStats) => {
        if (!currentStats) return currentStats;

        const shouldCountRevenue = order.paymentStatus === "Paid" || order.paymentStatus === "Pending";

        return {
          ...currentStats,
          totalOrders: currentStats.totalOrders + 1,
          pendingOrders: currentStats.pendingOrders + 1,
          totalRevenue: currentStats.totalRevenue + (shouldCountRevenue ? order.totalAmount : 0),
        };
      });

      setNewOrderCount((count) => count + 1);
      playAdminNotificationSound();

      toast.custom(
        (toastItem) => (
          <div className={`admin-live-toast ${toastItem.visible ? "show" : ""}`}>
            <strong>New order received</strong>
            <span>{order.customerName || order.email}</span>
            <small>{summarizeItems(order.items)} | Rs {order.totalAmount} | {order.status}</small>
          </div>
        ),
        { duration: 6000 }
      );
    });

    socket.on("connect_error", () => {
      toast.error("Admin live notifications are not connected.");
    });

    return () => socket.disconnect();
  }, [token]);



  const handleStatusUpdate = async (orderId, status) => {

    try {

      await updateOrderStatus(orderId, status);

      toast.success("Order status updated.");

      loadData();

    } catch {

      toast.error("Failed to update status.");

    }

  };



  const handlePaymentUpdate = async (orderId, paymentStatus) => {

    try {

      await updatePaymentStatus(orderId, paymentStatus);

      toast.success("Payment status updated.");

      loadData();

    } catch {

      toast.error("Failed to update payment.");

    }

  };



  const handleAddCategory = async () => {

    if (!newCategory.name) return toast.error("Category name required.");

    try {

      await createCategory(newCategory.name, newCategory.description);

      toast.success("Category added.");

      setNewCategory({ name: "", description: "" });

      loadData();

    } catch {

      toast.error("Failed to add category.");

    }

  };



  const handleAddFood = async (e) => {

    e.preventDefault();

    const formData = new FormData();

    Object.entries(newFood).forEach(([k, v]) => formData.append(k, v));

    try {

      await apiConnector("POST", food.CREATE, formData);

      toast.success("Food item added.");

      setNewFood({ foodItemName: "", foodItemDescription: "", price: "", category: "", cookTime: "30", status: "Published" });

      loadData();

    } catch {

      toast.error("Failed to add food item.");

    }

  };



  if (loading && !stats) {

    return (

      <div className="admin-dashboard">

        <Header />

        <div className="admin-loading"><div className="loader-spinner" /></div>

      </div>

    );

  }



  return (

    <div className="admin-dashboard">

      <Header />

      <div className="ff-page adminContent">

        <div className="admin-header">

          <h1>FoodFun Admin</h1>

          <p>Manage orders, menu, and users</p>

        </div>

        <div className="admin-live-status">
          <span className="live-dot" />
          <span>Live order alerts are active</span>
          {newOrderCount > 0 && (
            <button type="button" onClick={() => { setTab("orders"); setNewOrderCount(0); }}>
              {newOrderCount} new order{newOrderCount > 1 ? "s" : ""}
            </button>
          )}
        </div>



        <div className="admin-tabs">

          {["overview", "orders", "food", "categories", "users"].map((t) => (

            <button key={t} type="button" className={tab === t ? "active" : ""} onClick={() => { setTab(t); if (t === "orders") setNewOrderCount(0); }}>

              {t.charAt(0).toUpperCase() + t.slice(1)}

              {t === "orders" && newOrderCount > 0 && <span className="admin-tab-badge">{newOrderCount}</span>}

            </button>

          ))}

        </div>



        {tab === "overview" && stats && (

          <div className="stats-grid">

            <div className="stat-card"><span className="stat-icon">📦</span><h3>{stats.totalOrders}</h3><p>Total Orders</p></div>

            <div className="stat-card"><span className="stat-icon">💰</span><h3>₹{stats.totalRevenue?.toLocaleString("en-IN")}</h3><p>Total Revenue</p></div>

            <div className="stat-card"><span className="stat-icon">⏳</span><h3>{stats.pendingOrders}</h3><p>Pending Orders</p></div>

            <div className="stat-card"><span className="stat-icon">✅</span><h3>{stats.deliveredOrders}</h3><p>Delivered</p></div>

            <div className="stat-card"><span className="stat-icon">❌</span><h3>{stats.cancelledOrders}</h3><p>Cancelled</p></div>

            <div className="stat-card"><span className="stat-icon">👥</span><h3>{stats.totalUsers}</h3><p>Total Users</p></div>

          </div>

        )}



        {tab === "orders" && (

          <div className="admin-orders-section">

            {orders.length === 0 ? (

              <div className="ff-empty-state"><p>No orders yet.</p></div>

            ) : (

              <>

                <div className="admin-table-desktop">

                  <table className="admin-table">

                    <thead>

                      <tr>

                        <th>Order</th>

                        <th>Customer</th>

                        <th>Items</th>

                        <th>Amount</th>

                        <th>Payment</th>

                        <th>Status</th>

                        <th>Actions</th>

                      </tr>

                    </thead>

                    <tbody>

                      {orders.map((order) => (

                        <tr key={order._id}>

                          <td><strong>#{order._id.slice(-8).toUpperCase()}</strong></td>

                          <td>

                            <div className="customer-cell">

                              <span>{order.customerName || order.user?.userName}</span>

                              <small>{order.email || order.user?.userEmail}</small>

                            </div>

                          </td>

                          <td>

                            <ul className="items-cell">

                              {order.items?.slice(0, 2).map((item, i) => (

                                <li key={i}>{item.foodItem} × {item.quantity}</li>

                              ))}

                              {order.items?.length > 2 && <li>+{order.items.length - 2} more</li>}

                            </ul>

                          </td>

                          <td><strong>₹{order.totalAmount}</strong></td>

                          <td>

                            <span className="payment-method">{order.paymentMethod || "—"}</span>

                            <span className={`ff-badge ${statusBadgeClass(order.paymentStatus)}`}>{order.paymentStatus}</span>

                          </td>

                          <td><span className={`ff-badge ${statusBadgeClass(order.status)}`}>{order.status}</span></td>

                          <td>

                            <div className="table-actions">

                              <select defaultValue={order.status} onChange={(e) => handleStatusUpdate(order._id, e.target.value)} aria-label="Update order status">

                                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}

                              </select>

                              <select defaultValue={order.paymentStatus} onChange={(e) => handlePaymentUpdate(order._id, e.target.value)} aria-label="Update payment status">

                                {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}

                              </select>

                              <Link to={`/track-order/${order._id}`} className="track-link">Track</Link>

                            </div>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>



                <div className="admin-table-mobile">

                  {orders.map((order) => (

                    <div key={order._id} className="admin-order-card">

                      <div className="order-card-top">

                        <div>

                          <strong>#{order._id.slice(-8).toUpperCase()}</strong>

                          <p>{order.customerName || order.user?.userName}</p>

                          <p>{order.email || order.user?.userEmail}</p>

                        </div>

                        <div className="order-amount">₹{order.totalAmount}</div>

                      </div>

                      <ul className="order-items-list">

                        {order.items?.map((item, i) => (

                          <li key={i}>{item.foodItem} × {item.quantity}</li>

                        ))}

                      </ul>

                      <div className="order-badges">

                        <span className={`ff-badge ${statusBadgeClass(order.status)}`}>{order.status}</span>

                        <span className={`ff-badge ${statusBadgeClass(order.paymentStatus)}`}>{order.paymentStatus}</span>

                        <span className="payment-method-badge">{order.paymentMethod}</span>

                      </div>

                      <p className="order-address">

                        📍 {order.shippingAddress?.street}, {order.shippingAddress?.city}

                      </p>

                      <div className="order-actions">

                        <select defaultValue={order.status} onChange={(e) => handleStatusUpdate(order._id, e.target.value)}>

                          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}

                        </select>

                        <select defaultValue={order.paymentStatus} onChange={(e) => handlePaymentUpdate(order._id, e.target.value)}>

                          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}

                        </select>

                        <Link to={`/track-order/${order._id}`} className="track-link">Track</Link>

                      </div>

                    </div>

                  ))}

                </div>

              </>

            )}

          </div>

        )}



        {tab === "food" && (

          <div className="admin-form-section">

            <h3>Add Food Item</h3>

            <form onSubmit={handleAddFood} className="admin-form">

              <div className="ff-form-group">

                <label className="ff-label">Name</label>

                <input className="ff-input" placeholder="Food item name" value={newFood.foodItemName} onChange={(e) => setNewFood({ ...newFood, foodItemName: e.target.value })} required />

              </div>

              <div className="ff-form-group">

                <label className="ff-label">Description</label>

                <input className="ff-input" placeholder="Short description" value={newFood.foodItemDescription} onChange={(e) => setNewFood({ ...newFood, foodItemDescription: e.target.value })} />

              </div>

              <div className="admin-form-row">

                <div className="ff-form-group">

                  <label className="ff-label">Price (₹)</label>

                  <input className="ff-input" placeholder="Price" type="number" value={newFood.price} onChange={(e) => setNewFood({ ...newFood, price: e.target.value })} required />

                </div>

                <div className="ff-form-group">

                  <label className="ff-label">Category</label>

                  <select className="ff-input" value={newFood.category} onChange={(e) => setNewFood({ ...newFood, category: e.target.value })} required>

                    <option value="">Select Category</option>

                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}

                  </select>

                </div>

              </div>

              <button type="submit" className="ff-btn">Add Food Item</button>

            </form>

          </div>

        )}



        {tab === "categories" && (

          <div className="admin-form-section">

            <h3>Add Category</h3>

            <div className="admin-form">

              <div className="ff-form-group">

                <label className="ff-label">Category Name</label>

                <input className="ff-input" placeholder="e.g. Pizza" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} />

              </div>

              <div className="ff-form-group">

                <label className="ff-label">Description</label>

                <input className="ff-input" placeholder="Optional description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />

              </div>

              <button type="button" className="ff-btn" onClick={handleAddCategory}>Add Category</button>

            </div>

            <div className="category-list">

              {categories.map((cat) => (

                <div key={cat._id} className="category-item">

                  <span>{cat.name}</span>

                  <button type="button" className="ff-btn ff-btn-danger ff-btn-sm" onClick={() => deleteCategory(cat._id).then(loadData)}>Delete</button>

                </div>

              ))}

            </div>

          </div>

        )}



        {tab === "users" && (

          <div className="admin-users-grid">

            {users.map((user) => (

              <div key={user._id} className="admin-user-card">

                <strong>{user.userName || "FoodFun User"}</strong>

                <p>{user.userEmail}</p>

                <p>{user.userPhoneNumber}</p>

                <span className="role-badge">{user.role}</span>

              </div>

            ))}

          </div>

        )}

      </div>

      <Bottom />

    </div>

  );

}



export default AdminDashboard;

