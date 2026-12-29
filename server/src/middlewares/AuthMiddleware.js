import asyncHandler from "../util/asyncHandler.js";
import { findCurrentUser } from "../util/session.js";

// Tells the client who is logged in, if anyone
const userVerification = asyncHandler(async (req, res) => {
  const user = await findCurrentUser(req);
  res.json(user ? { status: true, user: user.username } : { status: false });
});

export default userVerification;
