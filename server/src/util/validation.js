import HttpError from "./HttpError.js";
import validateAllowedFields from "./validateAllowedFields.js";
import validationErrorMessage from "./validationErrorMessage.js";

/**
 * Strict validation of everything a client sends. Each rule takes a value and
 * its field name and returns the value to use, or throws a 400 error. Rules
 * only ever return plain strings, numbers and lists, so an object with Prisma
 * filter operators can never end up in a query.
 */

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{1,64}$/;
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const CONTROL_CHARACTER = /\p{Cc}/u;

export const badRequest = (message) => new HttpError(400, message);

export const text =
  ({ min = 1, max, trim = true }) =>
  (value, name) => {
    if (typeof value !== "string") throw badRequest(`${name} must be text`);
    const result = trim ? value.trim() : value;
    if (result.length < min || result.length > max) {
      throw badRequest(`${name} must be ${min} to ${max} characters long`);
    }
    if (CONTROL_CHARACTER.test(result)) {
      throw badRequest(`${name} contains invalid characters`);
    }
    return result;
  };

export const email = (value, name) => {
  const result = text({ max: 254 })(value, name);
  if (!EMAIL.test(result)) {
    throw badRequest(`${name} must be a valid email address`);
  }
  return result;
};

// bcrypt ignores everything after 72 bytes, so longer passwords are refused
// instead of silently shortened.
export const newPassword = (value, name) => {
  const result = text({ min: 8, max: 72, trim: false })(value, name);
  if (Buffer.byteLength(result) > 72) throw badRequest(`${name} is too long`);
  return result;
};

export const uuid = (value, name) => {
  if (typeof value !== "string" || !UUID.test(value)) {
    throw badRequest(`${name} is not a valid id`);
  }
  return value.toLowerCase();
};

export const slug = (value, name) => {
  if (typeof value !== "string" || !SLUG.test(value)) {
    throw badRequest(`${name} is not valid`);
  }
  return value;
};

export const oneOf = (options) => (value, name) => {
  if (!options.includes(value)) {
    throw badRequest(`${name} must be one of: ${options.join(", ")}`);
  }
  return value;
};

export const integer =
  ({ min, max }) =>
  (value, name) => {
    if (!Number.isInteger(value) || value < min || value > max) {
      throw badRequest(`${name} must be a whole number from ${min} to ${max}`);
    }
    return value;
  };

/** A whole number in a query string, where every value arrives as text. */
export const integerText = (range) => (value, name) => {
  const isDigits = typeof value === "string" && /^\d{1,9}$/.test(value);
  return integer(range)(isDigits ? Number(value) : NaN, name);
};

export const amount = (value, name) => {
  if (!Number.isFinite(value) || value < 0) {
    throw badRequest(`${name} must be a positive number`);
  }
  return value;
};

export const listOf =
  (rule, { max }) =>
  (value, name) => {
    if (!Array.isArray(value) || value.length === 0) {
      throw badRequest(`${name} must be a list with at least one entry`);
    }
    if (value.length > max) {
      throw badRequest(`${name} can have at most ${max} entries`);
    }
    return value.map((entry) => rule(entry, `${name} entry`));
  };

/** Skips the rule for a value that was not sent. */
export const optional = (rule) => (value, name) =>
  value === undefined || value === null ? undefined : rule(value, name);

/** Checks an object field by field and refuses fields without a rule. */
export const object = (rules) => (value, name) => {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw badRequest(`${name} must be an object`);
  }
  const notAllowed = validateAllowedFields(value, Object.keys(rules));
  if (notAllowed) throw badRequest(validationErrorMessage([notAllowed]));

  return Object.fromEntries(
    Object.entries(rules).map(([key, rule]) => [key, rule(value[key], key)]),
  );
};
