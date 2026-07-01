import PageLayout from "./PageLayout";
import Categories from "./categories";
import FoodList from "./foodList";
import Search from "./search";
import { Link } from "react-router-dom";
import "../Styles/webApp.css";

const WebApp = () => {
  return (
    <PageLayout>
      <div className="webApp">
        <div className="offerBanner" id="offers">
          <div className="offerBannerInner">
            <span className="offerBadge">Limited offer</span>
            <p>Use code <strong>FOODFUN50</strong> for 50% off your first order</p>
          </div>
        </div>

        <div className="heroSection">
          <div className="heroContent">
            <h1>Delicious food, delivered fast</h1>
            <p>Browse the menu and add to cart — sign in only when you're ready to checkout.</p>
            <Link to="/all-food-items" className="heroBtn">Explore Menu</Link>
          </div>
        </div>

        <Search />
        <Categories />
        <FoodList />
      </div>
    </PageLayout>
  );
};

export default WebApp;
