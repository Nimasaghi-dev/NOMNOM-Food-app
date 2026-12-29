// Load our .env variables, before any other module can read them
import "dotenv/config";
import { fileURLToPath } from "url";

import createApp from "./app.js";
import { assertSecureConfig, isProduction } from "./config.js";
import { logInfo, logError } from "./util/logging.js";
import connectDB from "./db/connectDB.js";

// The environment should set the port
const port = process.env.PORT;

if (port == null) {
  // If this fails, make sure you have created a `.env` file in the right place with the PORT set
  logError(new Error("Cannot find a PORT number, did you create a .env file?"));
}

/****** Host our client code for Heroku *****/
/**
 * We only want to host our client code when in production mode as we then want to use the production build that is built in the dist folder.
 * When not in production, don't host the files, but the development version of the app can connect to the backend itself.
 */
const clientDir = isProduction()
  ? fileURLToPath(new URL("../../client/dist", import.meta.url))
  : undefined;

const startServer = async () => {
  try {
    assertSecureConfig();
    const app = createApp({ clientDir });
    await connectDB();
    app.listen(port, () => {
      logInfo(`Server started on port ${port}`);
    });
  } catch (error) {
    logError(error);
    process.exit(1);
  }
};

// Start the server
startServer();
