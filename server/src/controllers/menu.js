import prisma from "../db/prisma.js";
import { PIZZA_SLUG } from "../db/demoRestaurants.js";
import HttpError from "../util/HttpError.js";
import { integerText, object, optional, slug } from "../util/validation.js";

const DEFAULT_PAGE_SIZE = 6;
const MAX_PAGE_SIZE = 100;

const readMenuQuery = object({
  page: optional(integerText({ min: 1, max: 10000 })),
  limit: optional(integerText({ min: 1, max: MAX_PAGE_SIZE })),
  restaurant: optional(slug),
});

// Expose `_id` so the frontend (which keys items by _id) keeps working.
const withId = (item) => ({ ...item, _id: item.id });

/**
 * Paginated menu of one restaurant, optionally limited to a category.
 * The restaurant is picked with ?restaurant=<slug> and defaults to the
 * pizzeria, so the original /api/menu routes keep returning its dishes only.
 */
export const getItem = async (req, res, filter) => {
  const {
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
    restaurant = PIZZA_SLUG,
  } = readMenuQuery(req.query, "Query");

  const where = {
    restaurant: { slug: restaurant },
    ...(filter ? { category: filter } : {}),
  };

  const [items, totalItems] = await Promise.all([
    prisma.item.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { imgId: "asc" },
    }),
    prisma.item.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    result: items.map(withId),
    totalPages: Math.ceil(totalItems / limit),
    currentPage: page,
  });
};

/** The complete menu of one restaurant (used by pages that group by course). */
export const getRestaurantMenu = async (req, res) => {
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: slug(req.params.slug, "Restaurant") },
  });
  if (!restaurant) throw new HttpError(404, "Restaurant not found");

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
};
