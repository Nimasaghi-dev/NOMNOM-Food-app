import jwt from "jsonwebtoken";
import prisma from "../db/prisma.js";

// Blocks the request unless it carries a valid token cookie.
// On success the logged in user is available as req.user.
const requireAuth = async (req, res, next) => {
  const unauthorized = () =>
    res
      .status(401)
      .json({ success: false, message: "Please log in to continue" });

  const token = req.cookies?.token;
  if (!token) return unauthorized();

  try {
    const { id } = jwt.verify(token, process.env.TOKEN_KEY);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return unauthorized();

    req.user = user;
    return next();
  } catch (error) {
    // Invalid or expired token
    return unauthorized();
  }
};

export default requireAuth;
