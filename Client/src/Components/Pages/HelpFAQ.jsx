import React from "react";

import Header from "../header";

import Bottom from "../bottom";

import "../../Styles/Pages/SecondaryPages.css";



const HelpPage = () => {

  const faqs = [

    {

      question: "How do I contact FoodFun support?",

      answer: "Email us at support@foodfun.com or use the Contact Us page from your profile.",

    },

    {

      question: "How can I update my profile information?",

      answer: "Go to Profile → My Profile to update your details and delivery address.",

    },

    {

      question: "How do I track my order?",

      answer: "Open My Orders and tap Track Order, or use the tracking link after checkout.",

    },

    {

      question: "What payment methods does FoodFun accept?",

      answer: "We accept Razorpay online payments and Cash on Delivery.",

    },

  ];



  return (

    <div className="secondary-page">

      <Header />

      <div className="ff-page">

        <h1 className="secondary-title">Help & FAQ</h1>

        <p className="secondary-subtitle">Find answers to common FoodFun questions</p>



        <div className="secondary-card">

          <h2 className="secondary-section-title">Frequently Asked Questions</h2>

          {faqs.map((faq, index) => (

            <div key={index} className="faq-item">

              <h3 className="faq-question">{faq.question}</h3>

              <p className="faq-answer">{faq.answer}</p>

            </div>

          ))}

        </div>



        <div className="secondary-card">

          <h2 className="secondary-section-title">Need More Help?</h2>

          <p className="faq-answer" style={{ marginBottom: 12 }}>

            If you cannot find what you need, reach out to us:

          </p>

          <p style={{ fontSize: 14, marginBottom: 8 }}>

            Email: <a href="mailto:support@foodfun.com" className="contact-link">support@foodfun.com</a>

          </p>

          <p style={{ fontSize: 14 }}>

            Phone: <a href="tel:9870667515" className="contact-link">9870667515</a>

          </p>

        </div>

      </div>

      <Bottom />

    </div>

  );

};



export default HelpPage;

