export enum TenantId {
  PRODUCT_AND_CATEGORY_MFE = "productAndCategoryMfe",
  ORDER_MANAGEMENT_MFE = "orderManagementMfe",
  MEMBERSHIP_MFE = "membershipMfe"
}

export interface TenantRoutes {
  path: string; // react-router path (/dashboard/*, /profile, etc.)
  module: string; // exposed module (./DashboardApp, ./ProfileApp, etc.)
  scope: string; // remote container name (dashboardMFE, profileMFE)
}

export interface TenantConfig {
  appName: TenantId; // some ID or enum for tenant
  isDevOnly: boolean; // if true, don't include in prod
  routes: TenantRoutes[];
  remoteUrl: string; // base remoteEntry.js URL
}

/**
 * MFE Configuration
 * Maps TenantId to port and name for each MFE
 */
export interface MfeConfiguration {
  port: number;
  name: TenantId;
}
