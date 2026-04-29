import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";
import { config } from "dotenv";
import { jest } from "@jest/globals";

config({ path: ".env.local" });

// Sentry (via @kivunova/kivufrontendcommon) uses performance.getEntriesByType for web vitals; Node/JSDOM may not have it
if (
  typeof globalThis.performance !== "undefined" &&
  typeof globalThis.performance.getEntriesByType !== "function"
) {
  globalThis.performance.getEntriesByType = () => [];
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

// Note: Individual test files should mock @kivunova/kivufrontendcommon as needed
// The package uses import.meta which Jest can't handle, so tests should provide
// the specific exports they need rather than using jest.requireActual

jest.mock("./Graphql/utils", () => ({
  fetchGraphQL: jest.fn(() =>
    Promise.resolve({ data: { registerUser: { success: true } } }),
  ),
}));
