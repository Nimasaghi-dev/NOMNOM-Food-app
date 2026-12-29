import bcrypt from "bcrypt";
import prisma from "../db/prisma.js";
import { isProduction } from "../config.js";
import asyncHandler from "../util/asyncHandler.js";
import HttpError from "../util/HttpError.js";
import { SESSION_LIFETIME_MS } from "../util/SecretToken.js";
import { endSession, startSession } from "../util/session.js";
import { email, newPassword, object, text } from "../util/validation.js";

// Cookie options for the auth token. Scripts can never read it (httpOnly).
// In production the frontend (e.g. Netlify) and backend live on different
// domains, so the cookie must be SameSite=None and Secure or the browser will
// silently drop it; csrfProtection guards against the requests that allows.
// Locally we use Lax.
const baseCookieOptions = () => ({
  httpOnly: true,
  sameSite: isProduction() ? "none" : "lax",
  secure: isProduction(),
  path: "/",
});

const logIn = async (req, res, userId) => {
  res.cookie("token", await startSession(req, userId), {
    ...baseCookieOptions(),
    maxAge: SESSION_LIFETIME_MS,
  });
};

const readSignup = object({
  email,
  username: text({ max: 50 }),
  password: newPassword,
});

// Loose on purpose: accounts made before the signup rules must still log in
const readLogin = object({
  email: text({ max: 254 }),
  password: text({ max: 1024, trim: false }),
});

// Hash of a random value nobody knows. Unknown emails are compared with it, so
// they take as long to refuse as a wrong password.
const UNKNOWN_USER_HASH =
  "$2b$12$/ntzm.SXHFl/OENPG7IfE.xev5Xs72x5P5xcTgMMorA9xquZ0Rf.2";

// Never send the password hash back to the client.
const publicUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...rest } = user;
  return { ...rest, _id: user.id };
};

const signupRefused = () =>
  new HttpError(
    400,
    "We could not create an account with these details. Try another email or username, or log in.",
  );

const Signup = asyncHandler(async (req, res) => {
  const { email: address, username, password } = readSignup(req.body, "Body");

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email: address }, { username }] },
    select: { id: true },
  });
  if (existingUser) throw signupRefused();

  // Hash here since Prisma has no Mongoose-style pre-save hooks.
  const hashedPassword = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await prisma.user.create({
      data: { email: address, username, password: hashedPassword },
    });
  } catch (error) {
    // Someone took the email or username since the check above
    if (error.code === "P2002") throw signupRefused();
    throw error;
  }

  await logIn(req, res, user.id);
  res.status(201).json({
    message: "User signed in successfully",
    success: true,
    user: publicUser(user),
  });
});

const Login = asyncHandler(async (req, res) => {
  const { email: address, password } = readLogin(req.body, "Body");

  const user = await prisma.user.findUnique({ where: { email: address } });
  const isCorrect = await bcrypt.compare(
    password,
    user?.password ?? UNKNOWN_USER_HASH,
  );
  // One answer for both cases, so it does not reveal which emails have accounts
  if (!user || !isCorrect) {
    throw new HttpError(401, "Incorrect email or password");
  }

  await logIn(req, res, user.id);
  res
    .status(201)
    .json({ message: "User logged in successfully", success: true });
});

// Ends the session in the database, so its token is useless even if someone
// copied it, and tells the browser to drop the cookie. Other devices stay logged
// in. If the database fails the cookie stays, so the user can try again. The
// cookie options must match the ones it was set with, or it is not removed.
const Logout = asyncHandler(async (req, res) => {
  await endSession(req);
  res.clearCookie("token", baseCookieOptions());
  res
    .status(200)
    .json({ message: "User logged out successfully", success: true });
});

export { Login, Logout, Signup };
