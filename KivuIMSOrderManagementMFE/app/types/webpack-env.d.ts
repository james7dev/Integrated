/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    // GraphQL Configuration
    readonly REACT_APP_GQL_ENDPOINT?: string;

    // Sentry Configuration
    readonly REACT_APP_SENTRY_ENABLED?: string;
    readonly REACT_APP_SENTRY_DSN?: string;
    readonly REACT_APP_ENVIRONMENT?: string;
    readonly REACT_APP_SENTRY_AUTH_TOKEN?: string;
    readonly REACT_APP_SENTRY_APP_NAME?: string;

    // i18n Configuration
    readonly REACT_APP_S3_TRANSLATION_BUCKET?: string;
    readonly REACT_APP_S3_DEFAULT_LANG?: string;

    // Environment Configuration
    readonly REACT_APP_COUNTRY_CODE?: string;
    readonly REACT_APP_STAGE?: string;

    // Build-time variables (automatically set by Webpack)
    readonly NODE_ENV: "development" | "production" | "test";
    readonly DEV?: string;
    readonly PROD?: string;
    readonly MODE?: string;
  }
}

// Module Federation shared scope type
declare global {
  interface Window {
    __federation_shared__?: Record<string, unknown>;
  }
  // eslint-disable-next-line no-var
  var __federation_shared__: Record<string, unknown> | undefined;
}
