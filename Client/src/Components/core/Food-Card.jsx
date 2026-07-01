import React from "react";
import { Link } from "react-router-dom";
import { IoMdAddCircleOutline } from "react-icons/io";
import "../../Styles/Components/core/Food-Card.css";

function FoodCard({ id, amount, foodItemName, foodItemThumbnail, foodItemDescription, category, discount, addToCart }) {
  const discountedPrice = discount ? Math.round(amount * (1 - discount / 100)) : amount;

  return (
    <article className="foodCard">
      <Link to={`/food/${id}`} className="foodCardImageLink">
        <div className="foodCardImageWrap">
          <img
            className="cardImage"
            src={foodItemThumbnail || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400"}
            alt={`${foodItemName} — FoodFun menu item`}
            loading="lazy"
          />
          {discount > 0 && <span className="foodOfferBadge">{discount}% OFF</span>}
          {category && <span className="foodCategory">{category}</span>}
        </div>
      </Link>
      <div className="foodCardContent">
        <Link to={`/food/${id}`} className="foodCardTitleLink">
          <h3 className="foodItemName">{foodItemName}</h3>
        </Link>
        <p className="foodCardDescription">
          {foodItemDescription || "Delicious food delivered by FoodFun"}
        </p>
        <div className="foodCardFooter">
          <div className="foodPriceWrap">
            <span className="foodPrice">₹{discountedPrice?.toLocaleString("en-IN")}</span>
            {discount > 0 && (
              <span className="foodOriginalPrice">₹{amount?.toLocaleString("en-IN")}</span>
            )}
          </div>
          <button type="button" className="cardButton" onClick={addToCart} aria-label={`Add ${foodItemName} to cart`}>
            <span>Add</span>
            <IoMdAddCircleOutline className="addToCartPlusSymbol" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default FoodCard;
