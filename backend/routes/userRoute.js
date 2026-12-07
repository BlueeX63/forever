import express from "express";
import {
  loginUser,
  registerUser,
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
userRouter.post("/login", loginUser);
userRouter.post("/admin", adminLogin);

// Authenticated customer routes
userRouter.get("/profile", userAuth, getUserProfile);
userRouter.post("/profile", userAuth, updateUserProfile);
userRouter.post("/wishlist", userAuth, toggleWishlist);

// Admin customer directory
userRouter.post("/list", adminAuth, listCustomers);

export default userRouter;
