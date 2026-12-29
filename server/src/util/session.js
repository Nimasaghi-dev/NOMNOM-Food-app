import prisma from "../db/prisma.js";
import createSecretToken, {
  readSecretToken,
  SESSION_LIFETIME_MS,
} from "./SecretToken.js";

const readSession = (req) => {
  const token = req.cookies?.token;
  return typeof token === "string" ? readSecretToken(token) : null;
};

/** Ends the session of this request, and only that one. */
export const endSession = async (req) => {
  const session = readSession(req);
  if (session) await prisma.session.deleteMany({ where: session });
};

/** Starts a session for a user and returns the token for its cookie. */
export const startSession = async (req, userId) => {
  // The browser is about to forget its previous token, so end that session too
  await endSession(req);
  await prisma.session.deleteMany({
    where: { userId, expiresAt: { lte: new Date() } },
  });
  const session = await prisma.session.create({
    data: { userId, expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS) },
  });
  return createSecretToken(session);
};

/** The logged in user (without password hash), or null. */
export const findCurrentUser = async (req) => {
  const session = readSession(req);
  if (!session) return null;
  const found = await prisma.session.findFirst({
    where: { ...session, expiresAt: { gt: new Date() } },
    select: { user: { select: { id: true, username: true } } },
  });
  return found?.user ?? null;
};
