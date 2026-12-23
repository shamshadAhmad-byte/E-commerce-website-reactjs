import PropTypes from "prop-types";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { url, assets } from "../admin_assets/assets";
import { toast } from "react-toastify";

const PORTAL_ROLES = ["admin", "seller"];

function Login({ setToken, setUser }) {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("seller");
  const [mode, setMode] = useState("signin"); // 'signin' or 'signup' (signup for seller only)
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const isSellerSignup = selectedRole === "seller" && mode === "signup";

  const handleRoleTabClick = (roleOption) => {
    setSelectedRole(roleOption);
    if (roleOption !== "seller") {
      setMode("signin");
    }
  };

  const onChangeHandle = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandle = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (isSellerSignup) {
        const response = await axios.post(`${url}/api/user/seller/register`, {
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          password: data.password,
        });
        if (response.data && response.data.success) {
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("admin_user", JSON.stringify(response.data.user));
          setToken(response.data.token);
          setUser(response.data.user);
          toast.success("Seller account created! Welcome!");
          navigate("/add");
        } else {
          toast.error(response.data?.message || "Failed to register seller");
        }
        return;
      }

      const response = await axios.post(`${url}/api/user/login`, {
        email: data.email,
        password: data.password,
      });
      if (response.data && response.data.success) {
        const user = response.data.user;
        const role = user?.role || "user";
        if (!PORTAL_ROLES.includes(role)) {
          toast.error("Access denied. Admin or Seller role required.");
          return;
        }
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("admin_user", JSON.stringify(user));
        setToken(response.data.token);
        setUser(user);
        const label = role.charAt(0).toUpperCase() + role.slice(1);
        toast.success(`Welcome, ${label}!`);
        navigate("/add");
      } else {
        toast.error(response.data.message || "Invalid Credentials");
      }
    } catch (error) {
      console.error("Portal auth error:", error);
      toast.error(error.response?.data?.message || "Failed to authenticate. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gray-50 min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mb-3">
            <img
              src={assets.logo || "https://flowbite.s3.amazonaws.com/blocks/marketing-ui/logo.svg"}
              alt="Portal Logo"
              className="w-8 h-8 object-contain brightness-0 invert"
            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">CloTheOnL Portal</h1>
          <p className="text-xs text-gray-500 mt-1">
            {isSellerSignup
              ? "Create your Seller Account"
              : "Admin & Seller Dashboard"}
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1 rounded-xl mb-5">
          {["seller", "admin"].map((roleOption) => (
            <button
              key={roleOption}
              type="button"
              onClick={() => handleRoleTabClick(roleOption)}
              className={`py-2 text-xs font-semibold rounded-lg capitalize transition ${
                selectedRole === roleOption
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {roleOption}
            </button>
          ))}
        </div>

        <form className="space-y-4" onSubmit={onSubmitHandle}>
          {isSellerSignup && (
            <div>
              <label
                htmlFor="name"
                className="block mb-1.5 text-xs font-semibold text-gray-700"
              >
                Seller Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                value={data.name}
                onChange={onChangeHandle}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 transition"
                placeholder="Your full name or store name"
                required
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block mb-1.5 text-xs font-semibold text-gray-700 capitalize"
            >
              {selectedRole} Email Address
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={data.email}
              onChange={onChangeHandle}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 transition"
              placeholder={`${selectedRole}@example.com`}
              required
            />
          </div>

          {isSellerSignup && (
            <>
              <div>
                <label
                  htmlFor="phone"
                  className="block mb-1.5 text-xs font-semibold text-gray-700"
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  value={data.phone}
                  onChange={onChangeHandle}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 transition"
                  placeholder="+91 9876543210"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="block mb-1.5 text-xs font-semibold text-gray-700"
                >
                  Business / Pickup Address
                </label>
                <textarea
                  name="address"
                  id="address"
                  rows={2}
                  value={data.address}
                  onChange={onChangeHandle}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 transition resize-none"
                  placeholder="Street, City, State, PIN"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="password"
              className="block mb-1.5 text-xs font-semibold text-gray-700"
            >
              Password
            </label>
            <input
              type="password"
              name="password"
              id="password"
              value={data.password}
              onChange={onChangeHandle}
              placeholder={isSellerSignup ? "Min 8 characters" : "••••••••"}
              minLength={isSellerSignup ? 8 : undefined}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-xl text-sm px-5 py-2.5 text-center transition shadow disabled:bg-gray-400 mt-2 capitalize"
          >
            {loading
              ? "Processing..."
              : isSellerSignup
              ? "Create Seller Account"
              : `Sign In as ${selectedRole}`}
          </button>
        </form>

        {/* Seller-only Sign In / Sign Up toggle */}
        {selectedRole === "seller" && (
          <div className="mt-5 text-center text-xs text-gray-600">
            {mode === "signin" ? (
              <p>
                New seller?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Create a Seller Account
                </button>
              </p>
            ) : (
              <p>
                Already have a seller account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

Login.propTypes = {
  setToken: PropTypes.func.isRequired,
  setUser: PropTypes.func.isRequired,
};

export default Login;
