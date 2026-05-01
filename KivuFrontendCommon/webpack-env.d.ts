/// <reference types="node" />

/**
 * Webpack environment variable types
 * Webpack uses process.env with REACT_APP_ prefix (standard Create React App convention)
 */
declare namespace NodeJS {
  interface ProcessEnv {
    // GraphQL Configuration
    readonly REACT_APP_GQL_ENDPOINT?: string;

    // MFE URLs (Production)
    // These are dynamically constructed in tenantConfig/utils.ts as REACT_APP_MFE_PORT_${port}_URL
    // Currently used ports: 5174 (ProductAndCategoryMFE), 5175 (OrderManagementMFE)
    readonly REACT_APP_MFE_PORT_5174_URL?: string;
    readonly REACT_APP_MFE_PORT_5175_URL?: string;

    // Build-time variables (automatically set by Webpack)
    readonly NODE_ENV: "development" | "production" | "test";
    readonly DEV?: string;
    readonly PROD?: string;
    readonly MODE?: string;
  }
}
