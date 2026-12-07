import express from "express";
import adminAuth from "../middlewares/adminAuth.js";
import userAuth from "../middlewares/auth.js";
import {
  listCoupons,
  listPublicCoupons,
  createCoupon,
  toggleCoupon,
  toggleCouponPublic,
  deleteCoupon,
  validateCoupon,
  getProductReviews,
  addProductReview,
  listAllReviews,
  moderateReview,
  getSiteSettings,
  updateSiteSettings,
  listNotifications,
  markNotificationsRead,
  deleteNotifications,
  submitContactMessage,
  listContactMessages,
  markContactMessagesRead,
  deleteContactMessages,
} from "../controllers/storeController.js";

const storeRouter = express.Router();

// Coupons
storeRouter.get("/coupons/public", listPublicCoupons);
storeRouter.post("/coupon/validate", validateCoupon);
storeRouter.get("/coupons", adminAuth, listCoupons);
storeRouter.post("/coupon/create", adminAuth, createCoupon);
storeRouter.post("/coupon/toggle", adminAuth, toggleCoupon);
storeRouter.post("/coupon/visibility", adminAuth, toggleCouponPublic);
storeRouter.post("/coupon/delete", adminAuth, deleteCoupon);

// Reviews
storeRouter.get("/reviews/:productId", getProductReviews);
storeRouter.post("/reviews/add", userAuth, addProductReview);
storeRouter.get("/reviews", adminAuth, listAllReviews);
storeRouter.post("/reviews/moderate", adminAuth, moderateReview);

// Site Settings & Content
storeRouter.get("/settings", getSiteSettings);
storeRouter.post("/settings", adminAuth, updateSiteSettings);

// Admin Notifications
storeRouter.get("/notifications", adminAuth, listNotifications);
storeRouter.post("/notifications/read", adminAuth, markNotificationsRead);
storeRouter.post("/notifications/delete", adminAuth, deleteNotifications);

// Contact Messages
storeRouter.post("/contact", submitContactMessage);
storeRouter.get("/messages", adminAuth, listContactMessages);
storeRouter.post("/messages/read", adminAuth, markContactMessagesRead);
storeRouter.post("/messages/delete", adminAuth, deleteContactMessages);

export default storeRouter;
