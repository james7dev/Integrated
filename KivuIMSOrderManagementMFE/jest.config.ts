import type { Config } from "jest";

const config: Config = {
  roots: ["<rootDir>/app"],

  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageReporters: ["json", "lcov", "text", "clover"],
  collectCoverageFrom: [
    "app/**/*.{js,jsx,ts,tsx}",
    "!app/**/*.d.ts",
    "!app/main.tsx",
    "!app/App.tsx",
    "!app/**/index.{ts,tsx}",
    "!app/**/*.types.{ts,tsx}",
    "!app/**/types/**",
    "!app/**/interfaces/**",
    "!app/**/enums/**",
    "!app/**/constants/**",
    "!app/store/store.ts",
    "!app/store/index.ts",
    "!app/setupTests.ts",
    "!app/fileMock.ts",
    "!app/**/__mocks__/**",
    "!app/**/__tests__/**",

    // ── Wiring / config / infra — no unit-testable logic ──────────────────
    "!app/**/AppProviders.tsx",
    "!app/**/KivuEnvConfigProvider.tsx",
    "!app/**/OrderManagementMFE.tsx",
    "!app/**/authContext.tsx",
    "!app/**/i18n.ts",
    "!app/**/locales.ts",
    "!app/**/mockProductItemApi.ts",
    "!app/**/reduxHooks.ts",
    "!app/**/buttonStyles.ts",

    // ── GraphQL query strings — pure data, no logic ───────────────────────
    "!app/**/invoiceQuery.ts",
    "!app/**/multiDeviceOrderQuery.ts",
    "!app/**/ordersQuery.ts",
    "!app/**/purchaseOrderQuery.ts",
    "!app/**/receiptQuery.ts",

    // ── Page route components — excluded only because they contain no logic:
    // each file is a single JSX return that mounts one detail component with
    // no conditional rendering, no hooks, and no event handling.
    // Integration-level coverage is provided by the corresponding
    // *DetailPage tests that mount the full subtree.
    // If any page component gains logic it must be removed from this list.
    "!app/**/InvoiceDetailPage.tsx",
    "!app/**/PaymentDetailPage.tsx",
    "!app/**/PurchaseOrderDetailPage.tsx",
    "!app/**/ReceiptDetailPage.tsx",
    "!app/**/SalesOrderDetailPage.tsx"
  ],
  coverageThreshold: {
    global: {
      branches: 32,
      functions: 23,
      lines: 48,
      statements: 48
    }
  },

  setupFilesAfterEnv: ["<rootDir>/app/setupTests.ts"],

  testMatch: [
    "<rootDir>/app/**/__tests__/**/*.{js,jsx,ts,tsx}",
    "<rootDir>/app/**/*.{spec,test}.{js,jsx,ts,tsx}"
  ],
  testPathIgnorePatterns: ["/node_modules/", "/__tests__/testData/"],

  testEnvironment: "jsdom",

  preset: "ts-jest/presets/default-esm",
  extensionsToTreatAsEsm: [".ts", ".tsx"],

  transform: {
    "^.+\\.(t|j)sx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: "tsconfig.json"
      }
    ]
  },

  transformIgnorePatterns: [
    "/node_modules/(?!(?:.pnpm/)?(@module-federation/utilities|@kivunova/kivufrontendcommon))",
    "^.+\\.module\\.(css|sass|scss)$"
  ],

  moduleNameMapper: {
    "^~/(.*)$": "<rootDir>/app/$1",
    "^.+\\.module\\.(css|sass|scss)$": "identity-obj-proxy",
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "\\.(gif|png|jpg|jpeg|svg)$": "<rootDir>/app/fileMock.ts"
  },

  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node"],

  watchPlugins: [
    "jest-watch-typeahead/filename",
    "jest-watch-typeahead/testname"
  ],

  resetMocks: true
};

export default config;
