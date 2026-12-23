import { useContext, useEffect, useState, useCallback, useRef } from "react";
import TextContent from "../components/TextContent";
import { ShopContext } from "../contextStore/ShopContext";
import ProductsItem from "../components/ProductsItem";

const PAGE_SIZE = 8;

function Collection() {
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [sorting, setSorting] = useState("default");
  const [filterProduct, setFilterProduct] = useState([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showFilterMobile, setShowFilterMobile] = useState(false);
  const loadMoreRef = useRef(null);
  const hasScrolledRef = useRef(false);

  const { setShowPara, products, search, showSearch } = useContext(ShopContext);

  useEffect(() => {
    setShowPara(true);
  }, [setShowPara]);

  const categoryToggle = (e) => {
    const val = e.target.value;
    setCategory((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const subCategoryToggle = (e) => {
    const val = e.target.value;
    setSubCategory((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const applyFilter = useCallback(() => {
    if (!products) return;
    let productCopy = products.slice();

    if (showSearch && search && search.trim() !== "") {
      const q = search.toLowerCase().trim();
      productCopy = productCopy.filter((item) =>
        (item.name || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q) ||
        (item.subCategory || "").toLowerCase().includes(q)
      );
    }

    if (category.length > 0) {
      productCopy = productCopy.filter((item) => category.includes(item.category));
    }

    if (subCategory.length > 0) {
      productCopy = productCopy.filter((item) => subCategory.includes(item.subCategory));
    }

    if (sorting === "high-low") {
      productCopy.sort((a, b) => b.price - a.price);
    } else if (sorting === "low-high") {
      productCopy.sort((a, b) => a.price - b.price);
    }

    setFilterProduct(productCopy);
    setVisibleCount(PAGE_SIZE);
    hasScrolledRef.current = false;
  }, [products, search, showSearch, category, subCategory, sorting]);

  useEffect(() => {
    applyFilter();
  }, [applyFilter]);

  // Track whether the user has actually scrolled down
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        hasScrolledRef.current = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Load next page only after user scrolls down to the sentinel
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || visibleCount >= filterProduct.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasScrolledRef.current) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filterProduct.length));
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [visibleCount, filterProduct.length]);

  const visibleProducts = filterProduct.slice(0, visibleCount);
  const hasMore = visibleCount < filterProduct.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Header & Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-4">
        <TextContent text1="ALL" text2="COLLECTIONS" />
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Mobile Filter Toggle Button */}
          <button
            type="button"
            onClick={() => setShowFilterMobile((prev) => !prev)}
            className="md:hidden flex items-center gap-2 border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
          >
            Filters
            {(category.length > 0 || subCategory.length > 0) && (
              <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {category.length + subCategory.length}
              </span>
            )}
          </button>

          <select
            className="border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-lg outline-none focus:border-blue-500 transition cursor-pointer"
            value={sorting}
            onChange={(e) => setSorting(e.target.value)}
          >
            <option value="default">Sort by: Relevant</option>
            <option value="low-high">Sort by: Low to High</option>
            <option value="high-low">Sort by: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mt-4">
        {/* Filters Sidebar */}
        <aside
          className={`${
            showFilterMobile ? "block" : "hidden"
          } md:block w-full md:w-64 flex-shrink-0 space-y-6 md:sticky md:top-20 md:self-start md:max-h-[calc(100vh-6rem)] md:overflow-y-auto`}
        >
          {/* Categories */}
          <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
            <h3 className="font-semibold text-sm tracking-wide text-gray-900 mb-3 uppercase">
              Categories
            </h3>
            <div className="space-y-2">
              {["Men", "Women", "Kids"].map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-blue-600"
                >
                  <input
                    type="checkbox"
                    value={cat}
                    checked={category.includes(cat)}
                    onChange={categoryToggle}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Type / Subcategory */}
          <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
            <h3 className="font-semibold text-sm tracking-wide text-gray-900 mb-3 uppercase">
              Type
            </h3>
            <div className="space-y-2">
              {["Topwear", "Bottomwear", "Winterwear"].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-blue-600"
                >
                  <input
                    type="checkbox"
                    value={type}
                    checked={subCategory.includes(type)}
                    onChange={subCategoryToggle}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          {(category.length > 0 || subCategory.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setCategory([]);
                setSubCategory([]);
              }}
              className="text-xs text-red-600 hover:underline block"
            >
              Clear all filters
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <main className="flex-1">
          {filterProduct.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {visibleProducts.map((item, index) => (
                  <ProductsItem
                    key={item._id || index}
                    id={item._id}
                    name={item.name}
                    price={item.price}
                    image={item.image}
                  />
                ))}
              </div>

              {/* Pagination Sentinel & Status */}
              <div ref={loadMoreRef} className="mt-8 py-4 text-center text-xs text-gray-500">
                {hasMore ? (
                  <span>
                    Showing {visibleProducts.length} of {filterProduct.length} products — Scroll down for more
                  </span>
                ) : (
                  <span>Showing all {filterProduct.length} products</span>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500 text-base mb-2">No products matched your filters.</p>
              <button
                type="button"
                onClick={() => {
                  setCategory([]);
                  setSubCategory([]);
                }}
                className="text-sm text-blue-600 font-medium hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Collection;
