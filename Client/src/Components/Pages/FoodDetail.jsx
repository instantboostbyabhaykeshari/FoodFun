import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { IoMdArrowRoundBack } from "react-icons/io";
import { FaClock, FaShoppingCart } from "react-icons/fa";
import toast from "react-hot-toast";
import PageLayout from "../PageLayout";
import { addFoodItemToCart } from "../../Slices/cartSlice";
import { fetchFoodItemDetails } from "../../Services/Operations/OrderAPI";
import "../../Styles/Pages/FoodDetail.css";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600";

function FoodDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { counter } = useSelector((state) => state.cart);

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchFoodItemDetails(id)
      .then((data) => setItem(data.data))
      .catch(() => {
        toast.error("Could not load food details.");
        navigate("/all-food-items");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const discountedPrice = item?.discount
    ? Math.round(item.price * (1 - item.discount / 100))
    : item?.price;

  const handleAddToCart = () => {
    dispatch(
      addFoodItemToCart({
        foodItemName: item.foodItemName,
        foodItemPrice: discountedPrice,
        quantity,
        thumbnail: item.thumbnail || FALLBACK_IMAGE,
      })
    );
    toast.success(`Added ${quantity} to cart!`);
  };

  if (loading) {
    return (
      <PageLayout className="foodDetailPage">
        <div className="ff-loading-center"><div className="loader-spinner" /></div>
      </PageLayout>
    );
  }

  if (!item) return null;

  return (
    <PageLayout className="foodDetailPage">
      <div className="ff-page foodDetailContent">
        <div className="ff-page-header">
          <Link to="/all-food-items" className="ff-back-btn" aria-label="Back to menu">
            <IoMdArrowRoundBack size={20} />
          </Link>
          <h1>{item.foodItemName}</h1>
        </div>

        <div className="foodDetailLayout">
          <div className="foodDetailImageWrap">
            <img
              src={item.thumbnail || FALLBACK_IMAGE}
              alt={item.foodItemName}
              className="foodDetailImage"
            />
            {item.discount > 0 && (
              <span className="foodDetailOffer">{item.discount}% OFF</span>
            )}
            {item.category?.name && (
              <span className="foodDetailCategory">{item.category.name}</span>
            )}
          </div>

          <div className="foodDetailInfo">
            <h2 className="foodDetailName">{item.foodItemName}</h2>
            <p className="foodDetailDescription">
              {item.foodItemDescription || "Freshly prepared and delivered hot to your doorstep by FoodFun."}
            </p>

            <div className="foodDetailMeta">
              {item.cookTime && (
                <span className="foodDetailMetaItem">
                  <FaClock /> {item.cookTime} min prep
                </span>
              )}
              <span className="foodDetailMetaItem foodDetailAvailable">
                {item.isAvailable !== false ? "✓ Available" : "Currently unavailable"}
              </span>
            </div>

            <div className="foodDetailPriceRow">
              <span className="foodDetailPrice">₹{discountedPrice?.toLocaleString("en-IN")}</span>
              {item.discount > 0 && (
                <span className="foodDetailOriginalPrice">₹{item.price?.toLocaleString("en-IN")}</span>
              )}
            </div>

            <div className="foodDetailQuantity">
              <span>Quantity</span>
              <div className="quantityControl">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease">−</button>
                <span>{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} aria-label="Increase">+</button>
              </div>
            </div>

            <div className="foodDetailActions">
              <button type="button" className="ff-btn foodDetailAddBtn" onClick={handleAddToCart}>
                Add to Cart — ₹{(discountedPrice * quantity).toLocaleString("en-IN")}
              </button>
              <Link to="/cart" className="ff-btn ff-btn-outline foodDetailCartBtn">
                <FaShoppingCart />
                View Cart {counter > 0 && `(${counter})`}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

export default FoodDetail;
