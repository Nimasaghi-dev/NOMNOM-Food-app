import { randomUUID } from "crypto";

/**
 * A small in-memory stand-in for the Prisma client, so the API tests never
 * connect to a real database. It covers only the calls the app makes, and
 * understands the filter operators an injected object could smuggle in, so an
 * injection that reaches a query really matches rows, as it would in Prisma.
 */
const matchesValue = (value, filter) => {
  if (filter === null || typeof filter !== "object") return value === filter;
  return Object.entries(filter).every(([operator, operand]) => {
    if (operator === "gt") return value > operand;
    if (operator === "lte") return value <= operand;
    if (operator === "in") return operand.includes(value);
    if (operator === "not") return value !== operand;
    if (operator === "contains") return String(value).includes(operand);
    if (operator === "startsWith") return String(value).startsWith(operand);
    throw new Error(`Unknown filter operator: ${operator}`);
  });
};

const uniqueError = () =>
  Object.assign(new Error("Unique constraint failed on the fields"), {
    code: "P2002",
  });

// Like Prisma, leaves fields alone when their new value is undefined
const assignDefined = (row, data) => {
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) row[key] = value;
  });
  return row;
};

const createFakePrisma = () => {
  const tables = {
    user: [],
    restaurant: [],
    item: [],
    order: [],
    review: [],
    session: [],
  };

  const matches = (row, where = {}) =>
    Object.entries(where).every(([key, filter]) => {
      if (filter === undefined) return true;
      if (key === "OR") return filter.some((option) => matches(row, option));
      if (key === "restaurant") {
        const parent = tables.restaurant.find((r) => r.id === row.restaurantId);
        return Boolean(parent) && matches(parent, filter);
      }
      return matchesValue(row[key], filter);
    });

  const findUser = (id) => tables.user.find((user) => user.id === id);

  const pick = (row, select) => {
    if (!row) return null;
    if (!select) return { ...row };
    return Object.fromEntries(
      Object.keys(select)
        .filter((key) => select[key])
        .map((key) =>
          key === "user"
            ? [key, pick(findUser(row.userId), select.user.select)]
            : [key, row[key]],
        ),
    );
  };

  const sorted = (rows, orderBy) => {
    if (!orderBy) return rows;
    const [[key, direction]] = Object.entries(orderBy);
    const sign = direction === "desc" ? -1 : 1;
    return [...rows].sort((a, b) => (a[key] > b[key] ? sign : -sign));
  };

  const model = (name, defaults = {}) => {
    const find = (where) => tables[name].filter((row) => matches(row, where));
    const insert = (data) => {
      const row = {
        id: randomUUID(),
        createdAt: new Date(),
        ...defaults,
        ...data,
      };
      const isTaken = (key) => tables[name].some((r) => r[key] === row[key]);
      if (name === "user" && (isTaken("email") || isTaken("username"))) {
        throw uniqueError();
      }
      tables[name].push(row);
      return row;
    };

    return {
      findUnique: jest.fn(async ({ where, select }) =>
        pick(find(where)[0], select),
      ),
      findFirst: jest.fn(async ({ where, select } = {}) =>
        pick(find(where)[0], select),
      ),
      findMany: jest.fn(
        async ({ where, select, orderBy, skip = 0, take } = {}) =>
          sorted(find(where), orderBy)
            .slice(skip, take === undefined ? undefined : skip + take)
            .map((row) => pick(row, select)),
      ),
      count: jest.fn(async ({ where } = {}) => find(where).length),
      create: jest.fn(async ({ data, select }) => pick(insert(data), select)),
      createMany: jest.fn(async ({ data }) => {
        data.forEach(insert);
        return { count: data.length };
      }),
      update: jest.fn(async ({ where, data }) => {
        const row = find(where)[0];
        if (!row) throw new Error("Record to update not found");
        return { ...assignDefined(row, data) };
      }),
      updateMany: jest.fn(async ({ where, data }) => {
        const rows = find(where);
        rows.forEach((row) => assignDefined(row, data));
        return { count: rows.length };
      }),
      delete: jest.fn(async ({ where }) => {
        const [row] = find(where);
        if (!row) throw new Error("Record to delete not found");
        tables[name] = tables[name].filter((other) => other !== row);
        return row;
      }),
      deleteMany: jest.fn(async ({ where } = {}) => {
        const rows = find(where);
        tables[name] = tables[name].filter((row) => !rows.includes(row));
        return { count: rows.length };
      }),
    };
  };

  return {
    tables,
    reset: () => {
      Object.keys(tables).forEach((name) => {
        tables[name] = [];
      });
    },
    user: model("user", { orders: [], reviews: 0 }),
    restaurant: model("restaurant", { slug: null }),
    item: model("item", { tags: [] }),
    order: model("order", { status: "pending", paymentMethod: "Cash" }),
    review: model("review"),
    session: model("session"),
    $connect: jest.fn(async () => {}),
    $disconnect: jest.fn(async () => {}),
  };
};

export default createFakePrisma;
