import PropTypes from "prop-types";
import axios from "axios";
import { useState } from "react";
import { url, assets } from "../admin_assets/assets";
import { toast } from "react-toastify";

function Login({ setToken, setUser }) {
  const [data, setData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const onChangeHandle = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandle = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await axios.post(`${url}/api/user/login`, data);
      if (response.data && response.data.success) {
        const user = response.data.user;
        const role = user?.role || "user";
        if (role !== "admin" && role !== "manager") {
          toast.error("Access denied. Admin or Manager role required.");
          return;
        }
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("admin_user", JSON.stringify(user));
        setToken(response.data.token);
        setUser(user);
        toast.success(`Welcome, ${role === "admin" ? "Admin" : "Manager"}!`);
      } else {
        toast.error(response.data.message || "Invalid Credentials");
      }
    } catch (error) {
      console.error("Admin login error:", error);
      toast.error(error.response?.data?.message || "Failed to sign in. Please verify your connection.");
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
              alt="Admin Logo"
              className="w-8 h-8 object-contain brightness-0 invert"
            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">CloTheOnL Portal</h1>
          <p className="text-xs text-gray-500 mt-1">Admin &amp; Manager Dashboard</p>
        </div>

        <form className="space-y-4" onSubmit={onSubmitHandle}>
          <div>
            <label
              htmlFor="email"
              className="block mb-1.5 text-xs font-semibold text-gray-700"
            >
              Email Address
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={data.email}
              onChange={onChangeHandle}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 transition"
              placeholder="admin@example.com"
              required
            />
          </div>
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
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 transition"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-xl text-sm px-5 py-2.5 text-center transition shadow disabled:bg-gray-400 mt-2"
          >
            {loading ? "Authenticating..." : "Sign In to Portal"}
          </button>
        </form>
      </div>
    </section>
  );
}

Login.propTypes = {
  setToken: PropTypes.func.isRequired,
  setUser: PropTypes.func.isRequired,
};

export default Login;
