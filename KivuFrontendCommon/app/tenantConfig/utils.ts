import { TenantId } from "./types";
import { MFE_CONFIG } from "./config";

/**
 * Get remote URL for MFE based on environment
 * @param tenantId - Tenant ID to get configuration for
 * @returns Full URL to remote entry
 */
export const getRemoteUrl = (tenantId: TenantId): string => {
  const config = MFE_CONFIG[tenantId];
  const port = config.port;
  const mfeName = config.name;

  // Try environment variable first (e.g., REACT_APP_MFE_PORT_5174_URL)
  const envUrl = process.env[`REACT_APP_MFE_PORT_${mfeName}_URL`] as
    | string
    | undefined;
  if (envUrl) {
    return envUrl;
  }

  // Fallback to convention-based URL
  // Adjust this based on your deployment strategy
  return `http://localhost:${port}`;
};
