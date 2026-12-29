/** An error whose message is written for, and safe to show to, the client. */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export default HttpError;
