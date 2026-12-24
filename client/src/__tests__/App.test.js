import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import App from "../App";
import { CartProvider } from "../context/CartContext";
import TEST_ID_HOME from "../pages/Home/Home.testid";

beforeEach(() => {
  fetch.resetMocks();
  fetch.mockResponse(JSON.stringify({ success: true, result: [] }));
});

const renderAt = (path) =>
  render(
    <CartProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </CartProvider>,
  );

describe("Routing", () => {
  it("Path '/' should render the restaurant list", async () => {
    renderAt("/");
    expect(
      await screen.findByTestId(TEST_ID_HOME.container),
    ).toBeInTheDocument();
  });

  it("Path '/restaurants/la-bella-pizza' should render the pizzeria", async () => {
    renderAt("/restaurants/la-bella-pizza");
    expect(
      await screen.findByText(/your favorite food, just a tap away/i),
    ).toBeInTheDocument();
  });

  it("Old path '/menu' should lead to the pizzeria's menu", async () => {
    renderAt("/menu");
    expect(
      await screen.findByRole("heading", { name: /eat like you mean it/i }),
    ).toBeInTheDocument();
  });

  it("Old path '/home' should lead to the restaurant list", async () => {
    renderAt("/home");
    expect(
      await screen.findByTestId(TEST_ID_HOME.container),
    ).toBeInTheDocument();
  });

  it("Path '/about-us' should render the about page", async () => {
    renderAt("/about-us");
    expect(
      await screen.findByRole("heading", { name: /about us/i }),
    ).toBeInTheDocument();
  });

  it("Unknown path should render the not-found page", async () => {
    renderAt("/does-not-exist");
    expect(await screen.findByText(/page not found/i)).toBeInTheDocument();
  });
});
