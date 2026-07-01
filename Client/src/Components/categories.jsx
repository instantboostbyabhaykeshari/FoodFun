import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { category } from "../Services/apis";
import apiConnector from "../Services/apiConnector";
import "../Styles/categories.css";

const CATEGORY_EMOJI = {
  Pizza: "🍕",
  Burger: "🍔",
  "South-Indian": "🥘",
  Chinese: "🍜",
  Dessert: "🍰",
  Beverages: "🥤",
};

const Categories = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiConnector("GET", category.ALL)
      .then((res) => setCategories(res.data.allCategories?.slice(0, 6) || []))
      .catch(() => {});
  }, []);

  const displayCategories = categories.length ? categories : [
    { _id: "1", name: "Pizza" },
    { _id: "2", name: "Burger" },
    { _id: "3", name: "South-Indian" },
    { _id: "4", name: "Chinese" },
    { _id: "5", name: "Dessert" },
    { _id: "6", name: "Beverages" },
  ];

  return (
    <div className="mid">
      <div className="topCategories">
        <div>
          <h2>What's on your mind?</h2>
          <p className="categoriesSubtitle">Explore by category</p>
        </div>
        <Link to="/all-food-items" className="seeAllLink">See All</Link>
      </div>
      <div className="top">
        {displayCategories.map((cat, i) => (
          <Link key={cat._id} to={`/all-food-items?category=${cat.name}`} className="CategoriesLinkClassName">
            <div className="categoryCard">
              <div className={`showCategories cat-${i % 4}`}>{CATEGORY_EMOJI[cat.name] || "🍽️"}</div>
              <p>{cat.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Categories;
