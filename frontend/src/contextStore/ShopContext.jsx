import { createContext, useEffect, useState, useCallback, useRef } from "react";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { products as defaultProducts } from "../../assets/assets";
import { subscribeToPaymentNotifications } from "../utils/paymentNotifications";

/* eslint-disable-next-line react-refresh/only-export-components */
export const ShopContext = createContext();

const ShopContextProvider = ({ children }) => {
  const [products, setProducts] = useState(defaultProducts || []);
  const currency = "₹";
  const [showPara, setShowPara] = useState(false);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState({});
  const [selectClothe, setSelectClothe] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const notifiedOrdersRef = useRef(new Set());
  const normalizeEnvUrl = (value, fallback) => {
    const raw = (value || fallback || "").trim();
    if (!raw) return fallback;
    return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  };
  const url = normalizeEnvUrl(import.meta.env.VITE_API_URL, "http://localhost:8000");
  const url1 = normalizeEnvUrl(
    import.meta.env.VITE_PRODUCT_URL || import.meta.env.VITE_API_URL,
    "http://localhost:8002"
  );
  const navigate = useNavigate();

  const addCartData = async (itemId, size) => {
    if (!token) {
      toast.warn("Please login first to add items to your cart");
      navigate("/login");
      return;
    }
    if (!size) {
      toast.error("Please select a size");
      return;
    }
    const cartData = structuredClone(cartItems);
    if (cartData[itemId]) {
      if (cartData[itemId][size] > 0) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }
    setCartItems(cartData);
    toast.success("Item added to cart");

    try {
      const response = await axios.post(
        `${url}/api/user/cart/addcart`,
        { itemId, size },
        { headers: { token } }
      );
      if (!response.data.success) {
        toast.error(response.data.message || "Failed to update cart online");
      }
    } catch (error) {
      console.error("Add cart error:", error.message);
    }
  };

  const getCart = () => {
    if (!token) return 0;
    let totalCount = 0;
    for (const itemId in cartItems) {
      for (const item in cartItems[itemId]) {
        totalCount += cartItems[itemId][item] || 0;
      }
    }
    return totalCount;
  };

  const updateQuantity = async (itemId, size, quantity) => {
    if (!token) {
      toast.warn("Please login to manage your cart");
      navigate("/login");
      return;
    }
    const cartData = structuredClone(cartItems);
    if (!cartData[itemId]) cartData[itemId] = {};
    cartData[itemId][size] = quantity;
    setCartItems(cartData);

    if (quantity === 0) {
      try {
        const response = await axios.delete(
          `${url}/api/user/cart/deletecart`,
          {
            headers: { token },
            data: { itemId, size },
          }
        );
        if (!response.data.success) {
          toast.error(response.data.message || "Failed to delete item");
        }
      } catch (error) {
        console.error("Delete cart error:", error);
      }
    } else {
      try {
        const response = await axios.put(
          `${url}/api/user/cart/updatecart`,
          { itemId, size, quantity },
          { headers: { token } }
        );
        if (!response.data.success) {
          toast.error(response.data.message || "Failed to update quantity");
        }
      } catch (error) {
        console.error("Update cart error:", error);
      }
    }
  };

  const getAmount = () => {
    let total = 0;
    try {
      for (const itemId in cartItems) {
        const productData = products.find((product) => product._id === itemId);
        if (!productData) continue;
        for (const item in cartItems[itemId]) {
          const qty = cartItems[itemId][item];
          if (qty > 0) {
            total += (productData.price || 0) * qty;
          }
        }
      }
      return total;
    } catch (error) {
      console.error("Error calculating total amount:", error);
      return 0;
    }
  };

  const getProductData = useCallback(async () => {
    try {
      const response = await axios.get(`${url}/api/product/clothes/listclothe`);
      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.clothe) &&
        response.data.clothe.length > 0
      ) {
        setProducts(response.data.clothe);
      } else {
        setProducts((prev) => (prev && prev.length > 0 ? prev : defaultProducts));
      }
    } catch (error) {
      console.warn("Backend product service unavailable, using catalog:", error.message);
      setProducts((prev) => (prev && prev.length > 0 ? prev : defaultProducts));
    }
  }, [url]);

  const getCartData = useCallback(async (token1) => {
    try {
      const response = await axios.get(
        `${url}/api/user/cart/getcart`,
        { headers: { token: token1 } }
      );
      if (response.data.success && response.data.cartData) {
        setCartItems(response.data.cartData);
      }
    } catch (error) {
      console.error("Get cart error:", error);
    }
  }, [url]);

  const getUserProfile = useCallback(async (authToken) => {
    try {
      const response = await axios.get(`${url}/api/user/get`, {
        headers: { token: authToken },
      });
      if (response.data?.success && response.data?.user) {
        setUser(response.data.user);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        setToken("");
        setUser(null);
      }
    }
  }, [url]);

  useEffect(() => {
    getProductData();
  }, [getProductData]);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      getCartData(storedToken);
      getUserProfile(storedToken);
    } else {
      setCartItems({});
      setUser(null);
    }
  }, [token, getCartData, getUserProfile]);

  const markOrderNotified = useCallback((orderId, source = "stripe_webhook") => {
    if (!orderId) return false;
    const key = `${String(orderId)}:${source}`;
    if (notifiedOrdersRef.current.has(key)) return false;
    notifiedOrdersRef.current.add(key);
    return true;
  }, []);

  useEffect(() => {
    if (!token) return undefined;

    const controller = new AbortController();
    let reconnectTimer = null;
    let isActive = true;

    const connect = async () => {
      await subscribeToPaymentNotifications({
        url,
        token,
        signal: controller.signal,
        onPaymentCompleted: (data) => {
          const source = data?.source || "stripe_webhook";
          if (markOrderNotified(data?.orderId, source)) {
            setCartItems({});
            toast.success(data?.message || "Your payment is successfully completed.");
          }
        },
        onError: () => {
          if (isActive && !controller.signal.aborted) {
            reconnectTimer = setTimeout(connect, 5000);
          }
        },
      });
      if (isActive && !controller.signal.aborted) {
        reconnectTimer = setTimeout(connect, 5000);
      }
    };

    connect();

    return () => {
      isActive = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      controller.abort();
    };
  }, [token, url, markOrderNotified]);

  const contextValue = {
    products,
    currency,
    showPara,
    setShowPara,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    addCartData,
    cartItems,
    setCartItems,
    getCart,
    updateQuantity,
    getAmount,
    url,
    url1,
    navigate,
    token,
    setToken,
    user,
    setUser,
    userRole: user?.role || "",
    selectClothe,
    setSelectClothe,
    getProductData,
    markOrderNotified,
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {children}
    </ShopContext.Provider>
  );
};

ShopContextProvider.propTypes = {
  children: PropTypes.node,
};

export default ShopContextProvider;
