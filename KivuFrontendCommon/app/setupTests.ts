import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";
import { jest } from "@jest/globals";

if (!global.TextEncoder) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).TextEncoder = TextEncoder;
}

if (!global.TextDecoder) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).TextDecoder =
    TextDecoder as unknown as typeof global.TextDecoder;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global as any).jest = jest;
