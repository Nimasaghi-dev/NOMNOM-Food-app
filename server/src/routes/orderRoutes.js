import express from "express";
import prisma from "../db/prisma.js";
import requireAuth from "../middlewares/requireAuth.js";

const router = express.Router();

// Every order route needs a logged in user, and users only see their own orders
router.use(requireAuth);

const withId = (order) => ({ ...order, _id: order.id });

// Find an order by id, but only if it belongs to the logged in user
const findOwnOrder = (id, userId) =>
  prisma.order.findFirst({ where: { id, userId } });

// Getting the orders of the logged in user, newest first
router.get("/", async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(orders.map(withId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new order
router.post("/", async (req, res) => {
  try {
    const { restaurant_id, total_amount, items, paymentMethod, address } =
      req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Your order has no items" });
    }
    if (!address || !String(address).trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide a delivery address" });
    }

    const newOrder = await prisma.order.create({
      data: {
        userId: req.user.id,
        // Only link a restaurant if one was provided (FK is optional)
        restaurantId: restaurant_id || null,
        total_amount,
        items,
        ...(paymentMethod ? { paymentMethod } : {}),
        address,
        // status defaults to "pending" as defined in the Prisma schema
      },
    });

    // useFetch on the client checks for success: true before calling onSuccess
    res.status(201).json({ success: true, result: withId(newOrder) });
  } catch (error) {
    res.status(400).json({ success: false, msg: error.message });
  }
});

// Update an order
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      restaurant_id,
      total_amount,
      status,
      category,
      items,
      address,
      paymentMethod,
    } = req.body;

    if (!(await findOwnOrder(id, req.user.id))) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Whitelist updatable fields so callers can't write arbitrary columns
    const data = {};
    if (restaurant_id !== undefined) data.restaurantId = restaurant_id || null;
    if (total_amount !== undefined) data.total_amount = total_amount;
    if (status !== undefined) data.status = status;
    if (category !== undefined) data.category = category;
    if (items !== undefined) data.items = items;
    if (address !== undefined) data.address = address;
    if (paymentMethod !== undefined) data.paymentMethod = paymentMethod;

    const updateOrder = await prisma.order.update({ where: { id }, data });
    res.json(withId(updateOrder));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete an order
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!(await findOwnOrder(id, req.user.id))) {
      return res.status(404).json({ message: "Order not found" });
    }

    await prisma.order.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
