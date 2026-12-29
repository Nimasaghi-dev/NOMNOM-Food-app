// Security-relevant settings read from the environment. They are functions, not
// constants, so they always see the variables loaded from .env at startup.

const MIN_SECRET_LENGTH = 32;
const DEFAULT_CLIENT_URL = "http://localhost:8080";

// Anything that is not explicitly a development or test run gets the strict
// production behaviour, so a forgotten NODE_ENV can never weaken a deployment.
export const isProduction = () =>
  !["development", "test"].includes(process.env.NODE_ENV);

// Matches database names such as "nomnom_test", but not "latest"
const TEST_DATABASE = /(^|[_-])test($|[_-])/i;

/**
 * The e2e reset endpoint wipes the database. It needs a test environment, an
 * explicit opt-in and a database named as a test database, so no single wrong
 * setting can expose real data.
 */
export const areTestRoutesEnabled = () => {
  const databaseUrl = process.env.DATABASE_URL;
  return (
    process.env.NODE_ENV === "test" &&
    process.env.ENABLE_TEST_ROUTES === "true" &&
    URL.canParse(databaseUrl) &&
    TEST_DATABASE.test(new URL(databaseUrl).pathname.slice(1))
  );
};

/**
 * Origins that may call the API from a browser, taken from CLIENT_URL (one URL,
 * or several separated by commas). Throws when an entry is not an http(s) URL,
 * which also rules out wildcards.
 */
export const getTrustedOrigins = () => {
  const value =
    process.env.CLIENT_URL || (isProduction() ? "" : DEFAULT_CLIENT_URL);

  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const url = URL.canParse(entry) ? new URL(entry) : null;
      if (!url || !["http:", "https:"].includes(url.protocol)) {
        throw new Error("CLIENT_URL must contain only full http(s) URLs");
      }
      return url.origin;
    });
};

/**
 * How many reverse proxies stand in front of the server. Express uses it to
 * find the visitor's address in X-Forwarded-For. Too high lets visitors fake
 * their address, too low makes visitors share one rate limit. Only the host
 * can tell, so production has to set it.
 */
export const getTrustedProxyHops = () => {
  const value = process.env.TRUST_PROXY_HOPS;
  if (!value) {
    if (!isProduction()) return 0;
    throw new Error(
      "TRUST_PROXY_HOPS is not set. Use the number of proxies in front of the server, or 0",
    );
  }
  if (!/^\d$/.test(value)) {
    throw new Error("TRUST_PROXY_HOPS must be a number from 0 to 9");
  }
  return Number(value);
};

/** Stops the server from starting with a missing or guessable signing key. */
export const assertSecureConfig = () => {
  const key = process.env.TOKEN_KEY;
  if (!key) {
    throw new Error("TOKEN_KEY is not set. See server/.env.example");
  }
  const isWeak = key.length < MIN_SECRET_LENGTH || /^replace_/i.test(key);
  if (isProduction() && isWeak) {
    throw new Error(
      `TOKEN_KEY must be a random secret of at least ${MIN_SECRET_LENGTH} characters`,
    );
  }
  getTrustedOrigins();
  getTrustedProxyHops();
};
