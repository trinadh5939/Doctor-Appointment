import jwt from "jsonwebtoken";

const authDoctor = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not Authorized. Login Again" });
    }

    const dtoken = authHeader.split(" ")[1];
    const decoded = jwt.verify(dtoken, process.env.JWT_SECRET);

    // Attach userId to req, not req.body
    req.docId = decoded.id; // or decoded.email if that's what you store
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ success: false, message: "Token expired or invalid. Login Again" });
  }
};

export default authDoctor;
