import { FaUser, FaReceipt } from "react-icons/fa";

import { IoLocation } from "react-icons/io5";
import { IoIosMail, IoMdSettings, IoIosHelpCircle } from "react-icons/io";

import { BiSolidLogOut } from "react-icons/bi";

import { RiAdminFill } from "react-icons/ri";

import Bottom from "./bottom";

import Header from "./header";

import { useDispatch, useSelector } from "react-redux";

import { useNavigate } from "react-router-dom";

import ConfirmationModal from "../Components/core/ConfirmationModal.jsx";

import { logout } from "../Services/Operations/authAPI.js";

import { isAdminUser } from "../config";

import { useState } from "react";

import "../Styles/profile.css";



const Profile = () => {

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const { signUpData } = useSelector((state) => state.auth);

  const isAdmin = isAdminUser(signUpData?.email) || signUpData?.role === "admin";

  const [confirmationModal, setConfirmationModal] = useState(null);



  const displayName = signUpData?.name || signUpData?.email?.split("@")[0] || "FoodFun User";

  const initials = displayName.charAt(0).toUpperCase();



  const menuItems = [

    { icon: FaUser, label: "My Profile", path: "/profile-details" },

    ...(isAdmin ? [{ icon: RiAdminFill, label: "Admin Dashboard", path: "/admin" }] : []),

    ...(!isAdmin ? [

      { icon: FaReceipt, label: "My Orders", path: "/order" },

      { icon: IoLocation, label: "Store Info", path: "/address" },

    ] : []),

    { icon: IoIosMail, label: "Contact Us", path: "/contact-us" },

    { icon: IoMdSettings, label: "Settings", path: "/settings" },

    { icon: IoIosHelpCircle, label: "Help & FAQ", path: "/help" },

  ];



  return (

    <div className="profilePage">

      <Header />

      <div className="ff-page profileContent">

        <div className="user">

          <div className="userAvatar">{initials}</div>

          <div className="userNameGmail">

            <h3>{displayName}</h3>

            {signUpData?.email && <p>{signUpData.email}</p>}

            {signUpData?.mobileNo && <p>{signUpData.mobileNo}</p>}

          </div>

        </div>



        <div className="profileMenu">

          {menuItems.map((item) => (

            <div key={item.path} className="profileMenuItem" onClick={() => navigate(item.path)}>

              <span className="profileMenuIcon"><item.icon /></span>

              {item.label}

            </div>

          ))}

        </div>



        <div

          className="logout"

          onClick={() =>

            setConfirmationModal({

              text1: "Log out of FoodFun?",

              text2: "You will need to sign in again to place orders.",

              btn1Text: "Logout",

              btn2Text: "Cancel",

              btn1Handler: () => {

                dispatch(logout(navigate));

                setConfirmationModal(null);

              },

              btn2Handler: () => setConfirmationModal(null),

            })

          }

        >

          <BiSolidLogOut /> Log out

        </div>

      </div>



      {confirmationModal && <ConfirmationModal modalData={confirmationModal} />}

      <Bottom />

    </div>

  );

};



export default Profile;

