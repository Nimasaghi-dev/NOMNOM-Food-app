import request from "supertest";
import createApp from "../app.js";
import prisma from "../db/prisma.js";
import {
  CLIENT_URL,
  cookieOf,
  createWorld,
  setTestEnv,
} from "../__testUtils__/fixtures.js";

jest.mock("../db/prisma.js", () => ({
  __esModule: true,
  default: jest.requireActual("../__testUtils__/fakePrisma.js").default(),
}));

let app;
let world;

beforeEach(async () => {
  setTestEnv();
  world = await createWorld(prisma);
  app = createApp();
});

const send = (method, path, user, body) => {
  const req = request(app)[method](path).set("Origin", CLIENT_URL);
  if (user) req.set("Cookie", cookieOf(user));
  return req.send(body);
};
const placeOrder = (body, user = world.alice) =>
  send("post", "/api/order", user, { address: "Dam 1", ...body });
const line = (dish, quantity = 1) => ({ id: dish.id, quantity });

describe("prices and totals", () => {
  it("accepts the order the checkout page sends", async () => {
    const { pizza, salad, pizzeria, alice } = world;
    const cartLine = (dish) => ({
      id: dish.id,
      name: dish.food_name,
      price: dish.price,
      quantity: 1,
      imgId: dish.imgId,
    });
    const res = await placeOrder({
      items: [
        cartLine(pizza),
        cartLine(pizza),
        cartLine(pizza),
        cartLine(salad),
      ],
      restaurant_id: pizzeria.id,
      total_amount: 9.99 + 9.99 + 9.99 + 6.5,
      paymentMethod: "Cash on Delivery",
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.result).toMatchObject({
      total_amount: 36.47,
      userId: alice.id,
      restaurantId: pizzeria.id,
      status: "pending",
      paymentMethod: "Cash on Delivery",
    });
    expect(res.body.result.items).toHaveLength(2);
    expect(res.body.result.items[0]).toMatchObject({
      name: "Margherita",
      price: 9.99,
      quantity: 3,
    });
  });

  it("ignores manipulated names and prices", async () => {
    const res = await placeOrder({
      items: [{ ...line(world.pizza, 2), price: 0.01, name: "Free" }],
    });
    expect(res.status).toBe(201);
    expect(res.body.result.total_amount).toBe(19.98);
    expect(res.body.result.items[0]).toMatchObject({
      price: 9.99,
      name: "Margherita",
    });
  });

  it("refuses a total that differs from the menu", async () => {
    const res = await placeOrder({
      items: [line(world.pizza)],
      total_amount: 0.01,
    });
    expect(res.status).toBe(409);
    expect(prisma.tables.order).toHaveLength(0);
  });

  it.each([0, -1, 1.5, 100, "2", null, { gt: 0 }])(
    "refuses quantity %j",
    async (quantity) => {
      const res = await placeOrder({
        items: [{ id: world.pizza.id, quantity }],
      });
      expect(res.status).toBe(400);
      expect(prisma.tables.order).toHaveLength(0);
    },
  );

  it("refuses too many portions spread over several lines", async () => {
    const res = await placeOrder({
      items: [line(world.pizza, 60), line(world.pizza, 60)],
    });
    expect(res.status).toBe(400);
  });

  it.each([
    "nope",
    1,
    null,
    { not: "x" },
    "00000000-0000-4000-8000-000000000000",
  ])("refuses item id %j", async (id) => {
    const res = await placeOrder({ items: [{ id, quantity: 1 }] });
    expect(res.status).toBe(400);
    expect(prisma.tables.order).toHaveLength(0);
  });

  it.each([[[]], [undefined], ["x"], [{ length: 1 }]])(
    "refuses items %j",
    async (items) => {
      expect((await placeOrder({ items })).status).toBe(400);
    },
  );
});

describe("one restaurant per order", () => {
  it("refuses dishes of two restaurants", async () => {
    const res = await placeOrder({
      items: [line(world.pizza), line(world.curry)],
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/one restaurant/);
    expect(prisma.tables.order).toHaveLength(0);
  });

  it("refuses a restaurant that does not match the dishes", async () => {
    const res = await placeOrder({
      items: [line(world.pizza)],
      restaurant_id: world.zafraan.id,
    });
    expect(res.status).toBe(400);
  });
});

describe("protected fields", () => {
  it.each([
    ["userId", "someone"],
    ["status", "delivered"],
    ["id", "x"],
    ["createdAt", "2020-01-01"],
  ])("refuses %s on a new order", async (field, value) => {
    const res = await placeOrder({
      items: [line(world.pizza)],
      [field]: value,
    });
    expect(res.status).toBe(400);
    expect(prisma.tables.order).toHaveLength(0);
  });

  it.each([
    ["total_amount", 0],
    ["status", "delivered"],
    ["items", []],
    ["userId", "someone"],
    ["restaurant_id", null],
    ["category", "x"],
  ])("refuses %s on an update", async (field, value) => {
    const { body } = await placeOrder({ items: [line(world.pizza)] });
    const before = { ...prisma.tables.order[0] };
    const res = await send("put", `/api/order/${body.result.id}`, world.alice, {
      address: "New street 2",
      [field]: value,
    });
    expect(res.status).toBe(400);
    expect(prisma.tables.order[0]).toEqual(before);
  });

  it("lets the owner change the address and nothing else", async () => {
    const { body } = await placeOrder({ items: [line(world.pizza)] });
    const res = await send("put", `/api/order/${body.result.id}`, world.alice, {
      address: "New street 2",
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      address: "New street 2",
      total_amount: 9.99,
      status: "pending",
      paymentMethod: "Cash",
    });
  });

  it.each([{ set: "x" }, 5, "", " ", "a".repeat(301), "a\u0000b"])(
    "refuses address %j",
    async (address) => {
      const res = await placeOrder({ items: [line(world.pizza)], address });
      expect(res.status).toBe(400);
    },
  );
});

describe("order lifecycle", () => {
  const placeWithStatus = async (status) => {
    const { body } = await placeOrder({ items: [line(world.pizza)] });
    Object.assign(prisma.tables.order[0], { status });
    return `/api/order/${body.result.id}`;
  };
  const change = { address: "New street 2" };

  // The last three do not exist today: a status nobody thought of is refused
  it.each([
    "completed",
    "on the way",
    "delivered",
    "being prepared",
    "Pending",
    "",
  ])("refuses to change or delete an order that is %j", async (status) => {
    const path = await placeWithStatus(status);
    const before = { ...prisma.tables.order[0] };

    const put = await send("put", path, world.alice, change);
    const remove = await send("delete", path, world.alice);
    expect([put.status, remove.status]).toEqual([409, 409]);
    expect(prisma.tables.order).toEqual([before]);
  });

  it("does not tell other users about the status of an order", async () => {
    const path = await placeWithStatus("delivered");
    expect((await send("put", path, world.bob, change)).status).toBe(404);
    expect((await send("delete", path, world.bob)).status).toBe(404);
  });

  it("checks the status in the same query that writes", async () => {
    const path = await placeWithStatus("pending");
    prisma.order.updateMany.mockClear();
    prisma.order.deleteMany.mockClear();
    expect((await send("put", path, world.alice, change)).status).toBe(200);
    expect((await send("delete", path, world.alice)).status).toBe(204);
    [prisma.order.updateMany, prisma.order.deleteMany].forEach((query) => {
      expect(query.mock.calls[0][0].where).toMatchObject({
        status: "pending",
        userId: world.alice.id,
      });
    });
  });
});

describe("authorization", () => {
  it.each([
    ["get", "/api/order"],
    ["post", "/api/order"],
    ["put", "/api/order/00000000-0000-4000-8000-000000000000"],
    ["delete", "/api/order/00000000-0000-4000-8000-000000000000"],
  ])("refuses %s %s without a login", async (method, path) => {
    expect((await send(method, path)).status).toBe(401);
  });

  it("keeps orders private to their owner", async () => {
    const { body } = await placeOrder({ items: [line(world.pizza)] });
    const path = `/api/order/${body.result.id}`;

    const list = await send("get", "/api/order", world.bob);
    expect(list.body).toEqual([]);
    const change = { address: "Bob's house" };
    expect((await send("put", path, world.bob, change)).status).toBe(404);
    expect((await send("delete", path, world.bob)).status).toBe(404);
    expect(prisma.tables.order[0].address).toBe("Dam 1");

    const own = await send("get", "/api/order", world.alice);
    expect(own.body).toHaveLength(1);
    expect((await send("delete", path, world.alice)).status).toBe(204);
    expect(prisma.tables.order).toHaveLength(0);
  });

  it("refuses a malformed order id before querying", async () => {
    prisma.order.findFirst.mockClear();
    const res = await send("delete", "/api/order/not-an-id", world.alice);
    expect(res.status).toBe(400);
    expect(prisma.order.findFirst).not.toHaveBeenCalled();
  });

  it("limits how many orders one user can place", async () => {
    const statuses = [];
    for (let i = 0; i < 31; i += 1) {
      statuses.push((await placeOrder({ items: [] })).status);
    }
    expect(statuses.slice(0, 30)).toEqual(Array(30).fill(400));
    expect(statuses[30]).toBe(429);
    expect((await placeOrder({ items: [] }, world.bob)).status).toBe(400);
  });
});
