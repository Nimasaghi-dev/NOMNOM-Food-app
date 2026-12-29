import express from "express";

import { areTestRoutesEnabled } from "./config.js";
import prisma from "./db/prisma.js";
import asyncHandler from "./util/asyncHandler.js";
import HttpError from "./util/HttpError.js";

const testRouter = express.Router();

// Used by Cypress/e2e tests to reset the database to a known state.
// This router is only mounted when areTestRoutesEnabled() (see config.js), and
// we double-check here so it can never wipe a real database.
testRouter.post(
  "/seed",
  asyncHandler(async (req, res) => {
    if (!areTestRoutesEnabled()) throw new HttpError(404, "Not found");

    // Clear everything (FK order matters).
    await prisma.order.deleteMany();
    await prisma.review.deleteMany();
    await prisma.item.deleteMany();
    await prisma.restaurant.deleteMany();
    await prisma.user.deleteMany();

    await prisma.user.create({
      data: {
        username: "Rob",
        email: "rob@hackyourfuture.net",
        password: "seeded-test-user",
      },
    });

    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true },
    });
    res.status(201).json({ success: true, data: { users } });
  }),
);

export default testRouter;
