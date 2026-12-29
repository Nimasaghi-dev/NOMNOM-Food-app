import express from "express";
import { getRestaurants } from "../controllers/restaurants.js";
import { getRestaurantMenu } from "../controllers/menu.js";
import asyncHandler from "../util/asyncHandler.js";

const router = express.Router();

// GET /api/restaurants — all restaurants
router.get("/", asyncHandler(getRestaurants));

// GET /api/restaurants/:slug/menu — one restaurant with its complete menu
router.get("/:slug/menu", asyncHandler(getRestaurantMenu));

export default router;
