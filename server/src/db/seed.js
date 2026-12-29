// CLI entry point: run with `npm run seed` (from the server folder).
import "dotenv/config";
import prisma from "./prisma.js";
import { clearMenuData, isMenuDataEmpty, seedDatabase } from "./seedDB.js";
import { isProduction } from "../config.js";
import { logError, logInfo } from "../util/logging.js";

const RESET_FLAG = "--reset";

const runSeed = async () => {
  if (!(await isMenuDataEmpty())) {
    if (isProduction()) {
      throw new Error("Refusing to replace the data of a production database");
    }
    if (!process.argv.includes(RESET_FLAG)) {
      throw new Error(
        `The database already has data. To DELETE all restaurants, dishes, orders and reviews and start over, run: npm run seed -- ${RESET_FLAG}`,
      );
    }
    await clearMenuData();
  }
  await seedDatabase();
  logInfo("Database seeded successfully!");
};

try {
  await runSeed();
} catch (error) {
  logError(`Seed error: ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
