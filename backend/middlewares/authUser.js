import jwt from "jsonwebtoken";

const authUser = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not Authorized. Login Again" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach userId to req, not req.body
    req.userId = decoded.id; // or decoded.email if that's what you store
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ success: false, message: "Token expired or invalid. Login Again" });
  }
};

export default authUser;
