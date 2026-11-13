import { useContext, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { ShopContext } from "../contextStore/ShopContext";
import { toast } from "react-toastify";
import axios from "axios";

function Verify() {
  const { url, token, setCartItems, navigate } = useContext(ShopContext);
  const [searchParams] = useSearchParams();
  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");

  const verifyPayment = useCallback(async () => {
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      const response = await axios.post(
        `${url}/api/order/verifyorder`,
        { success, orderId },
        { headers: { token } }
      );

      if (response.data && response.data.success) {
        setCartItems({});
        toast.success("Payment verified successfully!");
        navigate("/order");
      } else {
        toast.error("Payment failed or cancelled.");
        navigate("/cart");
      }
    } catch (error) {
      console.error("Verification error:", error);
      toast.error("Error occurred while verifying payment.");
      navigate("/cart");
    }
  }, [token, success, orderId, url, setCartItems, navigate]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-700 font-medium text-lg">Verifying your payment, please wait...</p>
    </div>
  );
}

export default Verify;
