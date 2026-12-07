import express from "express";
import {
  loginUser,
  verifyLoginOtp,
  resendLoginOtp,
  googleAuth,
  registerUser,
  verifyRegisterOtp,
  resendRegisterOtp,
  adminLogin,
  getUserProfile,
  updateUserProfile,
  toggleWishlist,
  listCustomers,
} from "../controllers/userController.js";
import userAuth from "../middlewares/auth.js";
import adminAuth from "../middlewares/adminAuth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/register/verify-otp", verifyRegisterOtp);
userRouter.post("/register/resend-otp", resendRegisterOtp);
userRouter.post("/login", loginUser);
userRouter.post("/login/verify-otp", verifyLoginOtp);
userRouter.post("/login/resend-otp", resendLoginOtp);
userRouter.post("/google", googleAuth);
userRouter.post("/admin", adminLogin);

// Authenticated customer routes
userRouter.get("/profile", userAuth, getUserProfile);
userRouter.post("/profile", userAuth, updateUserProfile);
userRouter.post("/wishlist", userAuth, toggleWishlist);

// Admin customer directory
userRouter.post("/list", adminAuth, listCustomers);

export default userRouter;
