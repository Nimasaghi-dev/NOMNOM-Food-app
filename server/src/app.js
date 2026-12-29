import cors from "cors";
import express from "express";
import path from "path";
import cookieParser from "cookie-parser";

import {
  areTestRoutesEnabled,
  getTrustedOrigins,
  getTrustedProxyHops,
} from "./config.js";
import csrfProtection from "./middlewares/csrfProtection.js";
import errorHandler, { notFound } from "./middlewares/errorHandler.js";
import createRateLimiter from "./middlewares/rateLimit.js";
import securityHeaders from "./middlewares/securityHeaders.js";
import createAuthRouter from "./routes/authRoute.js";
import menuRouter from "./routes/menu.js";
import createOrderRouter from "./routes/orderRoutes.js";
import restaurantsRouter from "./routes/restaurants.js";
import testRouter from "./testRouter.js";

/**
 * Builds the Express app.
 *
 * clientDir - folder of the built client. When given, the app also serves the
 * client, for hosts where the site and the API share one address.
 */
const createApp = ({ clientDir } = {}) => {
  const app = express();
  const trustedOrigins = getTrustedOrigins();

  app.disable("x-powered-by");
  app.set("trust proxy", getTrustedProxyHops());
  // Plain key=value parsing, so ?a[b]=c cannot turn into an object
  app.set("query parser", "simple");

  app.use(securityHeaders);

  // Allow the frontend (running on a different port in dev) to make requests to this server.
  // credentials: true is required so the browser sends cookies (our JWT token) with every request.
  // This comes before everything that can refuse a request, so the frontend can read the reason.
  app.use(cors({ origin: trustedOrigins, credentials: true }));

  app.use("/api", createRateLimiter({ windowMs: 60 * 1000, max: 300 }));

  // Parse cookies (needed to read the JWT token set during login)
  app.use(cookieParser());

  app.use(csrfProtection(trustedOrigins));

  // Parse incoming JSON request bodies
  app.use(express.json({ limit: "100kb" }));

  // Auth routes: POST /api/signup, POST /api/login, POST /api/logout, POST /api/ (token verification)
  app.use("/api", createAuthRouter());

  // Menu routes: GET /api/menu, /api/menu/starters, /api/menu/pizzas, etc.
  app.use("/api/menu", menuRouter);

  // Restaurant routes: GET /api/restaurants, GET /api/restaurants/:slug/menu
  app.use("/api/restaurants", restaurantsRouter);

  // Order routes: GET/POST /api/order, PUT/DELETE /api/order/:id
  app.use("/api/order", createOrderRouter());

  // For cypress we want to provide an endpoint to seed our data
  if (areTestRoutesEnabled()) app.use("/api/test", testRouter);

  app.use("/api", notFound);

  if (clientDir) {
    app.use(express.static(clientDir));
    // Redirect * requests to give the client data
    app.get("*", (req, res) =>
      res.sendFile(path.join(clientDir, "index.html")),
    );
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

export default createApp;
