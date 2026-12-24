import express from "express";
import { getRestaurants } from "../controllers/restaurants.js";
import { getRestaurantMenu } from "../controllers/menu.js";

const router = express.Router();

// GET /api/restaurants — all restaurants
router.get("/", getRestaurants);

// GET /api/restaurants/:slug/menu — one restaurant with its complete menu
router.get("/:slug/menu", getRestaurantMenu);

export default router;
