import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import connectDB from "./config/db.js";
import { assertSupabase } from "./config/supabase.js";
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
app.set("trust proxy", 1);
app.disable("x-powered-by");

connectDB();

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
    hsts: { maxAge: 31536000, includeSubDomains: true },
  })
);

// Extra defensive headers & body size limits
app.use(express.json({ limit: "250kb" }));
app.use(express.urlencoded({ extended: true, limit: "250kb" }));

app.use(
  "/assets/divinekarts",
  express.static(path.join(__dirname, "assets", "divinekarts"), {
    maxAge: "7d",
    immutable: false,
  })
);

const normalizeOrigin = (val) => String(val || "").trim().replace(/\/$/, "");

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
]);

for (const envUrl of [process.env.FRONTEND_URL, process.env.ADMIN_URL]) {
  if (envUrl) {
    for (const part of envUrl.split(",")) {
      const cleaned = normalizeOrigin(part);
      if (cleaned) allowedOrigins.add(cleaned);
    }
  }
}

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const cleaned = normalizeOrigin(origin);
      if (allowedOrigins.has(cleaned)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "token", "Authorization"],
  })
);

// Rate Limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === "/events" || req.path === "/api/events",
  message: { success: false, message: "Too many requests. Please try again shortly." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many sign-in attempts. Please wait a few minutes and try again.",
  },
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many messages submitted. Please try again in a few minutes.",
  },
});

app.use("/api", apiLimiter);
app.use("/api/user/login", authLimiter);
app.use("/api/user/login/verify-otp", authLimiter);
app.use("/api/user/login/resend-otp", authLimiter);
app.use("/api/user/register", authLimiter);
app.use("/api/user/register/verify-otp", authLimiter);
app.use("/api/user/register/resend-otp", authLimiter);
app.use("/api/user/google", authLimiter);
app.use("/api/user/admin", authLimiter);
app.use("/api/store/contact", contactLimiter);

// api endpoints
app.get("/", (req, res) => {
  res.send("DivineKarts API is running (Supabase)");
});

app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send("User-agent: *\nDisallow: /api/\nAllow: /sitemap.xml\n");
});

const buildSitemapXml = async (req, res) => {
  try {
    const primaryFrontendUrl = String(process.env.FRONTEND_URL || "").split(",")[0];
    const baseSite = normalizeOrigin(primaryFrontendUrl) || "https://divinekarts.com";
    const staticPaths = ["/", "/collection", "/about", "/contact", "/faq", "/shipping-returns"];
    const urls = staticPaths.map((p) => ({
      loc: `${baseSite}${p}`,
      priority: p === "/" ? "1.0" : p === "/collection" ? "0.9" : "0.7",
      changefreq: p === "/" || p === "/collection" ? "daily" : "weekly",
    }));

    try {
      const supabase = assertSupabase();
      const { data: products } = await supabase
        .from("products")
        .select("id, updated_at, created_at")
        .limit(500);
      for (const prod of products || []) {
        const lastmod = (prod.updated_at || prod.created_at || "").slice(0, 10);
        urls.push({
          loc: `${baseSite}/product/${encodeURIComponent(prod.id)}`,
          lastmod,
          priority: "0.8",
          changefreq: "weekly",
        });
      }
    } catch {
      // Fall back to static URLs if DB query fails
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>${
            u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""
          }\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join("\n")}\n</urlset>`;

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (err) {
    res.status(500).type("text/plain").send("Unable to build sitemap");
  }
};

app.get("/sitemap.xml", buildSitemapXml);
app.get("/api/store/sitemap.xml", buildSitemapXml);

app.get("/api/events", sseHandler);
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/store", storeRouter);

// Global error & CORS handler (no stack leakage)
app.use((err, req, res, next) => {
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ success: false, message: "Origin not allowed by CORS policy." });
  }
  if (err?.code === "LIMIT_FILE_SIZE" || err?.message?.includes("Only valid image files")) {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error("Unhandled error:", err?.message || err);
  res.status(err?.status || 500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

app.listen(port, () => {
  console.log("DivineKarts Server is running on port: " + port);
});
