import { useContext, useEffect, useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ShopContext } from "../contextStore/ShopContext";
import { toast } from "react-toastify";
import axios from "axios";
import { subscribeToPaymentNotifications } from "../utils/paymentNotifications";

function Verify() {
  const { url, token, setCartItems, navigate, markOrderNotified } =
    useContext(ShopContext);
  const [searchParams] = useSearchParams();
  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");
  const [statusMessage, setStatusMessage] = useState(
    "Confirming your payment with Stripe, please wait..."
  );

  const finalizeOrderVerification = useCallback(
    async (notificationMessage) => {
      try {
        const response = await axios.post(
          `${url}/api/order/verifyorder`,
          { success, orderId },
          { headers: { token } }
        );

        if (response.data && response.data.success) {
          setCartItems({});
          const message =
            notificationMessage || "Your payment is successfully completed.";
          setStatusMessage(message);
          if (markOrderNotified(orderId, "stripe_webhook")) {
            toast.success(message);
          }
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
    },
    [token, success, orderId, url, setCartItems, navigate, markOrderNotified]
  );

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return undefined;
    }

    if (success !== "true") {
      finalizeOrderVerification();
      return undefined;
    }

    const controller = new AbortController();
    let settled = false;

    const completeOnce = (message) => {
      if (settled) return;
      settled = true;
      clearTimeout(fallbackTimer);
      controller.abort();
      finalizeOrderVerification(message);
    };

    const fallbackTimer = setTimeout(() => {
      completeOnce("Your payment is successfully completed.");
    }, 8000);

    subscribeToPaymentNotifications({
      url,
      token,
      orderId,
      signal: controller.signal,
      onPaymentCompleted: (data) => {
        if (!orderId || String(data?.orderId) === String(orderId)) {
          completeOnce(
            data?.message || "Your payment is successfully completed."
          );
        }
      },
    });

    return () => {
      settled = true;
      clearTimeout(fallbackTimer);
      controller.abort();
    };
  }, [token, success, orderId, url, navigate, finalizeOrderVerification]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-700 font-medium text-lg">{statusMessage}</p>
    </div>
  );
}

export default Verify;
