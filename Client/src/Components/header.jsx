import { Link } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";
import { useSelector } from "react-redux";
import { isAdminUser } from "../config";
import { useDeliveryLocation } from "../hooks/useDeliveryLocation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleUser,
} from "@fortawesome/free-solid-svg-icons";
import "../Styles/header.css";

const Header = () => {
  const { signUpData } = useSelector((state) => state.auth);
  const deliveryAddress = useDeliveryLocation();
  const isAdmin = isAdminUser(signUpData?.email) || signUpData?.role === "admin";
  const brandLink = isAdmin ? "/admin" : "/home";

  const locationLabel = deliveryAddress
    ? deliveryAddress.length > 36
      ? `${deliveryAddress.slice(0, 36)}…`
      : deliveryAddress
    : null;

  return (
    <header className="ff-header">
      <div className="ff-header-inner">
        <Link to={brandLink} className="ff-brand">
          <span className="ff-brand-icon">🍽️</span>
          <span className="ff-brand-name">FoodFun</span>
        </Link>

        {isAdmin && (
          <Link to = "/profile" className="pf">
            <span><FontAwesomeIcon icon={faCircleUser} /></span>
            <span>Profile</span>
          </Link>
        )}

        {!isAdmin && (
          <Link to="/profile-details" className="ff-location">
            <FaMapMarkerAlt className="ff-location-icon" />
            <span className="ff-location-text">
              {locationLabel || "Set location"}
            </span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
