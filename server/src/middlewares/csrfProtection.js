import HttpError from "../util/HttpError.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

/**
 * Refuses state-changing requests started by another website. In production the
 * login cookie is SameSite=None (the site and the API are on different
 * domains), so the browser attaches it to requests from any page. Pages cannot
 * forge the Sec-Fetch-Site, Origin and Host headers checked here.
 */
const csrfProtection = (trustedOrigins) => (req, res, next) => {
  if (SAFE_METHODS.includes(req.method)) return next();

  const site = req.get("sec-fetch-site");
  const origin = req.get("origin");

  if (site === "same-origin") return next();
  if (origin) {
    const ownOrigin = `${req.protocol}://${req.get("host")}`;
    if (origin === ownOrigin || trustedOrigins.includes(origin)) return next();
  } else if (!site && !req.cookies?.token) {
    // Not a browser and not logged in: there is no session to abuse
    return next();
  }
  return next(new HttpError(403, "This request is not allowed"));
};

export default csrfProtection;
