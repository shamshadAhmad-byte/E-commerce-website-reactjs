import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../contextStore/ShopContext";
import { assets } from "../../assets/assets";

function SearchButton() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const { showSearch, search, setSearch, setShowSearch } = useContext(ShopContext);

  useEffect(() => {
    if (location.pathname.includes("collection")) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [location]);

  if (!showSearch || !visible) return null;

  return (
    <div className="w-full bg-gray-50 border-b border-gray-200 py-3 px-4">
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
        <div className="flex-1 flex items-center border-2 border-gray-300 focus-within:border-blue-500 rounded-full px-4 py-2 bg-white shadow-sm transition">
          <input
            type="text"
            placeholder="Search products by title, category, type..."
            value={search || ""}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-gray-800 placeholder-gray-400 border-none outline-none pr-2"
            autoFocus
          />
          <img
            src={assets.search_icon}
            alt="Search"
            className="w-5 h-5 object-contain text-gray-400"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowSearch(false)}
          className="p-2 text-gray-500 hover:text-gray-700 transition"
          aria-label="Close search"
        >
          <img src={assets.cross_icon} alt="Close" className="w-4 h-4 object-contain" />
        </button>
      </div>
    </div>
  );
}

export default SearchButton;
