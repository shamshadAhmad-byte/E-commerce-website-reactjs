import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { assets } from "../../assets/assets";
import { ShopContext } from "../contextStore/ShopContext";
import { getImageUrl } from "../utils/imageHelper";

function Cart() {
  const {
    products,
    cartItems,
    updateQuantity,
    getAmount,
    currency,
    navigate,
    url1,
    token,
  } = useContext(ShopContext);

  const [cartData, setCartData] = useState([]);

  useEffect(() => {
    if (products && products.length > 0) {
      const tempCopy = [];
      for (const itemId in cartItems) {
        for (const item in cartItems[itemId]) {
          if (cartItems[itemId][item] > 0) {
            tempCopy.push({
              _id: itemId,
              size: item,
              quantity: cartItems[itemId][item],
            });
          }
        }
      }
      setCartData(tempCopy);
    }
  }, [cartItems, products]);

  const subtotal = getAmount() || 0;
  const shippingFee = subtotal > 0 ? 50 : 0;
  const grandTotal = subtotal > 0 ? subtotal + shippingFee : 0;

  if (!token) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[60vh] flex items-center justify-center">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8"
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
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Please Sign In</h2>
          <p className="text-sm text-gray-500 mb-6">
            You must be logged in to view your shopping cart and place orders.
          </p>
          <Link
            to="/login"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl transition shadow"
          >
            Sign In / Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[65vh]">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
        Shopping Cart
      </h1>

      {cartData.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
          <p className="text-gray-500 text-lg mb-4">Your shopping cart is empty</p>
          <Link
            to="/collection"
            className="inline-block bg-blue-600 text-white font-medium px-6 py-2.5 rounded-lg hover:bg-blue-700 transition"
          >
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items List */}
          <div className="flex-1">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase text-gray-600">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4 text-center">Quantity</th>
                      <th className="py-3 px-4 text-center">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {cartData.map((item, index) => {
                      const productData = products.find(
                        (product) => product._id === item._id
                      );
                      if (!productData) return null;
                      const imageUrl = getImageUrl(productData.image, url1);

                      return (
                        <tr key={index} className="hover:bg-gray-50 transition">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                className="h-16 w-16 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                                src={imageUrl}
                                alt={productData.name}
                              />
                              <div>
                                <Link
                                  to={`/product/${productData._id}`}
                                  className="font-medium text-sm text-gray-800 hover:text-blue-600 line-clamp-1"
                                >
                                  {productData.name}
                                </Link>
                                <span className="inline-block bg-gray-100 text-gray-700 text-xs font-semibold px-2 py-0.5 rounded mt-1">
                                  Size: {item.size}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-semibold text-sm text-gray-900 whitespace-nowrap">
                            {currency}
                            {productData.price}
                          </td>
                          <td className="py-4 px-4 text-center">
                            <input
                              className="w-16 border border-gray-300 rounded-md py-1 px-2 text-center text-sm outline-none focus:border-blue-500"
                              type="number"
                              defaultValue={item.quantity}
                              min={1}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                if (val > 0) {
                                  updateQuantity(item._id, item.size, val);
                                }
                              }}
                            />
                          </td>
                          <td className="py-4 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, item.size, 0)}
                              className="p-1 hover:bg-red-50 rounded text-red-500 transition"
                              title="Remove item"
                            >
                              <img
                                src={assets.bin_icon}
                                alt="Delete"
                                className="w-5 h-5 object-contain inline"
                              />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Cart Summary Card */}
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sticky top-20">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    {currency}
                    {subtotal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-gray-900">
                    {currency}
                    {shippingFee}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between text-base font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-blue-600">
                    {currency}
                    {grandTotal}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl mt-6 transition shadow"
                onClick={() => navigate("/placeorder")}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
