import { useContext, useEffect, useState, useCallback } from "react";
import { ShopContext } from "../contextStore/ShopContext";
import { Link } from "react-router-dom";
import axios from "axios";
import { getImageUrl } from "../utils/imageHelper";

function Order() {
  const { url, url1, token, currency } = useContext(ShopContext);
  const [itemsOrder, setItemsOrder] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get(`${url}/api/order/userorder`, {
        headers: { token },
      });
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        const temp = [];
        response.data.data.forEach((order) => {
          if (Array.isArray(order.items)) {
            order.items.forEach((item) => {
              temp.push({
                ...item,
                orderId: order._id,
                status: order.status || "Order Placed",
                payment: order.payment,
                paymentMethod: order.paymentMethod,
                transactionRef: order.transactionRef || "",
                paymentConfirmedByAdmin: Boolean(order.paymentConfirmedByAdmin),
                date: order.date || Date.now(),
              });
            });
          }
        });
        setItemsOrder(temp.reverse());
      }
    } catch (error) {
      console.error("Fetch orders error:", error);
    } finally {
      setLoading(false);
    }
  }, [token, url]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[60vh]">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          My Orders
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Track and view your previous orders and shipment status
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">Loading your orders...</div>
      ) : itemsOrder.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
          <p className="text-gray-600 text-lg mb-4">You haven&apos;t placed any orders yet.</p>
          <Link
            to="/collection"
            className="inline-block bg-blue-600 text-white font-medium px-6 py-2.5 rounded-lg hover:bg-blue-700 transition"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {itemsOrder.map((item, index) => {
            const imageUrl = getImageUrl(item.image, url1);
            const dateStr = item.date ? new Date(item.date).toLocaleDateString() : "Recent";

            return (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                {/* Product Info */}
                <div className="flex items-center gap-4">
                  <div className="w-20 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                    <img
                      src={imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base line-clamp-1">
                      {item.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-gray-600 mt-1.5">
                      <span className="font-bold text-gray-900">
                        {currency}
                        {item.price}
                      </span>
                      <span>Quantity: {item.quantity}</span>
                      <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">
                        Size: {item.size}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Ordered on: {dateStr}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          item.payment
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {item.payment ? "Paid" : "Payment Pending"}
                      </span>
                      {item.paymentConfirmedByAdmin && (
                        <span className="px-2 py-0.5 rounded font-semibold bg-blue-100 text-blue-700">
                          Admin Confirmed
                        </span>
                      )}
                      {item.transactionRef && (
                        <span className="text-gray-500 font-mono text-[11px]">
                          Ref: {item.transactionRef}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-sm font-medium capitalize text-gray-700">
                      {item.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={fetchOrder}
                    className="border border-gray-300 hover:border-gray-400 text-gray-700 text-xs sm:text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition"
                  >
                    Track Order
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Order;
