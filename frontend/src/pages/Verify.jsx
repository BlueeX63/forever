import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { CheckCircle2, XCircle } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import WoodenButton from "../components/ui/WoodenButton";

const Verify = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { backend_url, token, setCartItems } = useContext(shopContext);

  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");
  const [status, setStatus] = useState("verifying");

  useEffect(() => {
    const verifyPayment = async () => {
      const razorpayOrderId = searchParams.get("razorpay_order_id");
      const razorpayPaymentId = searchParams.get("razorpay_payment_id");
      const razorpaySignature = searchParams.get("razorpay_signature");

      if (!token) return;

      if (razorpayOrderId && razorpayPaymentId && razorpaySignature) {
        try {
          const res = await axios.post(
            `${backend_url}/api/order/verifyRazorpay`,
            {
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: razorpayPaymentId,
              razorpay_signature: razorpaySignature,
              dbOrderId: orderId,
            },
            { headers: { token } }
          );
          if (res.data.success) {
            setCartItems({});
            setStatus("confirmed");
            toast.success("Payment authenticated. Your order is confirmed.");
          } else {
            setStatus("cancelled");
          }
        } catch (err) {
          setStatus("cancelled");
          toast.error(err.message);
        }
        return;
      }

      if (success === "true") {
        setStatus("confirmed");
      } else {
        setStatus("cancelled");
      }
    };
    verifyPayment();
  }, [token, orderId, success, searchParams, backend_url, setCartItems]);

  return (
    <div className="bg-[#F5F0E5] min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-[#E9DDC7] border border-[#694630] carved-frame p-8 text-center">
        {status === "verifying" && (
          <>
            <p className="font-crest text-xs tracking-[0.22em] uppercase text-[#896447]">
              Sanctuary Verification
            </p>
            <h1 className="font-editorial text-3xl text-[#211A15] mt-2">
              Authenticating Your Offering...
            </h1>
          </>
        )}

        {status === "confirmed" && (
          <>
            <CheckCircle2 className="w-12 h-12 text-[#2D4A36] mx-auto mb-3" />
            <p className="font-crest text-xs tracking-[0.22em] uppercase text-[#2D4A36]">
              Order Sealed
            </p>
            <h1 className="font-editorial text-3xl text-[#211A15] mt-2">
              Thank You for Your Patronage
            </h1>
            <p className="text-sm text-[#4A2E22] mt-3">
              Your sacred artifacts are now entering quality inspection at our
              Roorkee workshop.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <WoodenButton
                variant="primary"
                onClick={() => navigate("/orders")}
              >
                View My Orders
              </WoodenButton>
            </div>
          </>
        )}

        {status === "cancelled" && (
          <>
            <XCircle className="w-12 h-12 text-[#7A2E26] mx-auto mb-3" />
            <p className="font-crest text-xs tracking-[0.22em] uppercase text-[#7A2E26]">
              Payment Incomplete
            </p>
            <h1 className="font-editorial text-3xl text-[#211A15] mt-2">
              Order Was Not Completed
            </h1>
            <p className="text-sm text-[#4A2E22] mt-3">
              Your cart remains intact so you may choose another settlement
              method.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <WoodenButton
                variant="primary"
                onClick={() => navigate("/cart")}
              >
                Return to Cart
              </WoodenButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Verify;
