import express from "express";
import {
  getPaymentConfig,
  allOrders,
  placeOrder,
  placeOrderRazorpay,
  verifyRazorpay,
  cancelPendingRazorpay,
  updateStatus,
  userOrders,
  requestReturn,
  updateReturnStatus,
  cancelOrder,
} from "../controllers/orderController.js";
import adminAuth from "../middlewares/adminAuth.js";
import userAuth from "../middlewares/auth.js";

const orderRouter = express.Router();

// admin features
orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, updateStatus);
orderRouter.post("/return-status", adminAuth, updateReturnStatus);

// payment features (COD + Razorpay UPI/QR/Cards/Netbanking/Wallets)
orderRouter.get("/payment-config", getPaymentConfig);
orderRouter.post("/place", userAuth, placeOrder);
orderRouter.post("/razorpay", userAuth, placeOrderRazorpay);
orderRouter.post("/verifyRazorpay", userAuth, verifyRazorpay);
orderRouter.post("/cancelRazorpay", userAuth, cancelPendingRazorpay);

// user features
orderRouter.post("/userorders", userAuth, userOrders);
orderRouter.post("/return", userAuth, requestReturn);
orderRouter.post("/cancel", userAuth, cancelOrder);

export default orderRouter;
