import asyncHandler from "../util/asyncHandler.js";
import HttpError from "../util/HttpError.js";
import { findCurrentUser } from "../util/session.js";

// Blocks the request unless it carries the token cookie of a live session.
// On success the logged in user is available as req.user.
const requireAuth = asyncHandler(async (req, res, next) => {
  const user = await findCurrentUser(req);
  if (!user) throw new HttpError(401, "Please log in to continue");
  req.user = user;
  next();
});

export default requireAuth;
