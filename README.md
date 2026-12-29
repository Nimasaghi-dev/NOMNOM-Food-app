# NOMNOM — Online Food Ordering App

A full-stack food ordering web app. One platform hosts several restaurants, and each restaurant has its own pages and its own visual design. Visitors browse menus, fill a cart, check out with a choice of payment method, and follow the order on a tracking page with a countdown and a map.

**Live demo: https://nomnom-food.netlify.app**

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

---

## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Reference](#api-reference)
- [Data Flow](#data-flow)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)
- [Authors](#authors)

---

## Demo

### Live demo

**https://nomnom-food.netlify.app** is a static demo of the frontend, made for browsing the design.

- It shows the restaurant list, each restaurant's own pages and menu, and a working cart with quantities and totals.
- The restaurants and dishes are the app's sample data, bundled into the frontend (`client/src/demo/`). The demo makes no API requests.
- There are no accounts. Checkout and order tracking are labelled as a demo: no order is submitted and nothing is charged.
- It is built with `DEMO_MODE=true`, which `netlify.toml` sets for the Netlify build.

The full-stack app (Express API, PostgreSQL via Prisma, signup and login, saved orders) runs locally: see [Getting Started](#getting-started). Without `DEMO_MODE`, the frontend talks to that API as before.

### Screenshots

Taken from the [live demo](https://nomnom-food.netlify.app). Each restaurant has its own design, type and colours.

![NOMNOM home page](docs/screenshots/desktop-home.jpg)

<table>
<tr>
<td width="50%"><img src="docs/screenshots/desktop-home-restaurants.jpg" alt="Restaurant picker on the home page"><br><sub>Home: pick a kitchen, filter by cuisine</sub></td>
<td width="50%"><img src="docs/screenshots/desktop-labella.jpg" alt="La Bella Pizza landing page"><br><sub>La Bella Pizza: landing page</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/desktop-labella-menu.jpg" alt="La Bella Pizza menu with category filters"><br><sub>La Bella Pizza: menu with category filters</sub></td>
<td width="50%"><img src="docs/screenshots/desktop-zafraan.jpg" alt="Zafraan landing page"><br><sub>Zafraan: landing page</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/desktop-zafraan-plates.jpg" alt="Zafraan signature dishes"><br><sub>Zafraan: signature dishes</sub></td>
<td width="50%"><img src="docs/screenshots/desktop-zafraan-menu.jpg" alt="Zafraan menu"><br><sub>Zafraan: menu with dietary tags</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/desktop-reyhoon.jpg" alt="Reyhoon landing page"><br><sub>Reyhoon: landing page</sub></td>
<td width="50%"><img src="docs/screenshots/desktop-reyhoon-menu.jpg" alt="Reyhoon menu"><br><sub>Reyhoon: menu by course</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/desktop-cart.jpg" alt="Cart drawer with quantities and total"><br><sub>Cart: quantities and running total</sub></td>
<td width="50%"><img src="docs/screenshots/desktop-checkout.jpg" alt="Checkout page"><br><sub>Checkout: address and order summary (demo)</sub></td>
</tr>
</table>

![Order tracking page](docs/screenshots/desktop-tracking.jpg)

#### On a phone

<p>
<img src="docs/screenshots/mobile-home.jpg" alt="Home page on a phone" width="24%">
<img src="docs/screenshots/mobile-labella.jpg" alt="La Bella Pizza on a phone" width="24%">
<img src="docs/screenshots/mobile-zafraan.jpg" alt="Zafraan on a phone" width="24%">
<img src="docs/screenshots/mobile-cart.jpg" alt="Cart on a phone" width="24%">
</p>

| Page | Description |
| --- | --- |
| Home | Lists the restaurants, with a cuisine filter |
| Restaurant pages | La Bella Pizza, Zafraan and Reyhoon each have their own landing page and menu (89 dishes in total) |
| Cart | Slide-out drawer with quantities, totals, and checkout button |
| Checkout | Delivery address + payment method selector (Cash, Credit Card, PayPal) with live card preview |
| Order Tracking | Animated countdown (random 20–45 min), progress bar, live Google Maps embed |

---

## Features

- **Three restaurants, three designs** — La Bella Pizza (Italian), Zafraan (Indian) and Reyhoon (Persian) each have their own landing page, menu layout, typography and colours, on top of NOMNOM's own home page
- **Restaurant picker** — the home page lists the restaurants and filters them by cuisine
- **Menus** — 89 dishes in total; category filters and pagination for La Bella Pizza, menus grouped by course with dietary tags (vegetarian, vegan, spicy) for Zafraan and Reyhoon
- **Shopping cart** — global state via React Context, saved in `localStorage`; one row per dish with plus and minus buttons, line totals and a running total
- **One restaurant per order** — adding a dish from another restaurant asks before starting a new order
- **Checkout** — delivery address, order summary, and a payment method selector: Cash on Delivery, Credit/Debit Card (with a card preview that flips to show the back) or PayPal. No real payment is taken
- **Order tracking** — random 20–45 minute countdown, progress bar and a Google Maps embed of the delivery address
- **Accounts** — signup and login with bcrypt-hashed passwords and a JWT stored in a cookie; orders belong to the logged-in user
- **Motion** — scroll animations with GSAP and smooth scrolling with Lenis, switched off for visitors who prefer reduced motion
- **Responsive** — layouts for phone, tablet and desktop
- **Static demo mode** — the same frontend can be built without a backend, using bundled sample data (see [Live demo](#live-demo))

---

## Tech Stack

### Frontend

| Tool | Purpose |
| --- | --- |
| React 19 | UI components |
| React Router 7 | Client-side routing, one layout per restaurant |
| Webpack 5 + Babel | Bundling and transpilation |
| React Context API | Cart and login state |
| GSAP + Lenis | Scroll animations and smooth scrolling |
| React Toastify | Toast notifications |
| Custom CSS | Styling, one stylesheet per restaurant (no CSS framework) |

### Backend

| Tool | Purpose |
| --- | --- |
| Node.js 22 + Express 4 | REST API |
| Prisma 6 | Database client and migrations |
| PostgreSQL 16 | Database |
| JSON Web Tokens | Login sessions, sent as a cookie |
| bcrypt | Password hashing (12 rounds) |
| cookie-parser, cors, dotenv | Cookies, cross-origin requests, configuration |

### Dev and Testing

| Tool | Purpose |
| --- | --- |
| Jest + React Testing Library | Unit tests |
| ESLint + Prettier | Code quality and formatting |
| Husky | Pre-commit code-style check |
| GitHub Actions | Code-style check workflows |
| Docker Compose | Local PostgreSQL |
| concurrently | Runs client and server together |

---

## Project Structure

```
NOMNOM-Food-app/
├── client/                         # React frontend
│   ├── public/index.html
│   └── src/
│       ├── animation/              # GSAP helpers and smooth scrolling
│       ├── components/             # Shared UI: Nav, MenuList, Item, CartItem, Filters ...
│       ├── context/
│       │   ├── AuthContext.jsx     # Logged-in user
│       │   └── CartContext.jsx     # Cart state, saved in localStorage
│       ├── demo/                   # Static demo mode: sample data and a stand-in for the API
│       ├── hooks/
│       │   ├── useFetch.js         # All requests to the API go through this hook
│       │   └── useAddToCart.js
│       ├── pages/
│       │   ├── NomNom/             # Layout of NOMNOM's own pages
│       │   ├── Home/               # Restaurant picker
│       │   ├── LaBella/  Menu/     # La Bella Pizza
│       │   ├── Zafraan/            # Zafraan
│       │   ├── Reyhoon/            # Reyhoon
│       │   ├── OrderCarts/         # Cart drawer
│       │   ├── Checkout/           # Checkout and payment method
│       │   ├── OrderTracking/      # Countdown and map
│       │   └── Auth/               # Login and signup
│       ├── styles/                 # One stylesheet per restaurant and per page
│       └── util/
│
├── server/                         # Express API
│   ├── prisma/
│   │   ├── schema.prisma           # Database models
│   │   └── migrations/
│   ├── Dockerfile
│   └── src/
│       ├── app.js                  # Express app and route mounting
│       ├── index.js                # Entry point
│       ├── controllers/            # auth, menu, restaurants
│       ├── routes/                 # auth, menu, restaurants, orders
│       ├── middlewares/            # JWT verification
│       ├── db/                     # Prisma client, connection, seed data
│       └── util/
│
├── docs/screenshots/               # Images used in this README
├── docker-compose.yml              # Local PostgreSQL
├── netlify.toml                    # Build settings of the static demo
└── render.yaml                     # Blueprint for hosting the API and database on Render
```

---

## Getting Started

### Prerequisites

- Node.js 22 and npm 10
- Docker Desktop, for the local PostgreSQL container (or your own PostgreSQL 16 server)

### 1 — Clone the repository

```bash
git clone https://github.com/Nimasaghi-dev/NOMNOM-Food-app.git
cd NOMNOM-Food-app
```

### 2 — Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL 16 on host port **5433** with the user, password and database that `server/.env.example` expects.

### 3 — Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

In `server/.env`, replace `TOKEN_KEY` and `SESSION_SECRET` with long random strings. The other defaults work with the Docker container. See [Environment Variables](#environment-variables).

### 4 — Install dependencies

```bash
npm install
npm run setup
```

`npm run setup` runs `npm install` inside both `client/` and `server/`.

### 5 — Create the database tables

```bash
cd server
npm run prisma:migrate
cd ..
```

### 6 — Start the development servers

```bash
npm run dev
```

| Service | URL |
| --- | --- |
| React frontend | <http://localhost:8080> |
| Express API | <http://localhost:3000> |

On its first start the server fills an empty database with the three sample restaurants and their menus, so there is no separate seed step.

> The webpack dev server also proxies `/api` requests to port 3000. Leave `BASE_SERVER_URL` empty in `client/.env` to use that proxy instead of calling the API directly.

---

## Environment Variables

### Server (`server/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Yes | Port the Express server listens on |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma |
| `TOKEN_KEY` | Yes | Secret used to sign JWT tokens (32+ random characters) |
| `CLIENT_URL` | Yes | Frontend URL trusted by CORS and the CSRF check (`http://localhost:8080` in dev). Separate several with commas |
| `NODE_ENV` | Yes | `development` locally, `production` on a host. Anything but `development` or `test` counts as production |
| `TRUST_PROXY_HOPS` | In production | Number of reverse proxies in front of the server, for rate limiting. `0` when there are none |
| `ENABLE_TEST_ROUTES` | No | `true` enables the e2e endpoint that **deletes all data**. Only works with `NODE_ENV=test` and a database with `test` in its name |
| `SESSION_SECRET` | No | Listed in the example file; not read by the current code |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | Listed in the example file; Google login is not implemented |

### Client (`client/.env`)

These values are compiled into the bundle at build time.

| Variable | Default | Description |
| --- | --- | --- |
| `BASE_SERVER_URL` | `""` | Base URL of the API. Empty means the same origin, which in development is the webpack proxy |
| `DEMO_MODE` | `""` | Set to `true` to build the static demo, which uses bundled sample data instead of the API |

---

## Available Scripts

Run from the repo root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start client and server together in watch mode |
| `npm run setup` | Install the dependencies of client and server |
| `npm test` | Run the Jest tests of client and server |
| `npm run lint` | ESLint check for client and server |
| `npm run autofix` | Auto-fix ESLint and Prettier issues |
| `npm run code-style-check` | Prettier + ESLint check |
| `npm run build:client` | Production webpack build into `client/dist` |

Run from `server/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express with nodemon |
| `npm start` | Apply pending migrations, then start Express |
| `npm run prisma:migrate` | Create or update the tables after a schema change |
| `npm run prisma:studio` | Browse the data in Prisma Studio |
| `npm run seed` | Add the sample data to an empty database |
| `npm run seed -- --reset` | **Delete** all restaurants, dishes, orders and reviews, then recreate the sample data. Users are kept |

---

## API Reference

All endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/signup` | `{ email, username, password }` | Create an account. Sets the JWT cookie. |
| `POST` | `/api/login` | `{ email, password }` | Log in. Sets the JWT cookie. |
| `POST` | `/api/logout` | — | Clear the JWT cookie. |
| `POST` | `/api/` | — | Verify the JWT cookie. Returns `{ status, user }`. |

The cookie lasts three days. Logging out ends the session on the server, for that device only.

### Restaurants

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/restaurants` | List all restaurants |
| `GET` | `/api/restaurants/:slug/menu` | One restaurant with its complete menu |

Responses: `{ success: true, result: [...] }` and `{ success: true, result: { restaurant, items } }`

### Menu (paginated)

| Method | Endpoint | Query Params | Description |
| --- | --- | --- | --- |
| `GET` | `/api/menu` | `page`, `limit`, `restaurant` | Dishes of one restaurant (default 6 per page) |
| `GET` | `/api/menu/starters` | same | Dishes with category `starter` |
| `GET` | `/api/menu/pizzas` | same | Dishes with category `main_dish` |
| `GET` | `/api/menu/desserts` | same | Dishes with category `desserts` |
| `GET` | `/api/menu/drinks` | same | Dishes with category `drinks` |

`restaurant` is a restaurant slug and defaults to `la-bella-pizza`.

Responses: `{ success: true, result: [...], totalPages, currentPage }`

### Orders

Every order endpoint requires a logged-in user, and users only see and change their own orders.

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/api/order` | — | The user's orders, newest first |
| `POST` | `/api/order` | `{ items, total_amount, address, paymentMethod, restaurant_id }` | Create an order |
| `PUT` | `/api/order/:id` | Partial order fields | Update an order |
| `DELETE` | `/api/order/:id` | — | Delete an order |

`POST` response: `{ success: true, result: <order> }`

---

## Data Flow

```
Browser (React, :8080)
│
│  User fills the signup form → performFetch("/signup")
│  useFetch sends POST {BASE_SERVER_URL}/api/signup with the cookie included
│           ▼
Express (:3000)
│  POST /api/signup
│  → authController.Signup()
│    → prisma.user.findFirst(...)            ← PostgreSQL: is the email or username taken?
│    → bcrypt.hash(password, 12)
│    → prisma.user.create(...)
│    → createSecretToken(user.id)          ← signs a JWT with TOKEN_KEY
│    → res.cookie("token", jwt)
│    → res.json({ success: true, user })
│           ▼
React
  useFetch sees success: true → onSuccess() → navigate home
```

**Ordering flow:**

```
Home → pick a restaurant → its landing page → its menu
  → menu page fetches GET /api/restaurants/:slug/menu  (or GET /api/menu for La Bella Pizza)
  → "Add" → CartContext.addToCart(item) → localStorage updated → cart badge increments
  → open the cart drawer → change quantities → "Checkout"
  → enter an address, choose a payment method → "Place Order"
    → POST /api/order { items, total_amount, address, paymentMethod }
    → prisma.order.create() saves the order for the logged-in user
    → address saved in localStorage, cart emptied
    → navigate to /order-tracking
  → countdown starts and the map shows the delivery address
```

In the static demo the same `useFetch` calls are answered from `client/src/demo/` and nothing is sent to a server.

---

## Database Schema

Defined in [`server/prisma/schema.prisma`](server/prisma/schema.prisma). All ids are UUIDs.

| Model | Fields | Relations |
| --- | --- | --- |
| `User` | `email` (unique), `username` (unique), `password` (bcrypt hash), `orders`, `reviews`, `created_at`, `updated_at` | has many `Order` |
| `Session` | `expiresAt`, `createdAt`. One row per login; deleted at logout | belongs to `User` |
| `Restaurant` | `name`, `slug` (unique), `cuisine`, `tagline`, `description`, `address`, `phone`, `email` (unique) | has many `Item`, `Order`, `Review` |
| `Item` | `food_name`, `description`, `price`, `category` (`starter`, `main_dish`, `desserts`, `drinks`), `imgId`, `tags` (`V`, `VG`, `S`, `SIG`) | belongs to `Restaurant` |
| `Order` | `total_amount`, `status` (default `pending`), `items` (JSON list of `{ id, name, price, quantity, imgId }`), `address`, `paymentMethod` (default `Cash`) | belongs to `User` and `Restaurant` (both optional) |
| `Review` | `rating`, `comment` | belongs to `Restaurant` |

---

## Testing

Unit tests use Jest, with React Testing Library on the client.

```bash
# Run all tests
npm test

# Watch mode
cd client && npm run test:watch
cd server && npm run test:watch

# Coverage report
cd client && npm run test:coverage
cd server && npm run test:coverage
```

The server tests in `src/__tests__` never touch a database. The integration tests run the API against a real PostgreSQL server. They need an empty, separate database with `test` in its name, and refuse any other:

```bash
cd server
export TEST_DATABASE_URL=postgresql://user:password@localhost:5432/nomnom_test
DATABASE_URL=$TEST_DATABASE_URL npx prisma migrate deploy
npm run test:integration
```

GitHub Actions runs all of these for every push and pull request to `master`.

The `cypress/` folder still holds the end-to-end specs of the starter template this project began from. They have not been updated for the current pages.

---

## Deployment

### Static demo (live)

The public site, https://nomnom-food.netlify.app, is the frontend alone. [`netlify.toml`](netlify.toml) builds `client/` with `DEMO_MODE=true`, so the site runs on bundled sample data and needs no API or database.

### Full stack

The API and the database are not hosted at the moment. [DEPLOYMENT.md](DEPLOYMENT.md) describes how to host them:

1. Create a managed PostgreSQL database.
2. Deploy `server/` (a `Dockerfile` is included) with `DATABASE_URL`, `TOKEN_KEY`, `CLIENT_URL` and `NODE_ENV=production`. `npm start` applies the migrations.
3. Build the frontend with `BASE_SERVER_URL` set to the API's URL and without `DEMO_MODE`.

[`render.yaml`](render.yaml) is a ready-made blueprint for steps 1 and 2 on Render.

---

## Authors

**Nima Saghi** — [GitHub](https://github.com/Nimasaghi-dev)

---

## License

This project is licensed under the **ISC License**.
