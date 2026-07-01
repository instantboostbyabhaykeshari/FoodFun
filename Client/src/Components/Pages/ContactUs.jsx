import React, { useEffect, useState } from "react";

import { useForm } from "react-hook-form";

import apiConnector from "../../Services/apiConnector";

import { contact } from "../../Services/apis";

import toast from "react-hot-toast";

import Header from "../header";

import Bottom from "../bottom";

import "../../Styles/Pages/SecondaryPages.css";



const ContactUsForm = () => {

  const [loading, setLoading] = useState(false);

  const {

    register,

    handleSubmit,

    reset,

    formState: { errors, isSubmitSuccessful },

  } = useForm();



  const submitContactForm = async (data) => {

    try {

      setLoading(true);

      await apiConnector("POST", contact.CONTACT_US, data);

      setLoading(false);

    } catch (error) {

      console.log("ERROR MESSAGE - ", error.message);

      setLoading(false);

    }

  };



  useEffect(() => {

    if (isSubmitSuccessful) {

      reset({ email: "", firstname: "", lastname: "", message: "", phoneNo: "" });

      toast.success("Message sent to FoodFun support!");

    }

  }, [reset, isSubmitSuccessful]);



  return (

    <div className="secondary-page">

      <Header />

      <div className="ff-page">

        <div className="secondary-card">

          <h1 className="secondary-title">Contact FoodFun</h1>

          <p className="secondary-subtitle">

            Have questions or need help? Send us a message and we will get back to you soon.

          </p>

          <form className="secondary-form" onSubmit={handleSubmit(submitContactForm)}>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>

              <div className="ff-form-group">

                <label className="ff-label" htmlFor="firstname">First Name</label>

                <input className="ff-input" type="text" id="firstname" placeholder="First name" {...register("firstname", { required: true })} />

                {errors.firstname && <span style={{ color: "var(--ff-danger)", fontSize: 12 }}>Required</span>}

              </div>

              <div className="ff-form-group">

                <label className="ff-label" htmlFor="lastname">Last Name</label>

                <input className="ff-input" type="text" id="lastname" placeholder="Last name" {...register("lastname")} />

              </div>

            </div>

            <div className="ff-form-group">

              <label className="ff-label" htmlFor="email">Email</label>

              <input className="ff-input" type="email" id="email" placeholder="your@email.com" {...register("email", { required: true })} />

              {errors.email && <span style={{ color: "var(--ff-danger)", fontSize: 12 }}>Required</span>}

            </div>

            <div className="ff-form-group">

              <label className="ff-label" htmlFor="phonenumber">Phone</label>

              <input className="ff-input" type="number" id="phonenumber" placeholder="10-digit number" {...register("phoneNo", {

                required: { value: true, message: "Required" },

                maxLength: { value: 12, message: "Invalid" },

                minLength: { value: 10, message: "Invalid" },

              })} />

              {errors.phoneNo && <span style={{ color: "var(--ff-danger)", fontSize: 12 }}>{errors.phoneNo.message}</span>}

            </div>

            <div className="ff-form-group">

              <label className="ff-label" htmlFor="message">Message</label>

              <textarea className="ff-input" id="message" rows={4} placeholder="How can we help?" style={{ resize: "vertical" }} {...register("message", { required: true })} />

              {errors.message && <span style={{ color: "var(--ff-danger)", fontSize: 12 }}>Required</span>}

            </div>

            <button disabled={loading} type="submit" className="ff-btn ff-btn-block">

              {loading ? "Sending..." : "Send Message"}

            </button>

          </form>

        </div>

      </div>

      <Bottom />

    </div>

  );

};



export default ContactUsForm;

