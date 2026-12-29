/**
 * Runs the API against a real PostgreSQL database, to prove what the in-memory
 * stand-in cannot: the migrations, real queries and simultaneous requests.
 *
 * Everything is created under random names and nothing else is touched, but it
 * still refuses to run on a database that is not named as a test database.
 */
import request from "supertest";
import createApp from "../app.js";
import prisma from "../db/prisma.js";
import { CLIENT_URL, setTestEnv } from "../__testUtils__/fixtures.js";

// Hoisted above the imports by Jest, so Prisma never sees another database
jest.mock("../db/prisma.js", () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || !/(^|[_-])test($|[_-])/i.test(new URL(url).pathname.slice(1))) {
    throw new Error(
      "Set TEST_DATABASE_URL to a separate database with 'test' in its name",
    );
  }
  const { PrismaClient } = jest.requireActual("@prisma/client");
  return {
    __esModule: true,
    default: new PrismaClient({ datasources: { db: { url } } }),
  };
});

const run = Math.random().toString(36).slice(2, 10);
const PASSWORD = "correct horse";
let app;
let dishes;

const send = (method, path, cookie, body) => {
  const req = request(app)[method](path).set("Origin", CLIENT_URL);
  if (cookie) req.set("Cookie", cookie);
  return req.send(body);
};
const cookieFrom = (res) => res.headers["set-cookie"][0].split(";")[0];
const signUp = async (name) =>
  cookieFrom(
    await send("post", "/api/signup", null, {
      email: `${name}-${run}@example.com`,
      username: `${name}-${run}`,
      password: PASSWORD,
    }),
  );
const logIn = async (name) =>
  cookieFrom(
    await send("post", "/api/login", null, {
      email: `${name}-${run}@example.com`,
      password: PASSWORD,
    }),
  );
const placeOrder = (cookie, body) =>
  send("post", "/api/order", cookie, {
    items: [{ id: dishes[0].id, quantity: 3 }],
    address: "Dam 1",
    ...body,
  });

beforeAll(async () => {
  dishes = await Promise.all(
    ["one", "two"].map(async (name, i) => {
      const restaurant = await prisma.restaurant.create({
        data: {
          name,
          slug: `${name}-${run}`,
          email: `${name}-${run}@restaurant.example`,
          address: "x",
          phone: "x",
          cuisine: "x",
        },
      });
      return prisma.item.create({
        data: {
          restaurantId: restaurant.id,
          food_name: `Dish ${name}`,
          description: "x",
          price: 9.99 + i,
          category: "starter",
          imgId: i,
        },
      });
    }),
  );
});

beforeEach(() => {
  setTestEnv();
  app = createApp();
});

afterAll(() => prisma.$disconnect());

it("revokes one session at a time", async () => {
  const phone = await signUp("alice");
  const laptop = await logIn("alice");
  expect((await send("get", "/api/order", phone)).status).toBe(200);

  expect((await send("post", "/api/logout", phone)).status).toBe(200);

  expect((await send("get", "/api/order", phone)).status).toBe(401);
  expect((await placeOrder(phone)).status).toBe(401);
  expect((await send("get", "/api/order", laptop)).status).toBe(200);
});

it("prices orders from the menu and keeps restaurants apart", async () => {
  const cookie = await signUp("bob");
  const order = await placeOrder(cookie, { total_amount: 29.97 });
  expect(order.status).toBe(201);
  expect(order.body.result.total_amount).toBe(29.97);
  expect((await placeOrder(cookie, { total_amount: 0.01 })).status).toBe(409);

  const mixed = dishes.map(({ id }) => ({ id, quantity: 1 }));
  expect((await placeOrder(cookie, { items: mixed })).status).toBe(400);
  expect((await send("get", "/api/order", cookie)).body).toHaveLength(1);
});

it("keeps orders private and only changes pending ones", async () => {
  const carol = await signUp("carol");
  const dave = await signUp("dave");
  const { body } = await placeOrder(carol);
  const { id } = body.result;
  const path = `/api/order/${id}`;
  const change = { address: "New street 2" };

  expect((await send("put", path, dave, change)).status).toBe(404);
  expect((await send("delete", path, dave)).status).toBe(404);
  expect((await send("get", "/api/order", dave)).body).toEqual([]);

  const changed = await send("put", path, carol, change);
  expect(changed.status).toBe(200);
  // Fields that were not sent keep their value
  expect(changed.body).toMatchObject({
    ...change,
    paymentMethod: "Cash",
    total_amount: 29.97,
  });

  for (const status of ["completed", "on the way", "delivered"]) {
    await prisma.order.update({ where: { id }, data: { status } });
    expect((await send("put", path, carol, change)).status).toBe(409);
    expect((await send("delete", path, carol)).status).toBe(409);
  }
  await prisma.order.update({ where: { id }, data: { status: "pending" } });
  expect((await send("delete", path, carol)).status).toBe(204);
});

it("does not change an order that is picked up at that very moment", async () => {
  const cookie = await signUp("erin");
  const { id } = (await placeOrder(cookie)).body.result;
  const path = `/api/order/${id}`;
  let change;
  let remove;

  // The kitchen has updated the row but not committed yet: both requests have
  // to wait for it, and must then see the new status
  await prisma.$transaction(async (kitchen) => {
    await kitchen.order.update({
      where: { id },
      data: { status: "completed" },
    });
    change = send("put", path, cookie, { address: "Late" }).then((r) => r);
    remove = send("delete", path, cookie).then((r) => r);
    await new Promise((resolve) => setTimeout(resolve, 700));
  });

  expect((await change).status).toBe(409);
  expect((await remove).status).toBe(409);
  const order = await prisma.order.findUnique({ where: { id } });
  expect(order).toMatchObject({ status: "completed", address: "Dam 1" });
});

it("creates one account when two signups arrive together", async () => {
  const body = {
    email: `frank-${run}@example.com`,
    username: `frank-${run}`,
    password: PASSWORD,
  };
  const responses = await Promise.all([
    send("post", "/api/signup", null, body),
    send("post", "/api/signup", null, body),
  ]);
  expect(responses.map((res) => res.status).sort()).toEqual([201, 400]);
});

it("deletes the sessions of a deleted user", async () => {
  const cookie = await signUp("grace");
  const email = `grace-${run}@example.com`;
  const user = await prisma.user.delete({ where: { email } });
  expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  expect((await send("get", "/api/order", cookie)).status).toBe(401);
});
