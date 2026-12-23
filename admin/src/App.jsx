import { useEffect, useState, useCallback, useRef } from "react";
import { assets, url } from "./admin_assets/assets";
import { Route, Routes, NavLink, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import Add from "./pages/Add";
import List from "./pages/List";
import Order from "./pages/Order";
import Users from "./pages/Users";
import Profile from "./pages/Profile";
import Logout from "./pages/Logout";
import Login from "./components/Login";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { subscribeToPaymentNotifications } from "./utils/paymentNotifications";

function App() {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const notifiedOrdersRef = useRef(new Set());

  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin_user");
    setToken("");
    setUser(null);
  }, []);

  const handleLogoutClick = () => {
    clearSession();
    navigate("/logout");
  };

  useEffect(() => {
    const verifySession = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${url}/api/user/get`, {
          headers: { token },
        });
        if (res.data?.success && res.data?.user) {
          const role = res.data.user.role || "user";
          if (!["admin", "seller"].includes(role)) {
            toast.error("Access denied. Admin or Seller role required.");
            clearSession();
            return;
          }
          setUser(res.data.user);
          localStorage.setItem("admin_user", JSON.stringify(res.data.user));
        } else {
          clearSession();
        }
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          clearSession();
        }
      }
    };
    verifySession();
  }, [token, clearSession]);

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
          const key = `${data?.orderId || "unknown"}:${data?.source || "stripe_webhook"}`;
          if (!notifiedOrdersRef.current.has(key)) {
            notifiedOrdersRef.current.add(key);
            toast.success(data?.message || "Payment completed.");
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
  }, [token]);

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition duration-200 ${
      isActive
        ? "bg-blue-600 text-white shadow-sm"
        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
    }`;

  if (!token) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="/logout" element={<Logout onLogout={clearSession} />} />
          <Route path="/login" element={<Login setToken={setToken} setUser={setUser} />} />
          <Route path="*" element={<Login setToken={setToken} setUser={setUser} />} />
        </Routes>
      </>
    );
  }

  const role = user?.role || "seller";
  const isAdmin = role === "admin";
  const roleBadgeClass =
    role === "admin"
      ? "bg-blue-100 text-blue-800"
      : "bg-emerald-100 text-emerald-800";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
              aria-label="Toggle Navigation"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-blue-600">
                CloThe<span className="text-gray-900">OnL</span>
              </span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ml-1 ${roleBadgeClass}`}
              >
                {role} Panel
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user?.name && (
              <NavLink
                to="/profile"
                className="hidden sm:inline text-xs text-gray-700 hover:text-blue-600 font-medium transition"
              >
                {user.name}
              </NavLink>
            )}
            <button
              onClick={handleLogoutClick}
              className="bg-gray-900 hover:bg-black text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-xl transition shadow"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-gray-200 px-4 py-3 bg-white space-y-1">
            <NavLink
              to="/add"
              onClick={() => setMobileNavOpen(false)}
              className={navItemClass}
            >
              <img src={assets.add_icon} alt="Add" className="w-5 h-5 object-contain" />
              <span>Add Items</span>
            </NavLink>
            <NavLink
              to="/list"
              onClick={() => setMobileNavOpen(false)}
              className={navItemClass}
            >
              <img src={assets.parcel_icon} alt="List" className="w-5 h-5 object-contain" />
              <span>List Items</span>
            </NavLink>
            <NavLink
              to="/order"
              onClick={() => setMobileNavOpen(false)}
              className={navItemClass}
            >
              <img src={assets.order_icon} alt="Order" className="w-5 h-5 object-contain" />
              <span>Orders</span>
            </NavLink>
            <NavLink
              to="/profile"
              onClick={() => setMobileNavOpen(false)}
              className={navItemClass}
            >
              <span className="w-5 h-5 flex items-center justify-center font-bold text-xs">
                👤
              </span>
              <span>Profile</span>
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/users"
                onClick={() => setMobileNavOpen(false)}
                className={navItemClass}
              >
                <span className="w-5 h-5 flex items-center justify-center font-bold text-xs">
                  👥
                </span>
                <span>Users &amp; Roles</span>
              </NavLink>
            )}
          </div>
        )}
      </header>

      {/* Main Layout Body */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row gap-6 flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="bg-white border border-gray-200 rounded-2xl p-3 shadow-sm sticky top-24 space-y-2">
            <NavLink to="/add" className={navItemClass}>
              <img src={assets.add_icon} alt="Add" className="w-5 h-5 object-contain" />
              <span>Add Items</span>
            </NavLink>
            <NavLink to="/list" className={navItemClass}>
              <img src={assets.parcel_icon} alt="List" className="w-5 h-5 object-contain" />
              <span>List Items</span>
            </NavLink>
            <NavLink to="/order" className={navItemClass}>
              <img src={assets.order_icon} alt="Order" className="w-5 h-5 object-contain" />
              <span>Orders</span>
            </NavLink>
            <NavLink to="/profile" className={navItemClass}>
              <span className="w-5 h-5 flex items-center justify-center font-bold text-xs">
                👤
              </span>
              <span>Profile</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/users" className={navItemClass}>
                <span className="w-5 h-5 flex items-center justify-center font-bold text-xs">
                  👥
                </span>
                <span>Users &amp; Roles</span>
              </NavLink>
            )}
          </div>
        </aside>

        {/* Dynamic Route Content Area */}
        <main className="flex-1 w-full overflow-hidden">
          <Routes>
            <Route path="/" element={<Navigate to="/add" replace />} />
            <Route path="/add" element={<Add />} />
            <Route path="/list" element={<List />} />
            <Route path="/order" element={<Order />} />
            <Route
              path="/users"
              element={
                isAdmin ? (
                  <Users token={token} currentUserId={user?._id} />
                ) : (
                  <Navigate to="/add" replace />
                )
              }
            />
            <Route
              path="/profile"
              element={<Profile token={token} user={user} setUser={setUser} />}
            />
            <Route path="/logout" element={<Logout onLogout={clearSession} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
