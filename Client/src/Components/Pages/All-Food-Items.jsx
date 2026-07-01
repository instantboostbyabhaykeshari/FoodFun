import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import FoodCard from "../core/Food-Card.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import PageLayout from "../PageLayout.jsx";
import { useDispatch, useSelector } from "react-redux";
import { addFoodItemToCart } from "../../Slices/cartSlice.js";
import { setLoading } from "../../Slices/authSlice.js";
import { browseFoodItems, fetchCategories } from "../../Services/Operations/OrderAPI";
import { IoMdSearch } from "react-icons/io";
import "../../Styles/Pages/All-Food-Items.css";

function AllFoodItems() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { loading } = useSelector((state) => state.auth);

  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [foodItems, setFoodItems] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");

  useEffect(() => {
    fetchCategories()
      .then((data) => {
        const cats = data.allCategories || [];
        setCategories(cats);
        const paramCat = searchParams.get("category");
        const paramSearch = searchParams.get("search");
        if (paramSearch) setSearch(paramSearch);
        if (paramCat) setActiveCategory(paramCat);
        else if (cats.length) setActiveCategory(cats[0].name);
      })
      .catch(() => toast.error("Failed to load categories."));
  }, []);

  useEffect(() => {
    const loadFoods = async () => {
      dispatch(setLoading(true));
      try {
        const cat = categories.find((c) => c.name === activeCategory);
        const data = await browseFoodItems(search, cat?._id || "");
        setFoodItems(data.foodItems || []);
      } catch {
        toast.error("Failed to load food items.");
      }
      dispatch(setLoading(false));
    };
    if (categories.length) loadFoods();
  }, [activeCategory, search, categories, dispatch]);

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    navigate(`/all-food-items?category=${category}`);
  };

  const addToCart = (foodItemName, foodItemPrice, thumbnail) => {
    dispatch(addFoodItemToCart({ foodItemName, foodItemPrice, quantity: 1, thumbnail }));
    toast.success("Added to FoodFun cart!");
  };

  const handleAddToCartAuth = (foodItem) => {
    const price = foodItem.discount
      ? Math.round(foodItem.price * (1 - foodItem.discount / 100))
      : foodItem.price;
    addToCart(foodItem.foodItemName, price, foodItem.thumbnail);
  };

  return (
    <PageLayout>
      <div className="AllFoodItemsPage">
      <div className="menuPageHeader">
        <div className="menuPageHeaderText">
          <h1>FoodFun Menu</h1>
          <p>Browse categories, add to cart — sign in only when you're ready to checkout.</p>
        </div>
      </div>

      <div className="searchBar">
        <IoMdSearch size={20} />
        <input
          type="text"
          placeholder="Search food items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="foodListingDiv">
        <div className="foodListing">
          {categories.map((item) => (
            <div
              key={item._id}
              className={item.name === activeCategory ? "active" : "nonActive"}
              onClick={() => handleCategoryClick(item.name)}
            >
              {item.name}
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="allFoodItemsLoaderDiv"><div className="allFoodItemsLoader" /></div>
      ) : foodItems.length > 0 ? (
        <div className="foodGrid">
          {foodItems.map((foodItem) => (
            <FoodCard
              key={foodItem._id}
              id={foodItem._id}
              amount={foodItem.price}
              foodItemName={foodItem.foodItemName}
              foodItemDescription={foodItem.foodItemDescription}
              foodItemThumbnail={foodItem.thumbnail}
              category={foodItem.category?.name}
              discount={foodItem.discount}
              addToCart={() => handleAddToCartAuth(foodItem)}
            />
          ))}
        </div>
      ) : (
        <div className="noFoodExistForThisCategory">No food items found.</div>
      )}
      </div>
    </PageLayout>
  );
}

export default AllFoodItems;
