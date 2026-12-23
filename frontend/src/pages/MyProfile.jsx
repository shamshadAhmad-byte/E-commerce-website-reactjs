import { useContext, useEffect, useState, useCallback } from "react";
import { ShopContext } from "../contextStore/ShopContext";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";

function MyProfile() {
  const { url, token, setToken, setCartItems } = useContext(ShopContext);
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchProfile = useCallback(async () => {
    if (!token) {
      setLoading(false);
      navigate("/login");
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get(`${url}/api/user/get`, {
        headers: { token },
      });
      if (response.data && response.data.success && response.data.user) {
        setUser(response.data.user);
        setFormData({
          name: response.data.user.name || "",
          email: response.data.user.email || "",
          password: "",
        });
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    } finally {
      setLoading(false);
    }
  }, [token, url, navigate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const updatePayload = {};
      if (formData.name) updatePayload.name = formData.name;
      if (formData.email) updatePayload.email = formData.email;
      if (formData.password) updatePayload.password = formData.password;

      const response = await axios.put(`${url}/api/user/update`, updatePayload, {
        headers: { token },
      });

      if (response.data && response.data.success) {
        toast.success("Profile updated successfully!");
        setIsEditing(false);
        fetchProfile();
      } else {
        toast.error(response.data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error("Failed to update profile");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    if (setCartItems) setCartItems({});
    toast.info("Logged out successfully");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-500">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[65vh]">
      <div className="border-b border-gray-200 pb-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          User Account
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your personal details and view your account activity
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card / Sidebar */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 font-bold text-2xl flex items-center justify-center mb-4">
            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <h2 className="font-bold text-lg text-gray-900">{user?.name || "User"}</h2>
          <p className="text-sm text-gray-500 mb-2">{user?.email || "No email"}</p>
          <span className="inline-block text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 mb-6">
            {user?.role || "user"}
          </span>

          <div className="w-full space-y-2 border-t border-gray-100 pt-4 text-sm font-medium">
            <Link
              to="/order"
              className="block w-full py-2.5 px-4 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 transition"
            >
              My Orders
            </Link>
            <Link
              to="/cart"
              className="block w-full py-2.5 px-4 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 transition"
            >
              My Shopping Cart
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="block w-full py-2.5 px-4 rounded-lg text-red-600 hover:bg-red-50 transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Profile Details & Form */}
        <div className="md:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-100">
            <h3 className="font-bold text-lg text-gray-900">Personal Information</h3>
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="text-sm text-blue-600 hover:underline font-semibold"
            >
              {isEditing ? "Cancel" : "Edit Profile"}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  New Password (leave blank to keep current)
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition shadow text-sm"
              >
                Save Changes
              </button>
            </form>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs text-gray-400 font-medium">Full Name</span>
                  <span className="text-gray-900 font-semibold">{user?.name || "N/A"}</span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 font-medium">Email Address</span>
                  <span className="text-gray-900 font-semibold">{user?.email || "N/A"}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <span className="block text-xs text-gray-400 font-medium mb-1">Account Status</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Active Member
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
