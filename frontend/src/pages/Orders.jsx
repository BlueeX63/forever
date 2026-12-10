import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Package, RotateCcw, XCircle, Check } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";

const TRACK_STEPS = [
  "Order Placed",
  "Packing",
  "Shipped",
  "Out for delivery",
  "delivered",
];

const Orders = () => {
  const navigate = useNavigate();
  const { backend_url, token, currency, lastOrderEventAt } =
    useContext(shopContext);

  const [orderData, setOrderData] = useState([]);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [expandedTracking, setExpandedTracking] = useState({});
  const [userId, setUserId] = useState("");

  const decodeToken = (tok) => {
    try {
      const base64Url = tok.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  const fetchOrderData = async () => {
    try {
      if (!token) return;
      const decoded = decodeToken(token);
      if (decoded?.id) setUserId(decoded.id);

      const res = await axios.post(
        backend_url + "/api/order/userorders",
        {},
        { headers: { token } }
      );
      if (res.data.success) {
        const ordersWithItems = res.data.orders
          .slice()
          .reverse()
          .map((order) => ({
            orderId: order._id,
            status: order.status,
            payment: order.payment,
            paymentMethod: order.paymentMethod,
            date: order.date,
            amount: order.amount,
            address: order.address,
            returnStatus: order.returnStatus || "none",
            returnRequestDate: order.returnRequestDate,
            returnReason: order.returnReason,
            items: (order.items || []).map((item) => ({
              ...item,
              orderId: order._id,
              status: order.status,
              payment: order.payment,
              paymentMethod: order.paymentMethod,
              date: order.date,
              returnStatus: order.returnStatus || "none",
              returnRequestDate: order.returnRequestDate,
              returnReason: order.returnReason,
            })),
          }));
        setOrderData(ordersWithItems);
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(error.message);
      }
    }
  };

  useEffect(() => {
    fetchOrderData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, lastOrderEventAt]);

  const isEligibleForReturn = (orderDate) => {
    const orderDateObj = new Date(orderDate);
    const currentDate = new Date();
    const daysDifference = Math.floor(
      (currentDate - orderDateObj) / (1000 * 60 * 60 * 24)
    );
    return daysDifference <= 7;
  };

  const handleReturnRequest = async () => {
    if (!returnReason.trim()) {
      toast.error("Please provide a reason for return");
      return;
    }
    try {
      const res = await axios.post(
        backend_url + "/api/order/return",
        {
          orderId: selectedOrder.orderId,
          itemId: selectedOrder._id,
          reason: returnReason,
          userId,
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setShowReturnModal(false);
        setReturnReason("");
        setSelectedOrder(null);
        fetchOrderData();
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleOrderCancellation = async () => {
    if (!cancelReason.trim()) {
      toast.error("Please provide a reason for cancellation");
      return;
    }
    try {
      const res = await axios.post(
        backend_url + "/api/order/cancel",
        {
          orderId: selectedOrder.orderId,
          itemId: selectedOrder._id,
          reason: cancelReason,
          userId,
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setShowCancelModal(false);
        setCancelReason("");
        setSelectedOrder(null);
        fetchOrderData();
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const returnStatusLabels = {
    none: "",
    requested: "Return Requested",
    approved: "Return Approved",
    rejected: "Return Rejected",
    completed: "Return Completed",
  };

  return (
    <div className="bg-[#F5F0E5] min-h-[75vh]">
      <RoyalPageHeader
        eyebrow="My Account"
        title="My"
        highlight="Orders"
        subtitle="Track your order status, cancel unshipped orders, or request a 7-day return."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12 space-y-6">
        {!token ? (
          <div className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-12 text-center max-w-xl mx-auto">
            <BrassRivets />
            <p className="font-editorial text-3xl text-[#F5F0E5]">
              Please Sign In to View Your Orders
            </p>
            <div className="mt-7">
              <WoodenButton
                variant="primary"
                hanging
                onClick={() => navigate("/login")}
              >
                Log In
              </WoodenButton>
            </div>
          </div>
        ) : orderData.length === 0 ? (
          <div className="relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-14 text-center max-w-2xl mx-auto">
            <BrassRivets />
            <Package className="w-10 h-10 text-[#AD8A50] mx-auto mb-3 stroke-[1.5]" />
            <p className="font-editorial text-3xl text-[#F5F0E5]">
              No Orders Yet
            </p>
            <p className="text-sm text-[#C8B394] mt-2">
              Orders you place will appear here with live delivery tracking.
            </p>
            <div className="mt-8">
              <WoodenButton
                variant="primary"
                hanging
                onClick={() => navigate("/collection")}
              >
                Shop Collection
              </WoodenButton>
            </div>
          </div>
        ) : (
          orderData.map((order) => {
            const canReturn =
              isEligibleForReturn(order.date) && order.returnStatus === "none";
            const currentStepIdx = TRACK_STEPS.findIndex(
              (s) => s.toLowerCase() === String(order.status).toLowerCase()
            );
            const showTrack = Boolean(expandedTracking[order.orderId]);

            return (
              <div
                key={order.orderId}
                className="border border-[#896447] bg-[#F5F0E5] carved-frame p-4 sm:p-6"
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#C8B394]">
                  <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs w-full md:w-auto">
                    <div>
                      <p className="font-crest uppercase tracking-[0.18em] text-[#896447]">
                        Order Ref
                      </p>
                      <p className="font-semibold text-[#211A15] mt-1">
                        #{order.orderId.slice(-8).toUpperCase()}
                      </p>
                    </div>
                    <div>
                      <p className="font-crest uppercase tracking-[0.18em] text-[#896447]">
                        Date Sealed
                      </p>
                      <p className="text-[#211A15] mt-1">
                        {new Date(order.date).toDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="font-crest uppercase tracking-[0.18em] text-[#896447]">
                        Settlement
                      </p>
                      <p className="text-[#211A15] mt-1 uppercase">
                        {order.paymentMethod} •{" "}
                        {order.payment ? "Paid" : "On Delivery"}
                      </p>
                    </div>
                    <div>
                      <p className="font-crest uppercase tracking-[0.18em] text-[#896447]">
                        Total Offering
                      </p>
                      <p className="font-semibold text-[#38251B] mt-1 tabular-nums">
                        {currency}
                        {Number(order.amount).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 text-[11px] font-crest tracking-[0.16em] uppercase border ${
                        order.status === "cancelled" ||
                        order.status === "returned"
                          ? "bg-[#E9DDC7] text-[#7A2E26] border-[#7A2E26]"
                          : "bg-[#38251B] text-[#E9DDC7] border-[#AD8A50]"
                      }`}
                    >
                      {order.status}
                    </span>

                    {order.returnStatus !== "none" && (
                      <span className="px-3 py-1 text-[11px] font-crest tracking-[0.14em] uppercase bg-[#E9DDC7] text-[#8B6220] border border-[#AD8A50]">
                        {returnStatusLabels[order.returnStatus]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div className="divide-y divide-[#E9DDC7]">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.orderId}-${idx}`}
                      className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          className="w-16 h-20 object-cover border border-[#C8B394] bg-[#E9DDC7]"
                          src={item.image?.[0]}
                          alt={item.name}
                        />
                        <div>
                          <p className="font-editorial text-xl text-[#211A15]">
                            {item.name}
                          </p>
                          <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-[#694630]">
                            <span className="font-semibold text-[#38251B]">
                              {currency}
                              {item.price}
                            </span>
                            <span>Qty: {item.quantity}</span>
                            <span>Edition: {item.size}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {order.status !== "delivered" &&
                          order.status !== "cancelled" &&
                          order.returnStatus === "none" && (
                            <WoodenButton
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setSelectedOrder({
                                  ...item,
                                  orderId: order.orderId,
                                  date: order.date,
                                });
                                setShowCancelModal(true);
                              }}
                            >
                              <XCircle className="w-3.5 h-3.5 text-[#7A2E26]" />
                              <span>Cancel Order</span>
                            </WoodenButton>
                          )}

                        {order.status === "delivered" &&
                          canReturn &&
                          order.returnStatus === "none" && (
                            <WoodenButton
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setSelectedOrder({
                                  ...item,
                                  orderId: order.orderId,
                                  date: order.date,
                                });
                                setShowReturnModal(true);
                              }}
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-[#8B6220]" />
                              <span>Request Return</span>
                            </WoodenButton>
                          )}

                        {!canReturn &&
                          order.returnStatus === "none" &&
                          order.status === "delivered" && (
                            <span className="text-[11px] text-[#896447]">
                              7-day return window closed
                            </span>
                          )}

                        <WoodenButton
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            setExpandedTracking((prev) => ({
                              ...prev,
                              [order.orderId]: !prev[order.orderId],
                            }))
                          }
                        >
                          {showTrack ? "Hide Tracking" : "Track Order"}
                        </WoodenButton>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Expandable Royal Stepper */}
                {showTrack &&
                  order.status !== "cancelled" &&
                  order.status !== "returned" && (
                    <div className="mt-4 pt-5 border-t border-[#C8B394] bg-[#E9DDC7]/60 p-4">
                      <p className="font-crest text-[10px] tracking-[0.2em] uppercase text-[#896447] mb-4">
                        Courier Provenance Journey
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {TRACK_STEPS.map((step, sIdx) => {
                          const completed =
                            currentStepIdx >= sIdx ||
                            (currentStepIdx === -1 && sIdx === 0);
                          return (
                            <div
                              key={step}
                              className={`p-3 border text-xs ${
                                completed
                                  ? "bg-[#38251B] text-[#F5F0E5] border-[#AD8A50]"
                                  : "bg-[#F5F0E5] text-[#896447] border-[#C8B394]"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-crest text-[9px] tracking-[0.15em] uppercase">
                                  Stage {sIdx + 1}
                                </span>
                                {completed && (
                                  <Check className="w-3.5 h-3.5 text-[#AD8A50]" />
                                )}
                              </div>
                              <p className="font-medium capitalize">{step}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
              </div>
            );
          })
        )}
      </div>

      {/* Return Request Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 bg-[#211A15]/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#F5F0E5] border border-[#694630] carved-frame p-6 sm:p-8 max-w-md w-full">
            <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#896447]">
              7-Day Sacred Exchange
            </p>
            <h2 className="font-editorial text-3xl text-[#211A15] mt-1 mb-4">
              Request Return
            </h2>

            {selectedOrder && (
              <div className="flex gap-4 mb-4 p-3 bg-[#E9DDC7] border border-[#C8B394]">
                <img
                  className="w-16 h-20 object-cover"
                  src={selectedOrder.image?.[0]}
                  alt={selectedOrder.name}
                />
                <div className="text-xs space-y-1">
                  <p className="font-editorial text-lg text-[#211A15]">
                    {selectedOrder.name}
                  </p>
                  <p className="text-[#694630]">
                    Edition: {selectedOrder.size} • Qty:{" "}
                    {selectedOrder.quantity}
                  </p>
                  <p className="font-semibold text-[#38251B]">
                    {currency}
                    {selectedOrder.price}
                  </p>
                </div>
              </div>
            )}

            <label className="block text-xs uppercase tracking-[0.16em] text-[#4A2E22] mb-2">
              Reason for Return *
            </label>
            <textarea
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full bg-[#E9DDC7]/50 border border-[#896447] p-3 h-24 text-sm resize-none outline-none mb-5"
              placeholder="Share details so our curator team can assist..."
            />

            <div className="flex gap-3 justify-end">
              <WoodenButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowReturnModal(false);
                  setReturnReason("");
                  setSelectedOrder(null);
                }}
              >
                Close
              </WoodenButton>
              <WoodenButton
                variant="primary"
                size="sm"
                onClick={handleReturnRequest}
              >
                Submit Request
              </WoodenButton>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-[#211A15]/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#F5F0E5] border border-[#694630] carved-frame p-6 sm:p-8 max-w-md w-full">
            <p className="font-crest text-[10px] tracking-[0.22em] uppercase text-[#7A2E26]">
              Pre-Dispatch Cancellation
            </p>
            <h2 className="font-editorial text-3xl text-[#211A15] mt-1 mb-4">
              Cancel Order
            </h2>

            {selectedOrder && (
              <div className="flex gap-4 mb-4 p-3 bg-[#E9DDC7] border border-[#C8B394]">
                <img
                  className="w-16 h-20 object-cover"
                  src={selectedOrder.image?.[0]}
                  alt={selectedOrder.name}
                />
                <div className="text-xs space-y-1">
                  <p className="font-editorial text-lg text-[#211A15]">
                    {selectedOrder.name}
                  </p>
                  <p className="text-[#694630]">
                    Ordered: {new Date(selectedOrder.date).toDateString()}
                  </p>
                </div>
              </div>
            )}

            <label className="block text-xs uppercase tracking-[0.16em] text-[#4A2E22] mb-2">
              Reason for Cancellation *
            </label>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full bg-[#E9DDC7]/50 border border-[#896447] p-3 h-24 text-sm resize-none outline-none mb-5"
              placeholder="Let us know why you wish to cancel..."
            />

            <div className="flex gap-3 justify-end">
              <WoodenButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelReason("");
                  setSelectedOrder(null);
                }}
              >
                Keep Order
              </WoodenButton>
              <WoodenButton
                variant="primary"
                size="sm"
                onClick={handleOrderCancellation}
              >
                Confirm Cancellation
              </WoodenButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
