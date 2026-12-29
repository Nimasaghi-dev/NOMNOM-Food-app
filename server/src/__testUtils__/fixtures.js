import createSecretToken from "../util/SecretToken.js";

export const CLIENT_URL = "http://localhost:8080";
export const EVIL_ORIGIN = "https://evil.example";

/** Environment for API tests: nothing here comes from a real .env file. */
export const setTestEnv = (overrides = {}) => {
  Object.assign(process.env, {
    NODE_ENV: "test",
    TOKEN_KEY: "test-only-key-0123456789-0123456789-abc",
    CLIENT_URL,
    DATABASE_URL: "postgresql://unused.invalid/none",
    TRUST_PROXY_HOPS: "0",
    ENABLE_TEST_ROUTES: "",
    ...overrides,
  });
};

/** Two restaurants with their dishes, and two logged in customers. */
export const createWorld = async (prisma) => {
  prisma.reset();
  const pizzeria = await prisma.restaurant.create({
    data: { name: "Pizzeria", slug: "la-bella-pizza" },
  });
  const zafraan = await prisma.restaurant.create({
    data: { name: "Zafraan", slug: "zafraan" },
  });
  const dish = (restaurant, food_name, price, imgId) =>
    prisma.item.create({
      data: {
        restaurantId: restaurant.id,
        food_name,
        price,
        imgId,
        category: "starter",
      },
    });
  const customer = async (username) => {
    const user = await prisma.user.create({
      data: { email: `${username}@example.com`, username, password: "x" },
    });
    const session = await prisma.session.create({
      data: { userId: user.id, expiresAt: new Date(Date.now() + 60 * 1000) },
    });
    return { ...user, session };
  };
  return {
    pizzeria,
    zafraan,
    pizza: await dish(pizzeria, "Margherita", 9.99, 1),
    salad: await dish(pizzeria, "Salad", 6.5, 2),
    curry: await dish(zafraan, "Curry", 14, 101),
    alice: await customer("alice"),
    bob: await customer("bob"),
  };
};

export const cookieOf = (user) => `token=${createSecretToken(user.session)}`;
