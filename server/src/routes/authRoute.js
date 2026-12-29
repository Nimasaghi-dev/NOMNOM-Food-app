import { Signup, Login, Logout } from "../controllers/authController.js";
import userVerification from "../middlewares/AuthMiddleware.js";
import createRateLimiter, { clientAddress } from "../middlewares/rateLimit.js";
import { noStore } from "../middlewares/securityHeaders.js";
import express from "express";

const MINUTE = 60 * 1000;

// Attempts on one account from one address
const accountKey = (req) => {
  const email = req.body?.email;
  const account =
    typeof email === "string" ? email.trim().toLowerCase().slice(0, 254) : "";
  return `${clientAddress(req)} ${account}`;
};

const createAuthRouter = () => {
  const authRouter = express.Router();
  authRouter.use(["/signup", "/login", "/logout"], noStore);

  authRouter.post(
    "/signup",
    createRateLimiter({ windowMs: 60 * MINUTE, max: 20 }),
    Signup,
  );
  authRouter.post(
    "/login",
    createRateLimiter({ windowMs: 15 * MINUTE, max: 100 }),
    createRateLimiter({ windowMs: 15 * MINUTE, max: 10, key: accountKey }),
    Login,
  );
  authRouter.post("/logout", Logout);
  authRouter.post("/", noStore, userVerification);

  return authRouter;
};

export default createAuthRouter;
