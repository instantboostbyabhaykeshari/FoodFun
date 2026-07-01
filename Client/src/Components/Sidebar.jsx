import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faUtensils,
  faReceipt,
  faCircleUser,
  faTag,
  faShoppingCart,
} from "@fortawesome/free-solid-svg-icons";
import { RiAdminFill } from "react-icons/ri";
import { isAdminUser } from "../config";
import "../Styles/sidebar.css";

const Sidebar = () => {
  const route = useLocation();
  const { signUpData, token } = useSelector((state) => state.auth);
  const { counter } = useSelector((state) => state.cart);
  const isAdmin = isAdminUser(signUpData?.email) || signUpData?.role === "admin";

  const isActive = (path) => {
    if (path === "/home") return route.pathname === "/home";
    return route.pathname.startsWith(path);
  };

  const userLinks = [
    { to: "/home", label: "Home", icon: faHouse },
    { to: "/all-food-items", label: "Menu", icon: faUtensils },
    { to: "/order", label: "Orders", icon: faReceipt },
    { to: "/profile", label: "Profile", icon: faCircleUser },
    { to: "/home#offers", label: "Offers", icon: faTag },
    { to: "/cart", label: "Cart", icon: faShoppingCart, badge: counter },
  ];

  const adminLinks = [
    { to: "/admin", label: "Admin", icon: null, adminIcon: true },
    { to: "/profile", label: "Profile", icon: faCircleUser },
  ];

  // Hide Profile when user is logged out
  const links = isAdmin
    ? adminLinks
    : token
    ? userLinks
    : userLinks.filter((link) => link.to !== "/profile");

  return (
    <aside className="ff-sidebar" aria-label="Main navigation">
      <nav className="ff-sidebar-nav">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`ff-sidebar-link ${
              isActive(link.to.replace("#offers", "")) ? "active" : ""
            }`}
          >
            {link.adminIcon ? (
              <RiAdminFill size={18} />
            ) : (
              <FontAwesomeIcon
                icon={link.icon}
                className="ff-sidebar-icon"
              />
            )}
            <span>{link.label}</span>
            {link.badge > 0 && (
              <span className="ff-sidebar-badge">{link.badge}</span>
            )}
          </Link>
        ))}

        {!token && !isAdmin && (
          <Link
            to="/login"
            className={`ff-sidebar-link ${
              isActive("/login") ? "active" : ""
            }`}
          >
            <FontAwesomeIcon
              icon={faCircleUser}
              className="ff-sidebar-icon"
            />
            <span>Sign In</span>
          </Link>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;