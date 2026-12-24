import prisma from "../db/prisma.js";
import { PIZZA_SLUG } from "../db/demoRestaurants.js";
import { logError } from "../util/logging.js";

// Expose `_id` so the frontend (which keys items by _id) keeps working.
const withId = (item) => ({ ...item, _id: item.id });

/**
 * Paginated menu of one restaurant, optionally limited to a category.
 * The restaurant is picked with ?restaurant=<slug> and defaults to the
 * pizzeria, so the original /api/menu routes keep returning its dishes only.
 */
export const getItem = async (req, res, filter) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const where = {
      restaurant: { slug: req.query.restaurant || PIZZA_SLUG },
      ...(filter ? { category: filter } : {}),
    };

    const [items, totalItems] = await Promise.all([
      prisma.item.findMany({
        where,
        skip,
        take: limit,
        orderBy: { imgId: "asc" },
      }),
      prisma.item.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    res.status(200).json({
      success: true,
      result: items.map(withId),
      totalPages,
      currentPage: page,
    });
  } catch (error) {
    logError(error);
    res.status(500).json({
      success: false,
      msg: "Unable to get items, try again later",
    });
  }
};

/** The complete menu of one restaurant (used by pages that group by course). */
export const getRestaurantMenu = async (req, res) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug: req.params.slug },
    });
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, msg: "Restaurant not found" });
    }

    const items = await prisma.item.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { imgId: "asc" },
    });

    res.status(200).json({
      success: true,
      result: {
        restaurant: { ...restaurant, _id: restaurant.id },
        items: items.map(withId),
      },
    });
  } catch (error) {
    logError(error);
    res.status(500).json({
      success: false,
      msg: "Unable to get the menu, try again later",
    });
  }
};
