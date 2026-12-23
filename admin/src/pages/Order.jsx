import axios from "axios";
import { url, url1 } from "../admin_assets/assets";
import { useState, useEffect, useCallback } from "react";
import { getImageUrl } from "../utils/imageHelper";
import { toast } from "react-toastify";

function Order() {
  const [orderData, setOrderData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);

  const currentUserRole = (() => {
    try {
      const saved = localStorage.getItem("admin_user");
      return saved ? JSON.parse(saved)?.role : "";
    } catch {
      return "";
    }
  })();
  const isAdmin = currentUserRole === "admin";

  const normalizeStatus = (s) => {
    if (!s) return "order placed";
    const lower = s.toLowerCase();
    if (lower === "placed order" || lower === "order placed") return "order placed";
    if (lower === "packing") return "packing";
    if (lower === "shipped") return "shipped";
    if (lower === "out for delivery") return "out for delivery";
    if (lower === "delivered" || lower === "deliverd") return "delivered";
    return lower;
  };

  const getOrderData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (token) {
        const response = await axios.get(`${url}/api/order/listorders`, {
          headers: { token },
        });
        if (response.data && response.data.orders) {
          const temp = [];
          response.data.orders.forEach((order) => {
            if (Array.isArray(order.items)) {
              order.items.forEach((item) => {
                const itemInfo = structuredClone(order);
                itemInfo.image = item.image?.[0] || item.image || "";
                itemInfo.name = item.name;
                itemInfo.size = item.size;
                itemInfo.quantity = item.quantity;
                itemInfo.price = item.price;
                temp.push(itemInfo);
              });
            }
          });
          setOrderData(temp.reverse());
        } else {
          toast.error(response.data?.message || "Failed to load orders");
        }
      }
    } catch (error) {
      console.error("Get orders error:", error);
      toast.error("Error loading orders");
    } finally {
      setLoading(false);
    }
  }, []);

  const updateStatus = async (status, orderId) => {
    if (!orderId) {
      toast.error("Order ID is missing");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      let response;
      try {
        response = await axios.put(
          `${url}/api/order/updatestatus`,
          { orderId, status },
          { headers: { token } }
        );
      } catch {
        // Fallback to POST if needed
        response = await axios.post(
          `${url}/api/order/updatestatus`,
          { orderId, status },
          { headers: { token } }
        );
      }

      if (response && response.data && response.data.success) {
        toast.success(`Status updated to: ${status}`);
        setOrderData((prev) =>
          prev.map((item) =>
            item._id === orderId ? { ...item, status } : item
          )
        );
      } else {
        toast.error(response?.data?.message || "Failed to update status");
      }
    } catch (error) {
      console.error("Update status error:", error);
      toast.error(error.response?.data?.message || "Error updating order status");
    }
  };

  const confirmPaymentByAdmin = async (orderId) => {
    if (!orderId) return;
    try {
      setConfirmingOrderId(orderId);
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${url}/api/order/confirmpayment`,
        { orderId },
        { headers: { token } }
      );
      if (response.data?.success && response.data?.order) {
        const updated = response.data.order;
        toast.success(
          response.data.message || "Payment confirmed and buyer & sellers notified"
        );
        setOrderData((prev) =>
          prev.map((item) =>
            item._id === orderId
              ? {
                  ...item,
                  payment: updated.payment,
                  transactionRef: updated.transactionRef,
                  paymentConfirmedByAdmin: updated.paymentConfirmedByAdmin,
                }
              : item
          )
        );
      } else {
        toast.error(response.data?.message || "Failed to confirm payment");
      }
    } catch (error) {
      console.error("Confirm payment error:", error);
      toast.error(error.response?.data?.message || "Error confirming payment");
    } finally {
      setConfirmingOrderId(null);
    }
  };

  useEffect(() => {
    getOrderData();
  }, [getOrderData]);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-gray-200 gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Orders Management</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Total Order Items: <span className="font-semibold text-gray-800">{orderData.length}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={getOrderData}
          className="self-start sm:self-auto text-xs border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-gray-700 font-medium transition"
        >
          Refresh Orders
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">Loading order records...</div>
      ) : orderData.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-gray-500">No orders placed yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orderData.map((order, index) => {
            const imageUrl = getImageUrl(order.image, url1);
            const dateStr = order.date ? new Date(order.date).toLocaleDateString() : new Date().toLocaleDateString();

            return (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
              >
                {/* Product & Item Details */}
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-20 h-24 rounded-lg bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                    <img
                      src={imageUrl}
                      alt={order.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base line-clamp-1">
                      {order.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-600">
                      <span className="font-bold text-gray-900">₹{order.price}</span>
                      <span>Qty: {order.quantity}</span>
                      <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">
                        Size: {order.size}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">Date: {dateStr}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-gray-500">Method: {order.paymentMethod}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.payment
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {order.payment ? "Paid" : "Pending"}
                      </span>
                      {order.paymentConfirmedByAdmin && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-700">
                          Admin Confirmed
                        </span>
                      )}
                    </div>
                    {order.transactionRef && (
                      <div className="text-[11px] text-gray-500 font-mono">
                        Txn Ref: {order.transactionRef}
                      </div>
                    )}
                  </div>
                </div>

                {/* Customer Address */}
                {order.address && (
                  <div className="text-xs sm:text-sm text-gray-600 border-l border-gray-200 pl-4 space-y-1 max-w-xs">
                    <div className="font-semibold text-gray-900">
                      {order.address.firstname} {order.address.lastname}
                    </div>
                    <div className="text-gray-500 text-xs">{order.address.email}</div>
                    <div className="text-gray-600 text-xs">
                      {order.address.street}, {order.address.city}, {order.address.state} - {order.address.zipcode}
                    </div>
                    <div className="text-gray-600 text-xs">Phone: {order.address.phone}</div>
                  </div>
                )}

                {/* Order Status Controller */}
                <div className="w-full lg:w-auto flex flex-row lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 pt-3 lg:pt-0 gap-3">
                  <span className="text-xs text-gray-500 font-semibold uppercase">Status:</span>
                  <select
                    className="border border-gray-300 bg-white px-3 py-2 text-sm font-medium rounded-lg outline-none focus:border-blue-500 shadow-sm transition cursor-pointer capitalize"
                    value={normalizeStatus(order.status)}
                    onChange={(e) => updateStatus(e.target.value, order._id)}
                  >
                    <option value="order placed">Order Placed</option>
                    <option value="packing">Packing</option>
                    <option value="shipped">Shipped</option>
                    <option value="out for delivery">Out for Delivery</option>
                    <option value="delivered">Delivered</option>
                  </select>
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={confirmingOrderId === order._id}
                      onClick={() => confirmPaymentByAdmin(order._id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition"
                    >
                      {confirmingOrderId === order._id
                        ? "Confirming..."
                        : order.paymentConfirmedByAdmin
                        ? "Resend Payment Confirmation"
                        : "Confirm & Notify Payment"}
                    </button>
                  )}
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
