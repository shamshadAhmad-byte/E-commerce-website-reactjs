import { useContext, useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../contextStore/ShopContext";
import RealtedProduct from "../components/RealtedProduct";
import { getImageUrl } from "../utils/imageHelper";

function Product() {
  const { productId } = useParams();
  const { products, addCartData, currency, url1, setSelectClothe } = useContext(ShopContext);
  const [productData, setProductData] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [size, setSize] = useState("");

  const applyFilter = useCallback(() => {
    if (!products || products.length === 0) return;
    const item = products.find((p) => p._id === productId);
    if (item) {
      setProductData(item);
      const firstImg = Array.isArray(item.image) ? item.image[0] : item.image;
      setActiveImage(firstImg || "");
    }
  }, [products, productId]);

  useEffect(() => {
    applyFilter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [applyFilter]);

  if (!productData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-500">
        Loading product details...
      </div>
    );
  }

  const imagesList = Array.isArray(productData.image)
    ? productData.image
    : [productData.image];

  const mainImageUrl = getImageUrl(activeImage, url1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Product Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery Column */}
        <div className="flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          {imagesList.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto max-h-[480px] py-1">
              {imagesList.map((item, index) => {
                const thumbUrl = getImageUrl(item, url1);
                const isSelected = item === activeImage;
                return (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setActiveImage(item)}
                    className={`flex-shrink-0 w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 transition ${
                      isSelected ? "border-blue-600 shadow" : "border-gray-200 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={thumbUrl}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Main Showcase Image */}
          <div className="flex-1 rounded-2xl overflow-hidden bg-gray-50 border border-gray-200 relative group aspect-square max-h-[520px]">
            {mainImageUrl ? (
              <img
                src={mainImageUrl}
                alt={productData.name}
                className="w-full h-full object-contain cursor-zoom-in"
                onClick={() => setSelectClothe(mainImageUrl)}
                title="Click to select for Virtual Try-On"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No Image Available
              </div>
            )}
            <button
              type="button"
              onClick={() => setSelectClothe(mainImageUrl)}
              className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-xs font-semibold px-3 py-1.5 rounded-full shadow border border-gray-200 text-gray-800 transition"
            >
              Use for Try-On
            </button>
          </div>
        </div>

        {/* Info Column */}
        <div className="flex flex-col justify-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {productData.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-4">
            <div className="flex text-yellow-400">
              {"★".repeat(4)}
              <span className="text-gray-300">★</span>
            </div>
            <span className="text-xs text-gray-500 ml-2">(122 reviews)</span>
          </div>

          {/* Price */}
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-4">
            {currency}
            {productData.price}
          </div>

          {/* Description */}
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6">
            {productData.description}
          </p>

          {/* Size Selector */}
          {Array.isArray(productData.size) && productData.size.length > 0 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-900">Select Size:</span>
                {size && <span className="text-xs text-blue-600 font-medium">Selected: {size}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {productData.size.map((item, index) => {
                  const isSelected = size === item;
                  return (
                    <button
                      type="button"
                      key={index}
                      onClick={() => setSize(item)}
                      className={`min-w-10 h-10 px-3 rounded-lg text-sm font-medium border transition ${
                        isSelected
                          ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                          : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <button
              type="button"
              onClick={() => addCartData(productData._id, size)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-xl transition shadow flex items-center justify-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              Add to Cart
            </button>
          </div>

          {/* Guarantees & Features */}
          <div className="border-t border-gray-200 pt-6 space-y-2 text-xs sm:text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>100% Original high quality product</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Cash on delivery is available on this product</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Easy return and exchange policy within 7 days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <RealtedProduct
        category={productData.category}
        subCategory={productData.subCategory}
      />
    </div>
  );
}

export default Product;
