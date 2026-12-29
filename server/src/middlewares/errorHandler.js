import HttpError from "../util/HttpError.js";
import { logError } from "../util/logging.js";

// Client errors raised by Express itself (e.g. malformed JSON)
const CLIENT_ERRORS = {
  400: "The request could not be read",
  404: "Not found",
  413: "The request is too large",
  415: "This type of request is not supported",
};

export const notFound = (req, res, next) =>
  next(new HttpError(404, "Not found"));

/**
 * The only place that turns errors into responses. Only an HttpError carries a
 * message meant for clients: all other details go to the server log.
 */
// Express recognises an error handler by its four parameters
const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  let status = 500;
  let message = "Something went wrong, please try again later";
  if (error instanceof HttpError) {
    ({ status, message } = error);
  } else if (CLIENT_ERRORS[error?.status]) {
    ({ status } = error);
    message = CLIENT_ERRORS[status];
  } else {
    logError(error);
  }
  // Some endpoints used to report errors as `msg`, others as `message`
  return res.status(status).json({ success: false, message, msg: message });
};

export default errorHandler;
