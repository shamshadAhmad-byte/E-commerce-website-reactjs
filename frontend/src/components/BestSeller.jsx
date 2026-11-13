import { useContext, useEffect, useState } from "react";
import { ShopContext } from "../contextStore/ShopContext";
import ProductsItem from "./ProductsItem";

function BestSeller() {
  const { products } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);

  useEffect(() => {
    if (Array.isArray(products) && products.length > 0) {
      const filtered = products.filter((item) => item.bestSeller || item.bestseller);
      setBestSeller(filtered.slice(0, 5));
    }
  }, [products]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
      {bestSeller.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
          {bestSeller.map((item, index) => (
            <ProductsItem
              key={item._id || index}
              id={item._id}
              price={item.price}
              name={item.name}
              image={item.image}
            />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-gray-400">Loading best sellers...</div>
      )}
    </section>
  );
}

export default BestSeller;
