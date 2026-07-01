import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import "../../Styles/Pages/Order.css";

import { useDispatch, useSelector } from "react-redux";

import { fetchAllOrder } from "../../Services/Operations/OrderAPI";

import { setLoading } from "../../Slices/authSlice";

import Header from "../header";

import Bottom from "../bottom";



const STATUS_BADGE = {

  Pending: "ff-badge-warning",

  Confirmed: "ff-badge-info",

  Preparing: "ff-badge-info",

  "Out for Delivery": "ff-badge",

  Delivered: "ff-badge-success",

  Cancelled: "ff-badge-danger",

};



function Order() {

  const dispatch = useDispatch();

  const [toggle, setToggle] = useState(1);

  const [orderRecentData, setOrderRecentData] = useState([]);

  const [orderPastData, setOrderPastData] = useState([]);

  const { loading, signUpData } = useSelector((state) => state.auth);



  useEffect(() => {

    const fetchOrders = async () => {

      if (!signUpData?.email) return;

      dispatch(setLoading(true));

      try {

        const response = await dispatch(fetchAllOrder(signUpData.email));

        setOrderRecentData(response?.data?.fetchRecentOrders || []);

        setOrderPastData(response?.data?.foodOrder || []);

      } catch (err) {

        console.error("Error fetching orders:", err);

      }

      dispatch(setLoading(false));

    };

    fetchOrders();

  }, [dispatch, signUpData?.email]);



  const renderOrder = (order) => (

    <div key={order._id} className="orderCcard">

      <div className="orderStatusNumberDetails">

        <p className="ordernumber">Order #{order._id.slice(-8).toUpperCase()}</p>

        <span className={`orderStatus ${STATUS_BADGE[order.status] || "ff-badge"}`}>

          {order.status}

        </span>

      </div>

      <div className="order-details">

        {order.items.map((item, i) => (

          <div key={i} className="order-item">

            <div className="item-name">{item.foodItem}</div>

            <div className="item-quantity">×{item.quantity}</div>

            <div className="item-price">₹{(item.price * item.quantity).toFixed(2)}</div>

          </div>

        ))}

      </div>

      <div className="order-total">

        <p>Total</p>

        <p>₹{order.totalAmount?.toFixed(2)}</p>

      </div>

      <Link to={`/track-order/${order._id}`} className="track-order-btn">

        Track Order

      </Link>

    </div>

  );



  const activeOrders = toggle === 1 ? orderRecentData : orderPastData;



  return (

    <div className="order-page">

      <Header />

      <div className="ff-page orderPageContent">

        <div className="myOrder"><p>My Orders</p></div>

        <div className="orderToggle">

          <div className={toggle === 1 ? "toggleActive" : "toggleInactive"} onClick={() => setToggle(1)}>

            Active

          </div>

          <div className={toggle === 2 ? "toggleActive" : "toggleInactive"} onClick={() => setToggle(2)}>

            Past

          </div>

        </div>



        {loading ? (

          <div className="loadingDiv"><div className="loading" /></div>

        ) : activeOrders.length === 0 ? (

          <div className="ff-empty-state">

            <div className="ff-empty-state-icon">📦</div>

            <h3>No orders yet</h3>

            <p>Your FoodFun orders will appear here once you place one.</p>

            <Link to="/all-food-items" className="ff-btn">Order Now</Link>

          </div>

        ) : (

          <div className="order-list">{activeOrders.map(renderOrder)}</div>

        )}

      </div>

      <Bottom />

    </div>

  );

}



export default Order;

