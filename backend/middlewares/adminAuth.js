import jwt from "jsonwebtoken";

const adminAuth = (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token || typeof token !== "string") {
      return res.status(401).json({ success: false, message: "Unauthorized user" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const email = decoded?.email;
    const isAdminRole = decoded?.role === "admin";
    if (!email || email !== process.env.ADMIN_EMAIL || !isAdminRole) {
      return res.status(401).json({ success: false, message: "Unauthorized user" });
    }
    req.adminEmail = email;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Unauthorized user" });
  }
};

export default adminAuth;
