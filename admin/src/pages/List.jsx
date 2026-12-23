import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { url, url1 } from "../admin_assets/assets";
import { getImageUrl } from "../utils/imageHelper";
import { toast } from "react-toastify";

function List() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchList = useCallback(async () => {
    const token = localStorage.getItem("token");
    try {
      setLoading(true);
      const response = await axios.get(`${url}/api/product/clothes/myclothes`, {
        headers: { token },
      });
      if (response.data && response.data.success) {
        setList(response.data.clothe || []);
      } else {
        toast.error(response.data.message || "Failed to fetch product list");
      }
    } catch (error) {
      console.error("Error fetching list:", error);
      toast.error(error.response?.data?.message || "Failed to fetch product list.");
    } finally {
      setLoading(false);
    }
  }, []);

  const removeProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name || "this product"}"?`)) {
      return;
    }
    const token = localStorage.getItem("token");
    try {
      const response = await axios.post(
        `${url}/api/product/clothes/removeclothe`,
        { id },
        { headers: { token } }
      );
      if (response.data && response.data.success) {
        toast.success(response.data.message || "Product removed successfully");
        fetchList();
      } else {
        toast.error(response.data.message || "Failed to remove product");
      }
    } catch (error) {
      console.error("Error removing product:", error);
      toast.error(error.response?.data?.message || "Failed to remove product.");
    }
  };

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-gray-200 gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">All Products List</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Total Products: <span className="font-semibold text-gray-800">{list.length}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={fetchList}
          className="self-start sm:self-auto text-xs border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-gray-700 font-medium transition"
        >
          Refresh List
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-500">Loading catalog items...</div>
      ) : list.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-gray-500 mb-2">No products added yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase text-gray-600">
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Sizes</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {list.map((item) => {
                const imageUrl = getImageUrl(item.image, url1);
                const sizesStr = Array.isArray(item.size)
                  ? item.size.join(", ")
                  : item.size || "All";

                return (
                  <tr key={item._id} className="hover:bg-gray-50 transition">
                    <td className="py-3 px-4">
                      <div className="w-14 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                            No Img
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-900 max-w-xs">
                      <div className="line-clamp-2">{item.name}</div>
                      {item.bestSeller && (
                        <span className="inline-block bg-yellow-100 text-yellow-800 text-[10px] font-bold px-1.5 py-0.5 rounded mt-1">
                          Bestseller
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                      <div>{item.category}</div>
                      <div className="text-xs text-gray-400">{item.subCategory}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-900 whitespace-nowrap">
                      ₹{item.price}
                    </td>
                    <td className="py-3 px-4 text-gray-600 max-w-[140px] truncate">
                      {sizesStr}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => removeProduct(item._id, item.name)}
                        className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition"
                        title="Delete product"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default List;
