import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
  const { token } = req.headers;
  if (!token || typeof token !== "string") {
    return res.status(401).json({ success: false, message: "Not authorized. Please sign in again." });
  }

  try {
    const token_decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!token_decoded?.id) {
      return res.status(401).json({ success: false, message: "Invalid session token." });
    }
    if (!req.body) req.body = {};
    req.body.userId = token_decoded.id;
    req.userId = token_decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please sign in again.",
    });
  }
};

export default userAuth;
