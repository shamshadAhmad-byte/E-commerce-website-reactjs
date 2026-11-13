import PropTypes from "prop-types";
import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../contextStore/ShopContext";
import { getImageUrl } from "../utils/imageHelper";

export default function ProductsItem({ id, price, name, image }) {
  const { currency, url1 } = useContext(ShopContext);
  const imageUrl = getImageUrl(image, url1);

  return (
    <Link to={`/product/${id}`} className="group block text-gray-700 cursor-pointer">
      <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 flex flex-col h-full">
        <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
          {imageUrl ? (
            <img
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              src={imageUrl}
              alt={name || "Product"}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              No Image
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between">
          <h3 className="font-medium text-xs sm:text-sm text-gray-800 line-clamp-2 mb-1 group-hover:text-blue-600 transition">
            {name}
          </h3>
          <p className="font-bold text-sm sm:text-base text-gray-900 mt-1">
            {currency}
            {price}
          </p>
        </div>
      </div>
    </Link>
  );
}

ProductsItem.propTypes = {
  id: PropTypes.string,
  price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  name: PropTypes.string,
  image: PropTypes.oneOfType([PropTypes.array, PropTypes.string, PropTypes.object]),
};
