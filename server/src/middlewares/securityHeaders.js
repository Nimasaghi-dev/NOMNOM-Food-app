import { isProduction } from "../config.js";

// API responses are data and never need to load anything
const API_POLICY = "default-src 'none'; frame-ancestors 'none'";

// For the client build. Keep in sync with netlify.toml. Inline styles are
// needed by style-loader and GSAP; the frames show the map on order tracking.
const PAGE_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://maps.google.com https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = (req, res, next) => {
  const isApi = req.path === "/api" || req.path.startsWith("/api/");
  res.set({
    "Content-Security-Policy": isApi ? API_POLICY : PAGE_POLICY,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), geolocation=(), microphone=()",
    "Cross-Origin-Opener-Policy": "same-origin",
  });
  if (isProduction()) {
    res.set("Strict-Transport-Security", "max-age=15552000");
  }
  next();
};

/** For responses about one user, which no cache may keep. */
export const noStore = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

export default securityHeaders;
