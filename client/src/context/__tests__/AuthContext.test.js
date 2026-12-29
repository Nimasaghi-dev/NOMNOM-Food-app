import React from "react";
import { act, render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "../AuthContext";

let auth;
const Probe = () => {
  auth = useAuth();
  return <p>{auth.user || "nobody"}</p>;
};

describe("logging out", () => {
  beforeEach(async () => {
    fetch.resetMocks();
    fetch.mockResponseOnce(JSON.stringify({ status: true, user: "alice" }));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await screen.findByText("alice");
  });

  it("forgets the user once the server ended the session", async () => {
    fetch.mockResponseOnce(JSON.stringify({ success: true }));
    await act(() => auth.logout());
    expect(screen.getByText("nobody")).toBeInTheDocument();
  });

  it("does not claim success when the server could not end it", async () => {
    fetch.mockResponseOnce("{}", { status: 500 });
    await act(() => expect(auth.logout()).rejects.toThrow());
    expect(screen.getByText("alice")).toBeInTheDocument();
  });
});
