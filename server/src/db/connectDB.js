import prisma from "./prisma.js";
import { isProduction } from "../config.js";
import { logInfo } from "../util/logging.js";

const connectDB = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Did you create a .env file in the server folder (and start Postgres with `docker compose up -d`)?",
    );
  }

  // Verify the connection up front so startup fails fast with a clear message.
  await prisma.$connect();
  logInfo("PostgreSQL connected via Prisma");

  // In local dev, seed demo data automatically when the database is empty so
  // the home and menu pages have something to show on first run. Seeding only
  // adds data: it never runs when there is any restaurant, dish or order.
  if (!isProduction()) {
    const { isMenuDataEmpty, seedDatabase } = await import("./seedDB.js");
    if (await isMenuDataEmpty()) {
      await seedDatabase();
      logInfo("Database was empty — seeded demo restaurant and menu items");
    }
  }

  // Idempotent: adds restaurant slugs and the demo restaurants when
  // they are missing. Never touches users, orders or existing menu items.
  const { ensureDemoRestaurants } = await import("./demoRestaurants.js");
  if (await ensureDemoRestaurants()) {
    logInfo("Added demo restaurants and their menus");
  }
};

export default connectDB;
