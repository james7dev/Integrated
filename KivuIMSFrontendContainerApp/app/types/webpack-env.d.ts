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

    /** Set to "false" to skip service worker registration (production builds only). */
    readonly REACT_APP_ENABLE_PWA_SW?: string;

    // Environment Configuration
    readonly REACT_APP_COUNTRY_CODE?: string;
    readonly REACT_APP_STAGE?: string;
    readonly REACT_APP_KIVUNOVA_WEBSITE_URL?: string;

    /**
     * Canonical origin where this build of the container app is deployed (scheme + host, no trailing slash).
     * Required for production builds (webpack fails if unset). For local dev, defaults to http://localhost:5173 if omitted.
     * Native shells (Capacitor/Electron) must use the same public URL for each environment.
     */
    readonly REACT_APP_CONTAINER_BASE_URL: string;

    // MFE URLs (Production)
    readonly REACT_APP_MFE_PORT_5174_URL?: string;
    readonly REACT_APP_MFE_PORT_5175_URL?: string;

    readonly REACT_APP_SHOW_FIRST_VISIT_DIALOG?: string;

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
