import { useContext, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { assets } from "../../assets/assets";
import { ShopContext } from "../contextStore/ShopContext";

function Navbar() {
  const { setShowSearch, getCart, navigate, token, setToken, setCartItems, user, setUser } = useContext(ShopContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    if (setUser) setUser(null);
    if (setCartItems) setCartItems({});
    setProfileDropdownOpen(false);
    navigate("/login");
  };

  const navLinkStyle = ({ isActive }) =>
    `block py-2 px-3 text-sm font-medium transition duration-150 ${
      isActive
        ? "text-blue-600 font-bold border-b-2 border-blue-600 md:border-b-2"
        : "text-gray-700 hover:text-blue-600"
    }`;

  const mobileNavLinkStyle = ({ isActive }) =>
    `block py-2.5 px-4 text-base font-medium rounded-md transition duration-150 ${
      isActive ? "bg-blue-50 text-blue-600 font-bold" : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold tracking-tight text-blue-600">
              CloThe<span className="text-gray-900">OnL</span>
            </span>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6">
            <NavLink to="/" className={navLinkStyle}>
              Home
            </NavLink>
            <NavLink to="/collection" className={navLinkStyle}>
              Collection
            </NavLink>
            <NavLink to="/about" className={navLinkStyle}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkStyle}>
              Contact
            </NavLink>
            <NavLink to="/clothe-warping" className={navLinkStyle}>
              Virtual Try-On
            </NavLink>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center space-x-4">
            {/* Search Icon */}
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              className="p-1.5 text-gray-600 hover:text-gray-900 focus:outline-none transition"
              aria-label="Search"
            >
              <img src={assets.search_icon} alt="Search" className="w-5 h-5 object-contain" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (token) {
                    setProfileDropdownOpen((prev) => !prev);
                  } else {
                    navigate("/login");
                  }
                }}
                className="p-1.5 text-gray-600 hover:text-gray-900 focus:outline-none transition"
                aria-label="Profile"
              >
                <img src={assets.profile_icon} alt="Profile" className="w-5 h-5 object-contain" />
              </button>

              {token && profileDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileDropdownOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-lg shadow-xl py-2 z-20">
                    {user && (
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-900 truncate">{user.name}</p>
                        <span className="inline-block mt-0.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {user.role || "user"}
                        </span>
                      </div>
                    )}
                    <Link
                      to="/myprofile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/order"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Cart Icon */}
            <Link to="/cart" className="relative p-1.5 text-gray-600 hover:text-gray-900 transition">
              <img src={assets.cart_icon} alt="Cart" className="w-5 h-5 object-contain" />
              {getCart() > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {getCart()}
                </span>
              )}
            </Link>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-1.5 text-gray-600 hover:text-gray-900 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <img src={assets.cross_icon} alt="Close" className="w-5 h-5 object-contain" />
              ) : (
                <img src={assets.menu_icon} alt="Menu" className="w-6 h-6 object-contain" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-3 space-y-1 bg-white">
            <NavLink
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkStyle}
            >
              Home
            </NavLink>
            <NavLink
              to="/collection"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkStyle}
            >
              Collection
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkStyle}
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkStyle}
            >
              Contact
            </NavLink>
            <NavLink
              to="/clothe-warping"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkStyle}
            >
              Virtual Try-On
            </NavLink>

            {token ? (
              <div className="border-t border-gray-100 pt-2 mt-2">
                <Link
                  to="/myprofile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 px-4 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                >
                  My Profile
                </Link>
                <Link
                  to="/order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 px-4 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
                >
                  My Orders
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left py-2.5 px-4 text-base font-medium text-red-600 hover:bg-red-50 rounded-md"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="border-t border-gray-100 pt-2 mt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 px-4 text-base font-medium text-blue-600 hover:bg-blue-50 rounded-md"
                >
                  Sign In / Register
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
