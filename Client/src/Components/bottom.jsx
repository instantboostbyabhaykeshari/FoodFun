import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faUtensils, faReceipt, faCircleUser } from "@fortawesome/free-solid-svg-icons";
import { FaShoppingCart } from "react-icons/fa";
import { RiAdminFill } from "react-icons/ri";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { isAdminUser } from "../config";
import "../Styles/bottom.css";

const Bottom = () => {
  const route = useLocation();
  const { signUpData, token } = useSelector((state) => state.auth);
  const { counter } = useSelector((state) => state.cart);
  const isAdmin = isAdminUser(signUpData?.email) || signUpData?.role === "admin";

  const isActive = (path) => route.pathname === path;

  if (isAdmin) {
    return (
      <nav className="bottom" aria-label="Mobile navigation">
        <Link to="/admin" className={isActive("/admin") ? "bottomLinkActive" : "bottomLinkInactive"}>
          <RiAdminFill size={20} />
          <p>Admin</p>
        </Link>
        <Link to="/profile" className={isActive("/profile") ? "bottomLinkActive" : "bottomLinkInactive"}>
          <FontAwesomeIcon className="iconColorSize" icon={faCircleUser} />
          <p>Profile</p>
        </Link>
      </nav>
    );
  }

  const profileTarget = token ? "/profile" : "/login";

  return (
    <nav className="bottom" aria-label="Mobile navigation">
      <Link to="/home" className={isActive("/home") ? "bottomLinkActive" : "bottomLinkInactive"}>
        <FontAwesomeIcon className="iconColorSize" icon={faHouse} />
        <p>Home</p>
      </Link>
      <Link to="/all-food-items" className={isActive("/all-food-items") ? "bottomLinkActive" : "bottomLinkInactive"}>
        <FontAwesomeIcon className="iconColorSize" icon={faUtensils} />
        <p>Menu</p>
      </Link>
      <Link to="/order" className={isActive("/order") ? "bottomLinkActive" : "bottomLinkInactive"}>
        <FontAwesomeIcon className="iconColorSize" icon={faReceipt} />
        <p>Orders</p>
      </Link>
      <Link to="/cart" className={isActive("/cart") ? "bottomLinkActive" : "bottomLinkInactive"}>
        <span className="bottomCartIconWrap">
          <FaShoppingCart size={20} />
          {counter > 0 && <span className="bottomCartBadge">{counter}</span>}
        </span>
        <p>Cart</p>
      </Link>
      <Link to={profileTarget} className={isActive(profileTarget) ? "bottomLinkActive" : "bottomLinkInactive"}>
        <FontAwesomeIcon className="iconColorSize" icon={faCircleUser} />
        <p>{token ? "Profile" : "Sign In"}</p>
      </Link>
    </nav>
  );
};

export default Bottom;
