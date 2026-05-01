import { TenantConfig, TenantId, MfeConfiguration } from "./types";
import {
  PAGE_PORTAL_INVENTORY,
  PAGE_PORTAL_ORDERS,
  PAGE_PORTAL_FINANCE,
  PAGE_ROUTE_MEMBERSHIP
} from "../routeConstants";
import { getRemoteUrl } from "./utils";

/**
 * Configuration object using TenantId as keys to avoid duplication
 */
export const MFE_CONFIG: Record<TenantId, MfeConfiguration> = {
  [TenantId.PRODUCT_AND_CATEGORY_MFE]: {
    port: 5174,
    name: TenantId.PRODUCT_AND_CATEGORY_MFE
  },
  [TenantId.ORDER_MANAGEMENT_MFE]: {
    port: 5175,
    name: TenantId.ORDER_MANAGEMENT_MFE
  },
  [TenantId.MEMBERSHIP_MFE]: {
    port: 5176,
    name: TenantId.MEMBERSHIP_MFE
  }
};

/**
 * Remote Tenant Configuration
 * Defines all MFEs that can be loaded by the Container
 */
export const RemoteTenantConfig: TenantConfig[] = [
  {
    appName: TenantId.PRODUCT_AND_CATEGORY_MFE,
    isDevOnly: false, // Enable in production
    routes: [
      {
        path: `${PAGE_PORTAL_INVENTORY}/*`,
        module: "./inventoryManagement",
        scope: "productAndCategoryMFE"
      }
    ],
    remoteUrl: getRemoteUrl(TenantId.PRODUCT_AND_CATEGORY_MFE)
  },
  {
    appName: TenantId.ORDER_MANAGEMENT_MFE,
    isDevOnly: false, // Enable in production
    routes: [
      {
        path: `${PAGE_PORTAL_ORDERS}/*`,
        module: "./orderManagement",
        scope: "orderManagementMFE"
      },
      {
        path: `${PAGE_PORTAL_FINANCE}/*`,
        module: "./orderManagement",
        scope: "orderManagementMFE"
      }
    ],
    remoteUrl: getRemoteUrl(TenantId.ORDER_MANAGEMENT_MFE)
  },
  {
    appName: TenantId.MEMBERSHIP_MFE,
    isDevOnly: false, // Enable in production
    routes: [
      {
        path: `${PAGE_ROUTE_MEMBERSHIP}/*`,
        module: "./membershipManagement",
        scope: "membershipMFE"
      }
    ],
    remoteUrl: getRemoteUrl(TenantId.MEMBERSHIP_MFE)
  }
];
