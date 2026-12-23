import { useEffect } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { assets } from "../admin_assets/assets";

function Logout({ onLogout }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("admin_user");
    }
  }, [onLogout]);

  return (
    <section className="bg-gray-50 min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 text-center">
        <div className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center mx-auto mb-4">
          <img
            src={assets.logo || "https://flowbite.s3.amazonaws.com/blocks/marketing-ui/logo.svg"}
            alt="Portal Logo"
            className="w-8 h-8 object-contain brightness-0 invert"
          />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Signed Out</h1>
        <p className="text-sm text-gray-500 mt-2 mb-6">
          You have been safely logged out of the CloTheOnL Seller &amp; Admin Portal.
        </p>
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-xl text-sm px-5 py-2.5 text-center transition shadow"
        >
          Sign In Again
        </button>
      </div>
    </section>
  );
}

Logout.propTypes = {
  onLogout: PropTypes.func,
};

export default Logout;
