import jwt from "jsonwebtoken";

const ALGORITHM = "HS256";

export const SESSION_LIFETIME_MS = 3 * 24 * 60 * 60 * 1000;

const createSecretToken = ({ id, userId }) => {
  return jwt.sign({ id: userId, sid: id }, process.env.TOKEN_KEY, {
    algorithm: ALGORITHM,
    expiresIn: SESSION_LIFETIME_MS / 1000,
  });
};

/**
 * The session and user id in a token, or null when it is invalid, forged,
 * expired or from before sessions existed. This only proves that we made the
 * token: whether the session still exists is up to the database.
 */
export const readSecretToken = (token) => {
  try {
    const { id, sid } = jwt.verify(token, process.env.TOKEN_KEY, {
      algorithms: [ALGORITHM],
    });
    const isComplete = typeof id === "string" && typeof sid === "string";
    return isComplete ? { id: sid, userId: id } : null;
  } catch (error) {
    return null;
  }
};

export default createSecretToken;
