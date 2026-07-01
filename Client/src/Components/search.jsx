import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { IoMdSearch } from "react-icons/io";
import "../Styles/search.css";

const Search = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/all-food-items?search=${encodeURIComponent(query.trim())}`);
    } else {
      navigate("/all-food-items");
    }
  };

  return (
    <form className="search" onSubmit={handleSearch}>
      <div className="searchWrap">
        <IoMdSearch className="searchIcon" size={22} />
        <input
          className="searchBar"
          type="search"
          placeholder="Search restaurants, dishes, cuisines..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="searchBtn">Search</button>
      </div>
    </form>
  );
};

export default Search;
