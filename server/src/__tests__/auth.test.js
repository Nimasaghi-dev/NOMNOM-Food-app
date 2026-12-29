import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import request from "supertest";
import createApp from "../app.js";
import prisma from "../db/prisma.js";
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

const PASSWORD = "correct horse";
let app;
let world;

beforeEach(async () => {
  setTestEnv();
  world = await createWorld(prisma);
  prisma.tables.user[0].password = await bcrypt.hash(PASSWORD, 4);
  app = createApp();
});

const post = (path, body, headers = {}) =>
  request(app)
    .post(path)
    .set({ Origin: CLIENT_URL, ...headers })
    .send(body);
const login = (email, password) => post("/api/login", { email, password });
const whoAmI = (cookie) => post("/api/", undefined, { Cookie: cookie });

describe("sign up, log in and log out", () => {
  it("works from start to finish", async () => {
    const signup = await post("/api/signup", {
      email: "new@example.com",
      username: "newbie",
      password: PASSWORD,
    });
    expect(signup.status).toBe(201);
    expect(signup.body.success).toBe(true);
    expect(signup.body.user.username).toBe("newbie");
    expect(JSON.stringify(signup.body)).not.toMatch(/\$2b\$|password/);

    const res = await login("new@example.com", PASSWORD);
    expect(res.status).toBe(201);
    const [cookie] = res.headers["set-cookie"];
    const who = await whoAmI(cookie.split(";")[0]);
    expect(who.body).toEqual({ status: true, user: "newbie" });

    const logout = await post("/api/logout");
    expect(logout.headers["set-cookie"][0]).toMatch(/^token=;.*1970/);
    expect((await whoAmI("")).body).toEqual({ status: false });
  });
});

describe("revoked tokens", () => {
  const logInAgain = async (headers) => {
    const res = await post(
      "/api/login",
      { email: "alice@example.com", password: PASSWORD },
      headers,
    );
    return res.headers["set-cookie"][0].split(";")[0];
  };
  const statusesFor = async (Cookie) => {
    const path = "/api/order/00000000-0000-4000-8000-000000000000";
    const responses = await Promise.all([
      request(app).get("/api/order").set({ Cookie }),
      post("/api/order", {}, { Cookie }),
      request(app).put(path).set({ Cookie, Origin: CLIENT_URL }).send({}),
      request(app).delete(path).set({ Cookie, Origin: CLIENT_URL }),
    ]);
    return responses.map((res) => res.status);
  };

  it("cannot reach any protected endpoint after logging out", async () => {
    const cookie = await logInAgain();
    expect(await statusesFor(cookie)).toEqual([200, 400, 404, 404]);

    await post("/api/logout", undefined, { Cookie: cookie });

    // The very same token, as if someone had copied it before the logout
    expect(await statusesFor(cookie)).toEqual([401, 401, 401, 401]);
    expect((await whoAmI(cookie)).body).toEqual({ status: false });
  });

  it("does not log out other devices or other users", async () => {
    const phone = await logInAgain();
    const laptop = await logInAgain();
    await post("/api/logout", undefined, { Cookie: phone });

    expect((await whoAmI(phone)).body.status).toBe(false);
    expect((await whoAmI(laptop)).body.status).toBe(true);
    expect((await whoAmI(cookieOf(world.bob))).body.status).toBe(true);
  });

  it("includes the token a new login replaces, and expired sessions", async () => {
    const old = await logInAgain();
    prisma.tables.session.push({
      id: "expired",
      userId: world.alice.id,
      expiresAt: new Date(0),
    });
    const current = await logInAgain({ Cookie: old });
    expect((await whoAmI(old)).body.status).toBe(false);
    expect((await whoAmI(current)).body.status).toBe(true);
    expect(prisma.tables.session.map(({ id }) => id)).not.toContain("expired");
  });

  it("stop working when the session expires in the database", async () => {
    prisma.tables.session[0].expiresAt = new Date(Date.now() - 1);
    expect((await whoAmI(cookieOf(world.alice))).body.status).toBe(false);
  });

  it("keeps the cookie when the logout could not be saved", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    prisma.session.deleteMany.mockRejectedValueOnce(new Error("db down"));
    const res = await post("/api/logout", undefined, {
      Cookie: cookieOf(world.alice),
    });
    expect(res.status).toBe(500);
    expect(res.headers["set-cookie"]).toBeUndefined();
    log.mockRestore();
  });

  it("cannot be used to end the session of someone else", async () => {
    const { alice, bob } = world;
    const mixed = jwt.sign(
      { id: alice.id, sid: bob.session.id },
      process.env.TOKEN_KEY,
    );
    await post("/api/logout", undefined, { Cookie: `token=${mixed}` });
    expect((await whoAmI(cookieOf(bob))).body.status).toBe(true);
    expect((await whoAmI(`token=${mixed}`)).body.status).toBe(false);
  });
});

describe("cookies", () => {
  it("cannot be read by scripts, in development", async () => {
    const res = await login("alice@example.com", PASSWORD);
    const [cookie] = res.headers["set-cookie"];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).not.toMatch(/Secure/);
  });

  it.each(["production", ""])(
    "are Secure and cross-site when NODE_ENV is %j",
    async (NODE_ENV) => {
      setTestEnv({ NODE_ENV });
      app = createApp();
      const res = await login("alice@example.com", PASSWORD);
      const [cookie] = res.headers["set-cookie"];
      expect(cookie).toMatch(/HttpOnly/);
      expect(cookie).toMatch(/Secure/);
      expect(cookie).toMatch(/SameSite=None/);
      expect(res.headers["cache-control"]).toBe("no-store");
    },
  );
});

describe("input validation", () => {
  const valid = { email: "x@example.com", username: "x", password: PASSWORD };

  it.each([
    ["an operator as email", { email: { startsWith: "ali" } }],
    ["an operator as username", { username: { not: "" } }],
    ["a list as email", { email: ["alice@example.com"] }],
    ["an invalid email", { email: "nope" }],
    ["a long email", { email: `${"a".repeat(250)}@example.com` }],
    ["a number as password", { password: 12345678 }],
    ["a short password", { password: "1234567" }],
    ["a password bcrypt would cut off", { password: "é".repeat(40) }],
    ["an unexpected field", { reviews: 99 }],
    ["a missing username", { username: undefined }],
  ])("refuses to sign up with %s", async (_, change) => {
    prisma.user.findFirst.mockClear();
    const res = await post("/api/signup", { ...valid, ...change });
    expect(res.status).toBe(400);
    expect(prisma.user.findFirst).not.toHaveBeenCalled();
    expect(prisma.tables.user).toHaveLength(2);
  });

  it.each([
    [{ email: { contains: "@" }, password: PASSWORD }],
    [{ email: "alice@example.com", password: { not: "" } }],
    [{ email: "alice@example.com" }],
    [{ email: "alice@example.com", password: PASSWORD, admin: true }],
    [[]],
  ])("refuses to log in with %j", async (body) => {
    prisma.user.findUnique.mockClear();
    const res = await post("/api/login", body);
    expect(res.status).toBe(400);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});

describe("account enumeration", () => {
  it("answers the same for unknown emails and wrong passwords", async () => {
    const compare = jest.spyOn(bcrypt, "compare");
    const unknown = await login("nobody@example.com", "wrong password");
    const wrong = await login("alice@example.com", "wrong password");
    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
    // The slow comparison runs in both cases, so timing does not tell either
    expect(compare).toHaveBeenCalledTimes(2);
    compare.mockRestore();
  });

  it("does not say which signup detail is taken", async () => {
    const base = { password: PASSWORD };
    const email = await post("/api/signup", {
      ...base,
      email: "alice@example.com",
      username: "other",
    });
    const username = await post("/api/signup", {
      ...base,
      email: "other@example.com",
      username: "alice",
    });
    expect(email.status).toBe(400);
    expect(email.body).toEqual(username.body);
  });

  it("handles two signups at the same moment", async () => {
    prisma.user.findFirst.mockResolvedValueOnce(null);
    const res = await post("/api/signup", {
      email: "alice@example.com",
      username: "alice",
      password: PASSWORD,
    });
    expect(res.status).toBe(400);
  });
});

describe("tokens", () => {
  const sign = (payload, options, key = process.env.TOKEN_KEY) =>
    `token=${jwt.sign(payload, key, options)}`;

  it("refuses expired, forged and unsigned tokens", async () => {
    const { id } = world.alice;
    const claims = { id, sid: world.alice.session.id };
    const cookies = [
      sign(claims, { expiresIn: -1 }),
      sign(claims, {}, "another-key-another-key-another-key-1"),
      sign(claims, { algorithm: "HS512" }),
      sign(claims, { algorithm: "none" }, ""),
      sign({ ...claims, id: { not: "" } }, {}),
      sign({ ...claims, sid: { not: "" } }, {}),
      // Tokens from before sessions existed
      sign({ id }, {}),
      "token=garbage",
      "token=j:{}",
    ];
    for (const cookie of cookies) {
      expect((await whoAmI(cookie)).body).toEqual({ status: false });
    }
    expect((await whoAmI(cookieOf(world.alice))).body.status).toBe(true);
  });

  it("answers with an error when the database is down", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    prisma.session.findFirst.mockRejectedValueOnce(new Error("db-host down"));
    const res = await whoAmI(cookieOf(world.alice));
    expect(res.status).toBe(500);
    expect(res.text).not.toMatch(/db-host/);
    log.mockRestore();
  });
});

describe("CSRF", () => {
  // As on a host: one proxy that ends https
  beforeEach(() => {
    setTestEnv({ TRUST_PROXY_HOPS: "1" });
    app = createApp();
  });

  const cookie = () => cookieOf(world.alice);
  const logout = (headers) =>
    request(app)
      .post("/api/logout")
      .set({ Cookie: cookie(), ...headers });

  it.each([
    ["another site", { Origin: EVIL_ORIGIN }],
    ["a look-alike origin", { Origin: `${CLIENT_URL}.evil.example` }],
    ["a sandboxed page", { Origin: "null" }],
    [
      "a page that claims to be null and direct",
      { Origin: "null", "Sec-Fetch-Site": "none" },
    ],
    ["an empty origin", { Origin: "" }],
    ["a malformed origin", { Origin: "http://" }],
    ["a wildcard origin", { Origin: "*" }],
    ["a list of origins", { Origin: `${CLIENT_URL}, ${EVIL_ORIGIN}` }],
    ["an origin with a path", { Origin: `${CLIENT_URL}/@evil.example` }],
    [
      "an origin with credentials",
      { Origin: "http://localhost:8080@evil.example" },
    ],
    ["another port", { Origin: "http://localhost:8081" }],
    ["another scheme", { Origin: "https://localhost:8080" }],
    [
      "the http version of our own host",
      {
        Origin: "http://nomnom.example",
        Host: "nomnom.example",
        "X-Forwarded-Proto": "https",
      },
    ],
    [
      "a forged forwarded host",
      { Origin: EVIL_ORIGIN, "X-Forwarded-Host": "evil.example" },
    ],
    ["a trusted referer only", { Referer: `${CLIENT_URL}/` }],
    ["a cross-site page without Origin", { "Sec-Fetch-Site": "cross-site" }],
    ["a sibling domain", { "Sec-Fetch-Site": "same-site" }],
    ["an unknown source with a session", {}],
  ])("refuses requests from %s", async (_, headers) => {
    const res = await logout(headers);
    expect(res.status).toBe(403);
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("protects every state-changing endpoint", async () => {
    const id = "00000000-0000-4000-8000-000000000000";
    const headers = { Cookie: cookie(), Origin: EVIL_ORIGIN };
    const responses = await Promise.all([
      ...[
        "/api/",
        "/api/signup",
        "/api/login",
        "/api/logout",
        "/api/order",
      ].map((path) => request(app).post(path).set(headers)),
      request(app).put(`/api/order/${id}`).set(headers),
      request(app).delete(`/api/order/${id}`).set(headers),
    ]);
    expect(responses.map((res) => res.status)).toEqual(Array(7).fill(403));
  });

  it("refuses a login started by another site", async () => {
    const res = await post(
      "/api/login",
      { email: "alice@example.com", password: PASSWORD },
      { Origin: EVIL_ORIGIN },
    );
    expect(res.status).toBe(403);
  });

  it.each([
    ["the client", { Origin: CLIENT_URL }],
    [
      "the client on another domain",
      { Origin: CLIENT_URL, "Sec-Fetch-Site": "cross-site" },
    ],
    [
      "the dev server on another port",
      { Origin: "http://localhost:8081", "Sec-Fetch-Site": "same-origin" },
    ],
    [
      "a client served by this server",
      {
        Origin: "https://nomnom.example",
        Host: "nomnom.example",
        "X-Forwarded-Proto": "https",
      },
    ],
  ])("allows requests from %s", async (_, headers) => {
    expect((await logout(headers)).status).toBe(200);
  });
});

describe("rate limiting", () => {
  it("stops password guessing on one account, but not other accounts", async () => {
    const statuses = [];
    for (let i = 0; i < 11; i += 1) {
      // Changing the case of the email must not give a fresh start
      const email = i % 2 ? "ALICE@example.com" : "alice@example.com";
      statuses.push((await login(email, "wrong password")).status);
    }
    expect(statuses).toEqual([...Array(10).fill(401), 429]);

    const blocked = await login("alice@example.com", PASSWORD);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers["retry-after"])).toBeGreaterThan(0);
    expect(blocked.headers["access-control-allow-origin"]).toBe(CLIENT_URL);
    expect((await login("bob@example.com", "wrong password")).status).toBe(401);
  }, 20000);

  it("stops one address from trying many accounts", async () => {
    let last;
    for (let i = 0; i < 101; i += 1) {
      last = await login(`user${i}@example.com`, 1);
    }
    expect(last.status).toBe(429);
  }, 20000);

  it.each([
    ["no proxy", "0", (i) => `10.0.0.${i}`],
    // The proxy adds the real address after whatever the visitor sent
    ["one proxy", "1", (i) => `10.0.0.${i}, 203.0.113.7`],
  ])(
    "cannot be avoided with a forged address behind %s",
    async (_, hops, ip) => {
      setTestEnv({ TRUST_PROXY_HOPS: hops });
      app = createApp();
      const attempt = (forwarded) =>
        post(
          "/api/signup",
          {},
          {
            "X-Forwarded-For": forwarded,
            "X-Real-IP": forwarded,
            Forwarded: `for=${forwarded}`,
          },
        );
      for (let i = 0; i < 20; i += 1) {
        expect((await attempt(ip(i))).status).toBe(400);
      }
      expect((await attempt(ip(20))).status).toBe(429);
      // Another real visitor behind the same proxy is not affected
      const other = await attempt("10.0.0.1, 198.51.100.9");
      expect(other.status).toBe(hops === "1" ? 400 : 429);
    },
  );

  it("limits signups", async () => {
    const statuses = [];
    for (let i = 0; i < 21; i += 1) {
      statuses.push((await post("/api/signup", {})).status);
    }
    expect(statuses[19]).toBe(400);
    expect(statuses[20]).toBe(429);
  });
});
