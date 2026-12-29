/** Passes rejections of an async handler to Express, which v4 does not do. */
const asyncHandler = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } catch (error) {
    next(error);
  }
};

export default asyncHandler;
