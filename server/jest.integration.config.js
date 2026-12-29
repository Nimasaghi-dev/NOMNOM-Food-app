// Tests that need a real PostgreSQL database. `npm test` does not run them.
export default {
  transform: { "^.+\\.jsx?$": "babel-jest" },
  testMatch: ["**/*.integration.js"],
};
