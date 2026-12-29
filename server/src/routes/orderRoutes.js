import express from "express";
import prisma from "../db/prisma.js";
import createRateLimiter from "../middlewares/rateLimit.js";
import requireAuth from "../middlewares/requireAuth.js";
import { noStore } from "../middlewares/securityHeaders.js";
import asyncHandler from "../util/asyncHandler.js";
import HttpError from "../util/HttpError.js";
import {
  amount,
  badRequest,
  integer,
  integerText,
  listOf,
  object,
  oneOf,
  optional,
  text,
  uuid,
} from "../util/validation.js";

const MAX_PORTIONS_PER_DISH = 99;
const MAX_PAGE_SIZE = 100;

// The labels the checkout page sends
const PAYMENT_METHODS = [
  "Cash",
  "Cash on Delivery",
  "Credit / Debit Card",
  "PayPal",
];

const address = text({ max: 300 });
const paymentMethod = optional(oneOf(PAYMENT_METHODS));

const readNewOrder = object({
  items: listOf(
    object({
      id: uuid,
      quantity: integer({ min: 1, max: MAX_PORTIONS_PER_DISH }),
      // The checkout also sends what it showed the customer. These are accepted
      // so it keeps working, but never used: the menu in the database decides.
      name: optional(text({ max: 200 })),
      price: optional(amount),
      imgId: optional(integer({ min: 0, max: 1000000 })),
    }),
    { max: 200 },
  ),
  restaurant_id: optional(uuid),
  // The total the customer saw. Only compared with the real one, never stored.
  total_amount: optional(amount),
  address,
  paymentMethod,
});

// Prices, totals, dishes, restaurant, owner and status are not for customers
const readOrderChanges = object({ address: optional(address), paymentMethod });

const readPagination = object({
  page: optional(integerText({ min: 1, max: 10000 })),
  limit: optional(integerText({ min: 1, max: MAX_PAGE_SIZE })),
});

const withId = (order) => ({ ...order, _id: order.id });

const toCents = (price) => Math.round(price * 100);

/**
 * Turns the ordered ids and quantities into order lines and a total, using only
 * what the menu in the database says. The cart sends one line per portion, so
 * lines of the same dish are added up.
 */
const priceOrder = async (orderedItems, restaurantId) => {
  const quantities = new Map();
  orderedItems.forEach(({ id, quantity }) => {
    quantities.set(id, (quantities.get(id) ?? 0) + quantity);
  });
  if (Math.max(...quantities.values()) > MAX_PORTIONS_PER_DISH) {
    throw badRequest(
      `You can order at most ${MAX_PORTIONS_PER_DISH} portions of a dish`,
    );
  }

  const dishes = await prisma.item.findMany({
    where: { id: { in: [...quantities.keys()] } },
  });
  if (dishes.length !== quantities.size) {
    throw badRequest(
      "Some dishes are no longer on the menu. Please remove them from your cart.",
    );
  }

  const [{ restaurantId: orderRestaurantId }] = dishes;
  if (
    dishes.some((dish) => dish.restaurantId !== orderRestaurantId) ||
    (restaurantId && restaurantId !== orderRestaurantId)
  ) {
    throw badRequest("An order can only have dishes of one restaurant");
  }

  const totalCents = dishes.reduce(
    (total, dish) => total + toCents(dish.price) * quantities.get(dish.id),
    0,
  );
  return {
    restaurantId: orderRestaurantId,
    totalCents,
    items: dishes.map((dish) => ({
      id: dish.id,
      name: dish.food_name,
      price: dish.price,
      quantity: quantities.get(dish.id),
      imgId: dish.imgId,
    })),
  };
};

// Customers may only change an order nobody has started on. Every other status
// ("completed", "on the way", "delivered" and any added later) is refused.
const changeableOrder = (id, userId) => ({ id, userId, status: "pending" });

/**
 * Explains why no changeable order was found. Ids that do not exist and orders
 * of other users get the same answer.
 */
const orderRefused = async (id, userId) => {
  const order = await prisma.order.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  return order
    ? new HttpError(409, "This order can no longer be changed")
    : new HttpError(404, "Order not found");
};

const createOrderRouter = () => {
  const router = express.Router();

  // Every order route needs a logged in user, and users only see their own orders
  router.use(noStore, requireAuth);

  const limitChanges = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 30,
    key: (req) => req.user.id,
  });

  // Getting the orders of the logged in user, newest first
  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { page = 1, limit = MAX_PAGE_SIZE } = readPagination(
        req.query,
        "Query",
      );
      const orders = await prisma.order.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      });
      res.json(orders.map(withId));
    }),
  );

  // Create a new order
  router.post(
    "/",
    limitChanges,
    asyncHandler(async (req, res) => {
      const order = readNewOrder(req.body, "Body");
      const { restaurantId, items, totalCents } = await priceOrder(
        order.items,
        order.restaurant_id,
      );

      // Never charge a different total than the customer agreed to
      if (
        order.total_amount !== undefined &&
        toCents(order.total_amount) !== totalCents
      ) {
        throw new HttpError(
          409,
          "The menu prices have changed. Please remove the dishes from your cart and add them again.",
        );
      }

      const newOrder = await prisma.order.create({
        data: {
          userId: req.user.id,
          restaurantId,
          total_amount: totalCents / 100,
          items,
          address: order.address,
          ...(order.paymentMethod
            ? { paymentMethod: order.paymentMethod }
            : {}),
          // status defaults to "pending" as defined in the Prisma schema
        },
      });

      // useFetch on the client checks for success: true before calling onSuccess
      res.status(201).json({ success: true, result: withId(newOrder) });
    }),
  );

  // Update the delivery address or payment method of a pending order
  router.put(
    "/:id",
    limitChanges,
    asyncHandler(async (req, res) => {
      const id = uuid(req.params.id, "Order id");
      const data = readOrderChanges(req.body, "Body");

      // The status is part of the write itself, so an order that is picked up
      // at this very moment cannot slip through
      const { count } = await prisma.order.updateMany({
        where: changeableOrder(id, req.user.id),
        data,
      });
      if (count === 0) throw await orderRefused(id, req.user.id);

      const order = await prisma.order.findFirst({
        where: { id, userId: req.user.id },
      });
      if (!order) throw new HttpError(404, "Order not found");
      res.json(withId(order));
    }),
  );

  // Delete a pending order
  router.delete(
    "/:id",
    limitChanges,
    asyncHandler(async (req, res) => {
      const id = uuid(req.params.id, "Order id");

      const { count } = await prisma.order.deleteMany({
        where: changeableOrder(id, req.user.id),
      });
      if (count === 0) throw await orderRefused(id, req.user.id);
      res.status(204).send();
    }),
  );

  return router;
};

export default createOrderRouter;
