import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import connectDB from "./config/db.js";
import connectCloudinary from "./config/Cloudinary.js";
import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import storeRouter from "./routes/storeRoute.js";
import { sseHandler } from "./utils/events.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// app config
const app = express();
const port = process.env.PORT || 4000;
connectDB();
connectCloudinary();

// middlewares
app.use(express.json());
app.use(
  "/assets/divinekarts",
  express.static(path.join(__dirname, "assets", "divinekarts"))
);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
];
const FRONTEND_URL = process.env.FRONTEND_URL;
const ADMIN_URL = process.env.ADMIN_URL;
if (FRONTEND_URL) allowedOrigins.push(FRONTEND_URL);
if (ADMIN_URL) allowedOrigins.push(ADMIN_URL);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// api endpoints
app.get("/", (req, res) => {
  res.send("DivineKarts API is working (Supabase)");
});
app.get("/api/events", sseHandler);
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/store", storeRouter);

app.listen(port, () => {
  console.log("DivineKarts Server is running on port: " + port);
});
