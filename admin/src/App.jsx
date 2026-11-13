import { useEffect, useState } from "react";
import { assets } from "./admin_assets/assets";
import { Route, Routes, NavLink, useNavigate, Navigate } from "react-router-dom";
import Add from "./pages/Add";
import List from "./pages/List";
import Order from "./pages/Order";
import Login from "./components/Login";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken && storedToken !== token) {
      setToken(storedToken);
    }
  }, [token]);

  const onLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    navigate("/");
  };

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
        <Login setToken={setToken} />
      </>
    );
  }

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
              <span className="bg-blue-100 text-blue-800 text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ml-1">
                Admin Panel
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onLogout}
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
          </div>
        </aside>

        {/* Dynamic Route Content Area */}
        <main className="flex-1 w-full overflow-hidden">
          <Routes>
            <Route path="/" element={<Navigate to="/add" replace />} />
            <Route path="/add" element={<Add />} />
            <Route path="/list" element={<List />} />
            <Route path="/order" element={<Order />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
