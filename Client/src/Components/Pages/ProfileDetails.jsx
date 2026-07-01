import React, { useState, useEffect } from "react";

import Header from "../header";

import Bottom from "../bottom";

import LocationSelector from "../LocationSelector";

import { useSelector } from "react-redux";

import "../../Styles/Pages/SecondaryPages.css";



const ProfileDetails = () => {

  const [address, setAddress] = useState("");

  const { signUpData } = useSelector((state) => state.auth);



  useEffect(() => {

    const savedAddress = localStorage.getItem("deliveryAddress");

    if (savedAddress) setAddress(savedAddress);

  }, []);



  useEffect(() => {

    localStorage.setItem("deliveryAddress", address);

  }, [address]);



  const handleLocationSelect = (location) => {

    setAddress(location);

  };



  return (

    <div className="secondary-page">

      <Header />

      <div className="ff-page">

        <h1 className="secondary-title">My Profile</h1>

        <p className="secondary-subtitle">Manage your FoodFun account details</p>



        <div className="secondary-card">

          <h2 className="secondary-section-title">Account Details</h2>

          <p style={{ fontSize: 14, marginBottom: 8 }}><strong>Name:</strong> {signUpData?.name || "FoodFun User"}</p>

          <p style={{ fontSize: 14, marginBottom: 8 }}><strong>Email:</strong> {signUpData?.email}</p>

          <p style={{ fontSize: 14 }}><strong>Phone:</strong> {signUpData?.mobileNo || "—"}</p>

        </div>



        <div className="secondary-card">

          <h2 className="secondary-section-title">Delivery Address</h2>

          <div className="ff-form-group">

            <textarea

              className="ff-input"

              value={address}

              onChange={(e) => setAddress(e.target.value)}

              placeholder="Enter your delivery address"

              rows={3}

              style={{ resize: "vertical" }}

            />

          </div>

          <LocationSelector onLocationSelect={handleLocationSelect} />

          {address && (

            <p style={{ marginTop: 12, fontSize: 13, padding: 12, background: "var(--ff-bg)", borderRadius: "var(--ff-radius-sm)" }}>

              <strong>Saved address:</strong> {address}

            </p>

          )}

        </div>

      </div>

      <Bottom />

    </div>

  );

};



export default ProfileDetails;

