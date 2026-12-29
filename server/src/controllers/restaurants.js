import prisma from "../db/prisma.js";

export const getRestaurants = async (req, res) => {
  const restaurants = await prisma.restaurant.findMany({
    orderBy: { createdAt: "asc" },
  });
  // Return the same {success, result} shape used by every other endpoint,
  // exposing `_id` so the frontend can key restaurants the same way as before.
  res.status(200).json({
    success: true,
    result: restaurants.map((r) => ({ ...r, _id: r.id })),
  });
};
