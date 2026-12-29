import request from "supertest";
import createApp from "../app.js";
import { assertSecureConfig } from "../config.js";
import connectDB from "../db/connectDB.js";
import prisma from "../db/prisma.js";
import { seedDatabase } from "../db/seedDB.js";
import createRateLimiter, { clientAddress } from "../middlewares/rateLimit.js";
import {
  CLIENT_URL,
  EVIL_ORIGIN,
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
let errorLog;

beforeEach(async () => {
  setTestEnv();
  world = await createWorld(prisma);
  app = createApp();
  jest.spyOn(console, "log").mockImplementation(() => {});
  errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

describe("menu", () => {
  it("returns the pizzeria's menu by default, in pages", async () => {
    const res = await request(app).get("/api/menu?page=2&limit=1");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      totalPages: 2,
      currentPage: 2,
    });
    expect(res.body.result.map((dish) => dish.food_name)).toEqual(["Salad"]);
  });

  it("returns the menu of a restaurant", async () => {
    const res = await request(app).get("/api/restaurants/zafraan/menu");
    expect(res.body.result.items.map((dish) => dish._id)).toEqual([
      world.curry.id,
    ]);
    const list = await request(app).get("/api/restaurants");
    expect(list.body.result).toHaveLength(2);
  });

  it.each([
    "limit=101",
    "limit=100000",
    "limit=0",
    "limit=-1",
    "limit=abc",
    "limit=1&limit=2",
    "page=0",
    "page=1.5",
    "page=99999999999",
    "restaurant[not]=x",
    "restaurant=a&restaurant=b",
    "restaurant=%00",
    "where=x",
  ])("refuses ?%s", async (query) => {
    prisma.item.findMany.mockClear();
    const res = await request(app).get(`/api/menu?${query}`);
    expect(res.status).toBe(400);
    expect(prisma.item.findMany).not.toHaveBeenCalled();
  });

  it("limits the pages of the order list too", async () => {
    const get = (query) =>
      request(app)
        .get(`/api/order${query}`)
        .set("Cookie", cookieOf(world.alice));
    expect((await get("?limit=101")).status).toBe(400);
    prisma.order.findMany.mockClear();
    expect((await get("")).status).toBe(200);
    expect(prisma.order.findMany.mock.calls[0][0].take).toBe(100);
  });

  it("answers 404 for an unknown restaurant and 400 for a bad name", async () => {
    const get = (name) => request(app).get(`/api/restaurants/${name}/menu`);
    expect((await get("unknown")).status).toBe(404);
    expect((await get("A'%20OR%201=1")).status).toBe(400);
  });
});

describe("error responses", () => {
  const SECRETS = /ECONN|5432|node_modules|at .*\.js|SyntaxError/;

  it("hides internal errors but logs them", async () => {
    const failure = () => new Error("connect ECONNREFUSED 10.0.0.1:5432");
    prisma.order.findMany.mockRejectedValueOnce(failure());
    prisma.restaurant.findMany.mockRejectedValueOnce(failure());
    const responses = [
      await request(app).get("/api/order").set("Cookie", cookieOf(world.alice)),
      await request(app).get("/api/restaurants"),
    ];
    responses.forEach((res) => {
      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.text).not.toMatch(SECRETS);
    });
    expect(errorLog).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["malformed JSON", "{bad", 400],
    ["a huge body", JSON.stringify({ email: "a".repeat(200000) }), 413],
  ])("does not leak a stack trace for %s", async (_, body, status) => {
    const res = await request(app)
      .post("/api/login")
      .set("Origin", CLIENT_URL)
      .type("json")
      .send(body);
    expect(res.status).toBe(status);
    expect(res.type).toBe("application/json");
    expect(res.text).not.toMatch(SECRETS);
  });

  it("answers unknown and malformed addresses with JSON", async () => {
    expect((await request(app).get("/api/nope")).status).toBe(404);
    const res = await request(app).get("/api/restaurants/%E0%A4%A/menu");
    expect(res.status).toBe(400);
    expect(res.text).not.toMatch(SECRETS);
  });
});

describe("headers and CORS", () => {
  it("sends security headers", async () => {
    const { headers } = await request(app).get("/api/restaurants");
    expect(headers["content-security-policy"]).toMatch(/default-src 'none'/);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["strict-transport-security"]).toBeUndefined();

    setTestEnv({ NODE_ENV: "production" });
    const live = await request(createApp()).get("/api/restaurants");
    expect(live.headers["strict-transport-security"]).toMatch(/max-age/);
  });

  it("only allows trusted origins", async () => {
    const from = (origin, server = app) =>
      request(server).get("/api/restaurants").set("Origin", origin);
    const allowed = "access-control-allow-origin";
    expect((await from(CLIENT_URL)).headers[allowed]).toBe(CLIENT_URL);
    expect((await from(EVIL_ORIGIN)).headers[allowed]).toBeUndefined();

    // Without CLIENT_URL, production trusts no other origin at all
    setTestEnv({ NODE_ENV: "production", CLIENT_URL: "" });
    const res = await from(CLIENT_URL, createApp());
    expect(res.headers[allowed]).toBeUndefined();
  });
});

describe("configuration", () => {
  it.each([
    { TOKEN_KEY: "" },
    { NODE_ENV: "production", TOKEN_KEY: "short" },
    {
      NODE_ENV: "production",
      TOKEN_KEY: "replace_this_with_a_long_random_secret",
    },
    { CLIENT_URL: "*" },
    { TRUST_PROXY_HOPS: "true" },
    { NODE_ENV: "production", TRUST_PROXY_HOPS: "" },
  ])("refuses to start with %j", (env) => {
    setTestEnv(env);
    expect(assertSecureConfig).toThrow();
  });

  it("starts with a valid configuration", () => {
    setTestEnv({
      NODE_ENV: "production",
      CLIENT_URL: "https://a.example/, https://b.example",
    });
    expect(assertSecureConfig).not.toThrow();
  });
});

describe("destructive code", () => {
  // The only combination that enables the endpoint. Each case breaks one part.
  const resetEnv = {
    NODE_ENV: "test",
    ENABLE_TEST_ROUTES: "true",
    DATABASE_URL: "postgresql://unused.invalid/nomnom_test?schema=public",
  };
  const seed = (env) => {
    setTestEnv(env);
    return request(createApp()).post("/api/test/seed");
  };

  it.each([
    { NODE_ENV: "production" },
    { NODE_ENV: "" },
    { NODE_ENV: "staging" },
    { NODE_ENV: "development" },
    { NODE_ENV: "TEST" },
    { ENABLE_TEST_ROUTES: "" },
    { ENABLE_TEST_ROUTES: "1" },
    { DATABASE_URL: "" },
    { DATABASE_URL: "postgresql://localhost/nomnom" },
    { DATABASE_URL: "postgresql://test:test@test-host/latest?schema=test" },
  ])("has no reset endpoint with %j", async (change) => {
    expect((await seed({ ...resetEnv, ...change })).status).toBe(404);
    expect(prisma.tables.user).toHaveLength(2);
    expect(prisma.tables.item).toHaveLength(3);
  });

  it("only resets on request, and not for other websites", async () => {
    expect((await seed(resetEnv).set("Origin", EVIL_ORIGIN)).status).toBe(403);
    expect(prisma.tables.user).toHaveLength(2);

    const res = await seed(resetEnv);
    expect(res.status).toBe(201);
    expect(res.body.data.users).toHaveLength(1);
    expect(res.text).not.toMatch(/password/);
  });

  it("never deletes orders at startup, even when the menu is empty", async () => {
    prisma.tables.item = [];
    prisma.tables.order = [{ id: "real order" }];
    setTestEnv({ NODE_ENV: "development" });
    await connectDB();
    expect(prisma.tables.order).toEqual([{ id: "real order" }]);
    await expect(seedDatabase()).rejects.toThrow(/already has data/);
  });

  it("still fills an empty development database", async () => {
    prisma.reset();
    setTestEnv({ NODE_ENV: "development" });
    await connectDB();
    expect(prisma.tables.restaurant.map((r) => r.slug).sort()).toEqual([
      "la-bella-pizza",
      "reyhoon",
      "zafraan",
    ]);
  });
});

describe("rate limiter", () => {
  it("limits the whole API per address", async () => {
    let last;
    for (let i = 0; i < 301; i += 1) {
      last = await request(app).get("/api/nope");
    }
    expect(last.status).toBe(429);
  }, 20000);

  it("starts over when the window has passed", () => {
    jest.useFakeTimers();
    const limiter = createRateLimiter({ windowMs: 1000, max: 1 });
    const attempt = () => {
      const next = jest.fn();
      limiter({ ip: "1.2.3.4" }, { set: () => {} }, next);
      return next.mock.calls[0][0]?.status ?? "allowed";
    };
    expect([attempt(), attempt()]).toEqual(["allowed", 429]);
    jest.advanceTimersByTime(1001);
    expect(attempt()).toBe("allowed");
    jest.useRealTimers();
  });

  it("counts an IPv6 network as one visitor", () => {
    const address = (ip) => clientAddress({ ip });
    expect(address("2001:db8:1:2:3:4:5:6")).toBe("2001:db8:1:2");
    expect(address("2001:db8:1:2::9")).toBe("2001:db8:1:2");
    expect(address("2001:db8::9")).toBe("2001:db8:0:0");
    expect(address("::ffff:1.2.3.4")).toBe("::ffff:1.2.3.4");
  });
});
