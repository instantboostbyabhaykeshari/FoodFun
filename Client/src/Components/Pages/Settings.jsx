import React, { useState } from "react";

import toast from "react-hot-toast";

import Header from "../header";

import Bottom from "../bottom";

import "../../Styles/Pages/SecondaryPages.css";



const SettingsPage = () => {

  const [formData, setFormData] = useState({

    username: "sanyam",

    email: "jainsanyam@gmail.com",

    notifications: true,

    darkMode: false,

  });



  const handleChange = (e) => {

    const { name, value, type, checked } = e.target;

    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });

  };



  const handleSave = (e) => {

    e.preventDefault();

    toast.success("FoodFun settings saved!");

  };



  return (

    <div className="secondary-page">

      <Header />

      <div className="ff-page">

        <div className="secondary-card">

          <h1 className="secondary-title">FoodFun Settings</h1>

          <form className="secondary-form" onSubmit={handleSave}>

            <div>

              <h2 className="secondary-section-title">Profile</h2>

              <div className="ff-form-group">

                <label className="ff-label" htmlFor="username">Username</label>

                <input className="ff-input" type="text" id="username" name="username" value={formData.username} onChange={handleChange} />

              </div>

              <div className="ff-form-group">

                <label className="ff-label" htmlFor="email">Email</label>

                <input className="ff-input" type="email" id="email" name="email" value={formData.email} onChange={handleChange} />

              </div>

            </div>

            <div>

              <h2 className="secondary-section-title">Preferences</h2>

              <label className="secondary-checkbox">

                <input type="checkbox" name="notifications" checked={formData.notifications} onChange={handleChange} />

                Enable Notifications

              </label>

              <label className="secondary-checkbox" style={{ marginTop: 12 }}>

                <input type="checkbox" name="darkMode" checked={formData.darkMode} onChange={handleChange} />

                Dark Mode

              </label>

            </div>

            <button type="submit" className="ff-btn ff-btn-block">Save Settings</button>

          </form>

        </div>

      </div>

      <Bottom />

    </div>

  );

};



export default SettingsPage;

