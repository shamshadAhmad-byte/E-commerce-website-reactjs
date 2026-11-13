import PropTypes from "prop-types";
import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../contextStore/ShopContext";
import { getImageUrl } from "../utils/imageHelper";

function RelatedProductDisplay({ id, name, price, image }) {
  const { currency, url1 } = useContext(ShopContext);
  const imageUrl = getImageUrl(image, url1);

  return (
    <Link to={`/product/${id}`} className="group block cursor-pointer">
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition">
        <div className="w-full aspect-square bg-gray-100 overflow-hidden">
          {imageUrl ? (
            <img
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              src={imageUrl}
              alt={name || "Related product"}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
              No Image
            </div>
          )}
        </div>

        <div className="p-3">
          <div className="font-medium text-xs sm:text-sm text-gray-800 line-clamp-1 mb-1 group-hover:text-blue-600 transition">
            {name || "Product"}
          </div>
          <div className="text-gray-900 font-bold text-sm">
            {currency}
            {price}
          </div>
        </div>
      </div>
    </Link>
  );
}

RelatedProductDisplay.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  image: PropTypes.oneOfType([PropTypes.array, PropTypes.string, PropTypes.object]),
};

export default RelatedProductDisplay;
