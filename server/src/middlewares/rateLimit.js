import { isIPv6 } from "net";
import HttpError from "../util/HttpError.js";

// Upper bound on remembered visitors, so the limiter cannot exhaust memory
const MAX_KEYS = 50000;

/**
 * The visitor's address. An IPv6 user normally owns a whole /64 network, so
 * only that part counts: otherwise every request could use a fresh address.
 */
export const clientAddress = (req) => {
  const ip = req.ip || "unknown";
  if (!isIPv6(ip) || ip.includes(".")) return ip;

  const [head, tail] = ip.split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) {
    const end = tail ? tail.split(":") : [];
    while (groups.length + end.length < 8) groups.push("0");
    groups.push(...end);
  }
  return groups.slice(0, 4).join(":");
};

/**
 * Allows `max` requests per `windowMs` for each key (the visitor by default).
 * Counts are kept in memory: they reset on restart and are per server process.
 */
const createRateLimiter = ({ windowMs, max, key = clientAddress }) => {
  // Entries are in order of expiry, because every entry lives equally long
  const hits = new Map();

  const removeOldEntries = (now) => {
    for (const [id, entry] of hits) {
      if (entry.resetAt > now && hits.size < MAX_KEYS) return;
      hits.delete(id);
    }
  };

  return (req, res, next) => {
    const now = Date.now();
    removeOldEntries(now);

    const id = key(req);
    if (!hits.has(id)) hits.set(id, { count: 0, resetAt: now + windowMs });
    const entry = hits.get(id);
    entry.count += 1;
    if (entry.count <= max) return next();

    res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
    return next(
      new HttpError(429, "Too many requests. Please wait and try again."),
    );
  };
};

export default createRateLimiter;
