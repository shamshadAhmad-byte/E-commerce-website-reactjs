import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { url } from "../admin_assets/assets";
import { toast } from "react-toastify";

const ROLE_STYLES = {
  admin: "bg-blue-100 text-blue-800 border-blue-200",
  seller: "bg-emerald-100 text-emerald-800 border-emerald-200",
  user: "bg-gray-100 text-gray-700 border-gray-200",
};

function Users({ token, currentUserId }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${url}/api/user/users`, {
        headers: { token },
      });
      if (response.data.success) {
        setUsers(response.data.users || []);
      } else {
        toast.error(response.data.message || "Failed to load users");
      }
    } catch (error) {
      console.error("Fetch users error:", error);
      toast.error(error.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      const response = await axios.put(
        `${url}/api/user/users/${userId}/role`,
        { role: newRole },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success("User role updated");
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
      } else {
        toast.error(response.data.message || "Failed to update role");
      }
    } catch (error) {
      console.error("Update role error:", error);
      toast.error(error.response?.data?.message || "Failed to update role");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      setUpdatingId(userId);
      const response = await axios.delete(`${url}/api/user/users/${userId}`, {
        headers: { token },
      });
      if (response.data.success) {
        toast.success("User deleted");
        setUsers((prev) => prev.filter((u) => u._id !== userId));
      } else {
        toast.error(response.data.message || "Failed to delete user");
      }
    } catch (error) {
      console.error("Delete user error:", error);
      toast.error(error.response?.data?.message || "Failed to delete user");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-gray-500">
        Loading users...
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Users &amp; Roles</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage user accounts and assign roles (User, Seller, Admin)
          </p>
        </div>
        <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full self-start sm:self-auto">
          Total Users: {users.length}
        </span>
      </div>

      {users.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">No users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">
                <th className="py-3 px-3">Name</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-3">Current Role</th>
                <th className="py-3 px-3">Change Role</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {users.map((u) => {
                const isSelf = u._id === currentUserId;
                const role = u.role || "user";
                return (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="py-3 px-3 font-medium text-gray-900">
                      {u.name}{" "}
                      {isSelf && (
                        <span className="ml-1 text-[10px] font-semibold bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded">
                          You
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-600">{u.email}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                          ROLE_STYLES[role] || ROLE_STYLES.user
                        }`}
                      >
                        {role}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {role === "admin" ? (
                        <span className="text-xs font-medium text-gray-500">
                          Admin (Locked)
                        </span>
                      ) : (
                        <select
                          value={role}
                          disabled={updatingId === u._id || isSelf}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                          <option value="user">User</option>
                          <option value="seller">Seller</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        disabled={updatingId === u._id || isSelf}
                        onClick={() => handleDeleteUser(u._id, u.name)}
                        className="text-xs font-medium text-red-600 hover:text-red-800 disabled:text-gray-300 disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

Users.propTypes = {
  token: PropTypes.string.isRequired,
  currentUserId: PropTypes.string,
};

export default Users;
