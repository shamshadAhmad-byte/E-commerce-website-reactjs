import PropTypes from "prop-types";
import { useContext, useEffect, useState, useCallback } from "react";
import { ShopContext } from "../contextStore/ShopContext";
import RelatedProductDisplay from "./RelatedProductDisplay";

function RealtedProduct({ category, subCategory }) {
  const { products } = useContext(ShopContext);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const applyRelated = useCallback(() => {
    if (!products || products.length === 0) return;
    const relatedCopyProduct = products.filter(
      (item) => item.category === category || item.subCategory === subCategory
    );
    setRelatedProducts(relatedCopyProduct.slice(0, 4));
  }, [category, subCategory, products]);

  useEffect(() => {
    applyRelated();
  }, [applyRelated]);

  if (relatedProducts.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Related Products</h2>
        <p className="text-sm text-gray-500">You might also like these items</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {relatedProducts.map((item, index) => (
          <RelatedProductDisplay
            key={item._id || index}
            id={item._id}
            name={item.name}
            price={item.price}
            image={item.image}
          />
        ))}
      </div>
    </div>
  );
}

RealtedProduct.propTypes = {
  category: PropTypes.string,
  subCategory: PropTypes.string,
};

export default RealtedProduct;
