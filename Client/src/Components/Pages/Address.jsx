import React from "react";

import Header from "../header";

import Bottom from "../bottom";

import "../../Styles/Pages/SecondaryPages.css";



const Address = () => {

  return (

    <div className="secondary-page">

      <Header />

      <div className="ff-page">

        <div className="secondary-card" style={{ textAlign: "center" }}>

          <h1 className="secondary-title">FoodFun Store</h1>

          <p className="secondary-subtitle">Visit us or reach out anytime</p>

          <p style={{ marginBottom: 10, fontSize: 14 }}><strong>Owner:</strong> John Smith</p>

          <p style={{ marginBottom: 10, fontSize: 14 }}><strong>Address:</strong> 123 Main Street, Downtown City, Country 45678</p>

          <p style={{ marginBottom: 10, fontSize: 14 }}><strong>Phone:</strong> +1 234-567-890</p>

          <p style={{ marginBottom: 10, fontSize: 14 }}><strong>Email:</strong> support@foodfun.com</p>

          <p style={{ marginTop: 16, fontSize: 14, color: "var(--ff-text-muted)" }}>

            Feel free to reach out for any inquiries or feedback. We are always happy to assist you!

          </p>

        </div>

      </div>

      <Bottom />

    </div>

  );

};



export default Address;

