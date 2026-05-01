import type { Config } from "jest";

const config: Config = {
  roots: ["<rootDir>/app"],

  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageReporters: ["json", "lcov", "text", "clover"],
  collectCoverageFrom: [
    "app/**/*.{js,jsx,ts,tsx}",
    "!app/**/*.d.ts",
    "!app/**/constants/*.ts",
    "!app/**/types/*.ts",
    "!app/graphql/**/*.ts",
    "!app/routeConstants/**/*.ts",
    "!app/tenantConfig/**/*.ts",
    "!app/tenantConfig/utils.ts",
    "!app/enums/alertCode.ts",
    "!app/enums/api.ts",
    "!app/enums/localStorage.ts",
    "!app/utils/errorUtils.ts",
    "!app/utils/localStorageUtils.ts",
    "!app/utils/envUtils.ts",
    "!app/utils/phoneValidatorAdapter.ts",
    "!app/sentry/sentryLogs.ts",
    "!app/providers/KivunovaI18nProvider.tsx",
    "!app/providers/KivuEnvConfigProvider.tsx"
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },

  setupFilesAfterEnv: ["<rootDir>/app/setupTests.ts"],

  testMatch: [
    "<rootDir>/app/**/__tests__/**/*.{js,jsx,ts,tsx}",
    "<rootDir>/app/**/*.{spec,test}.{js,jsx,ts,tsx}"
  ],

  testEnvironment: "jsdom",

  // ✅ Use ts-jest for TypeScript + ESM
  preset: "ts-jest/presets/default-esm",
  extensionsToTreatAsEsm: [".ts", ".tsx"],

  // ✅ Transform .ts/.tsx via ts-jest
  transform: {
    "^.+\\.(t|j)sx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: "tsconfig.json"
      }
    ]
  },

  // ✅ Ignore css/scss transforms, handled by identity-obj-proxy
  transformIgnorePatterns: [
    "/node_modules/(?!(?:.pnpm/)?@module-federation/utilities)",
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
