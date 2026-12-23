import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { ShopContext } from "../contextStore/ShopContext";
import axios from "axios";

const HMAC_SECRET = import.meta.env.VITE_HMAC_SECRET || "clotheonl-cod-hmac-secret";

const canonicalStringify = (value) => {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalStringify).join(",") + "]";
  }
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys
      .map((k) => JSON.stringify(k) + ":" + canonicalStringify(value[k]))
      .join(",") +
    "}"
  );
};

const generateHmacSha256 = async (payload) => {
  const encoder = new TextEncoder();
  const key = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(HMAC_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await window.crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(canonicalStringify(payload))
  );
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

function PlaceOrder() {
  const { getAmount, navigate, url, token, cartItems, products, setCartItems, currency } =
    useContext(ShopContext);

  const [address, setAddress] = useState({
    firstname: "",
    lastname: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const [method, setMethod] = useState("COD");
  const [loading, setLoading] = useState(false);

  const onChangeHandle = (event) => {
    const { name, value } = event.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandle = async (event) => {
    event.preventDefault();
    if (!token) {
      toast.warn("Please log in to place an order");
      navigate("/login");
      return;
    }

    const subtotal = getAmount() || 0;
    if (subtotal <= 0) {
      toast.error("Your cart is empty");
      navigate("/cart");
      return;
    }

    try {
      setLoading(true);
      const orderItems = [];
      for (const itemId in cartItems) {
        for (const size in cartItems[itemId]) {
          if (cartItems[itemId][size] > 0) {
            const foundProduct = products.find((p) => p._id === itemId);
            if (foundProduct) {
              const itemInfo = structuredClone(foundProduct);
              itemInfo.size = size;
              itemInfo.quantity = cartItems[itemId][size];
              orderItems.push(itemInfo);
            }
          }
        }
      }

      if (orderItems.length === 0) {
        toast.error("No valid items in cart");
        return;
      }

      if (method === "COD") {
        const orderData = {
          items: orderItems,
          address,
          amount: subtotal + 50,
        };
        const hmacSignature = await generateHmacSha256(orderData);
        const response = await axios.post(
          `${url}/api/order/placeordercod`,
          { ...orderData, hmacSignature },
          { headers: { token } }
        );
        if (response.data.success) {
          setCartItems({});
          toast.success("Order placed successfully!");
          navigate("/order");
        } else {
          toast.error(response.data.message || "Failed to place order");
        }
      } else if (method === "stripe") {
        const signedPayload = {
          items: orderItems,
          address,
          amount: subtotal + 50,
        };
        const hmacSignature = await generateHmacSha256(signedPayload);
        const orderData = {
          ...signedPayload,
          origin: window.location.origin,
        };
        const response = await axios.post(
          `${url}/api/order/placeorderstripe`,
          { orderData, hmacSignature },
          { headers: { token } }
        );
        if (response.data.success && response.data.session_url) {
          window.location.replace(response.data.session_url);
        } else {
          toast.error(response.data.message || "Stripe payment initiation failed");
        }
      }
    } catch (error) {
      console.error("Order placement error:", error);
      toast.error(error.response?.data?.message || "Order placement failed");
    } finally {
      setLoading(false);
    }
  };

  const subtotal = getAmount() || 0;
  const shippingFee = subtotal > 0 ? 50 : 0;
  const totalAmount = subtotal + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <form onSubmit={onSubmitHandle} className="flex flex-col lg:flex-row gap-10">
        {/* Left Side: Delivery Details */}
        <div className="flex-1 space-y-6">
          <div className="border-b border-gray-200 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Delivery Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">First Name</label>
              <input
                type="text"
                name="firstname"
                value={address.firstname}
                onChange={onChangeHandle}
                placeholder="John"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name</label>
              <input
                type="text"
                name="lastname"
                value={address.lastname}
                onChange={onChangeHandle}
                placeholder="Doe"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={address.email}
                onChange={onChangeHandle}
                placeholder="johndoe@example.com"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={address.phone}
                onChange={onChangeHandle}
                placeholder="9876543210"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Street Address</label>
            <input
              type="text"
              name="street"
              value={address.street}
              onChange={onChangeHandle}
              placeholder="123 Main Street, Apt 4B"
              required
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
              <input
                type="text"
                name="city"
                value={address.city}
                onChange={onChangeHandle}
                placeholder="Mumbai"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">State</label>
              <input
                type="text"
                name="state"
                value={address.state}
                onChange={onChangeHandle}
                placeholder="Maharashtra"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Zip Code</label>
              <input
                type="text"
                name="zipcode"
                value={address.zipcode}
                onChange={onChangeHandle}
                placeholder="400001"
                required
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Country</label>
            <input
              type="text"
              name="country"
              value={address.country}
              onChange={onChangeHandle}
              placeholder="India"
              required
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Right Side: Totals & Payment Method */}
        <div className="w-full lg:w-96 flex-shrink-0 space-y-6">
          {/* Order Summary Box */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
              Cart Totals
            </h3>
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
                  {totalAmount}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
              Payment Method
            </h3>
            <div className="space-y-3">
              <label
                onClick={() => setMethod("COD")}
                className={`flex items-center justify-between p-3.5 rounded-lg border-2 cursor-pointer transition ${
                  method === "COD"
                    ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold"
                    : "border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      method === "COD" ? "border-blue-600" : "border-gray-400"
                    }`}
                  >
                    {method === "COD" && (
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    )}
                  </span>
                  <span>Cash on Delivery</span>
                </div>
                <span className="text-xs bg-gray-200 text-gray-800 px-2 py-0.5 rounded">COD</span>
              </label>

              <label
                onClick={() => setMethod("stripe")}
                className={`flex items-center justify-between p-3.5 rounded-lg border-2 cursor-pointer transition ${
                  method === "stripe"
                    ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold"
                    : "border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      method === "stripe" ? "border-blue-600" : "border-gray-400"
                    }`}
                  >
                    {method === "stripe" && (
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    )}
                  </span>
                  <span>Stripe Payment</span>
                </div>
                <span className="text-xs font-bold text-indigo-600">STRIPE</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 hover:bg-black text-white font-medium py-3 px-6 rounded-xl mt-6 transition shadow disabled:bg-gray-400"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default PlaceOrder;
