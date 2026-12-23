import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { url } from "../admin_assets/assets";
import { toast } from "react-toastify";

function Profile({ token, user, setUser }) {
  const [info, setInfo] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setInfo({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
    });
  }, [user]);

  const role = user?.role || "seller";
  const isSeller = role === "seller";

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    try {
      setSavingInfo(true);
      const payload = isSeller
        ? { name: info.name, address: info.address }
        : info;
      const response = await axios.put(`${url}/api/user/update`, payload, {
        headers: { token },
      });
      if (response.data?.success) {
        toast.success("Profile information updated");
        if (response.data.user) {
          setUser(response.data.user);
          localStorage.setItem("admin_user", JSON.stringify(response.data.user));
        }
      } else {
        toast.error(response.data?.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingInfo(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }
    try {
      setSavingPassword(true);
      const response = await axios.put(
        `${url}/api/user/update`,
        {
          currentPassword: passwords.currentPassword,
          password: passwords.newPassword,
        },
        { headers: { token } }
      );
      if (response.data?.success) {
        toast.success("Password updated successfully");
        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(response.data?.message || "Failed to update password");
      }
    } catch (error) {
      console.error("Update password error:", error);
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Profile Header Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xl flex items-center justify-center flex-shrink-0">
          {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">
              {user?.name || "Seller"}
            </h2>
            <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {role}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
        </div>
      </div>

      {/* Update Profile Information */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-1">
          Profile Information
        </h3>
        <p className="text-xs text-gray-500 mb-5">
          {isSeller
            ? "Update your name and business address (email and mobile number cannot be changed)"
            : "Update your name, email, phone number, and business address"}
        </p>

        <form onSubmit={handleInfoSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Full Name / Store Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={info.name}
                onChange={(e) => setInfo({ ...info, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={info.email}
                onChange={(e) => setInfo({ ...info, email: e.target.value })}
                disabled={isSeller}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={info.phone}
              onChange={(e) => setInfo({ ...info, phone: e.target.value })}
              disabled={isSeller}
              placeholder="+91 9876543210"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label
              htmlFor="profile-address"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Business / Pickup Address
            </label>
            <textarea
              id="profile-address"
              rows={2}
              value={info.address}
              onChange={(e) => setInfo({ ...info, address: e.target.value })}
              placeholder="Street, City, State, PIN"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingInfo}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow disabled:bg-gray-400"
          >
            {savingInfo ? "Saving..." : "Save Information"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-1">
          Change Password
        </h3>
        <p className="text-xs text-gray-500 mb-5">
          Use a strong password of at least 8 characters
        </p>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                minLength={8}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                placeholder="Min 8 characters"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                minLength={8}
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirmPassword: e.target.value })
                }
                placeholder="Re-enter new password"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="bg-gray-900 hover:bg-black text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow disabled:bg-gray-400"
          >
            {savingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

Profile.propTypes = {
  token: PropTypes.string.isRequired,
  user: PropTypes.object,
  setUser: PropTypes.func.isRequired,
};

export default Profile;
