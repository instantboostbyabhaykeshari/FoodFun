import { Link } from "react-router-dom";
import "../Styles/foodList.css";

const FEATURED = [
  {
    name: "Peppy Paneer Pizza",
    description: "Seasoned paneer, bell peppers, onions on a crispy crust with melted cheese.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400",
    price: 299,
    tag: "Bestseller",
  },
  {
    name: "Cheese Burst Pizza",
    description: "Loaded with extra cheese and packed with flavor in every bite.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
    price: 349,
    tag: "Popular",
  },
  {
    name: "Steamed Veg Momos",
    description: "Soft steamed dumplings filled with fresh vegetables and tangy sauce.",
    image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400",
    price: 149,
    tag: "Healthy",
  },
  {
    name: "Classic Cheeseburger",
    description: "Juicy patty with melted cheese, lettuce, tomatoes in a toasted bun.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    price: 199,
    tag: "Trending",
  },
];

const FoodList = () => {
  return (
    <section className="featuredSection">
      <div className="featuredSectionHeader">
        <div>
          <h2>Featured Dishes</h2>
          <p className="featuredSubtitle">Handpicked favourites from FoodFun kitchens</p>
        </div>
        <Link to="/all-food-items" className="featuredSeeAll">View All →</Link>
      </div>
      <div className="featuredGrid">
        {FEATURED.map((item) => (
          <Link to="/all-food-items" key={item.name} className="featuredCard">
            <div className="featuredCardImageWrap">
              <img src={item.image} alt={item.name} className="featuredCardImage" />
              <span className="featuredCardTag">{item.tag}</span>
            </div>
            <div className="featuredCardBody">
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <span className="featuredCardPrice">From ₹{item.price}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default FoodList;
