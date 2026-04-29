import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";
import { config } from "dotenv";
import { jest } from "@jest/globals";

config({ path: ".env.local" });

if (!process.env.REACT_APP_CONTAINER_BASE_URL) {
  process.env.REACT_APP_CONTAINER_BASE_URL = "http://localhost:5173";
}

if (!global.TextEncoder) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).TextEncoder = TextEncoder;
}

if (!global.TextDecoder) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).TextDecoder =
    TextDecoder as unknown as typeof global.TextDecoder;
}

// Fix for MUI X Charts structuredClone usage
if (typeof global.structuredClone === "undefined") {
  global.structuredClone = (obj) => JSON.parse(JSON.stringify(obj));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any).jest = jest;

// Webpack uses process.env - no need to mock import.meta anymore
// Set default test environment variables if needed
if (typeof process !== "undefined" && !process.env.NODE_ENV) {
  process.env.NODE_ENV = "test";
}

// Note: Individual test files should mock @kivunova/kivufrontendcommon as needed
// Tests should provide the specific exports they need rather than using jest.requireActual

jest.mock("./Graphql/utils", () => ({
  fetchGraphQL: jest.fn(() =>
    Promise.resolve({ data: { registerUser: { success: true } } })
  )
}));
