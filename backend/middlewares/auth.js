import jwt from "jsonwebtoken";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const userAuth = async (req, res, next) => {
  const { token } = req.headers;
  if (!token || typeof token !== "string") {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized. Please sign in again." });
  }

  try {
    const token_decoded = jwt.verify(token, process.env.JWT_SECRET);
    const id = String(token_decoded?.id || "");
    if (!id || !UUID_REGEX.test(id)) {
      return res.status(401).json({
        success: false,
        sessionExpired: true,
        message: "Your session expired after a system update. Please sign in again.",
      });
    }
    if (!req.body) req.body = {};
    req.body.userId = id;
    req.userId = id;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      sessionExpired: true,
      message: "Session expired or invalid. Please sign in again.",
    });
  }
};

export default userAuth;
