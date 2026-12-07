import jwt from "jsonwebtoken";

const adminAuth = (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.json({ success: false, message: "Unauthorized user" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const email = decoded?.email;
    const password = decoded?.password;
    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.json({ success: false, message: "Unauthorized user" });
    }
    req.adminEmail = email;
    next();
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Unauthorized user" });
  }
};

export default adminAuth;
