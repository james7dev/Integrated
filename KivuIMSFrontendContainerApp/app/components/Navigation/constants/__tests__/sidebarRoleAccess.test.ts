import {
  canAccessCategoryList,
  canAccessDashboardAnalytics,
  canAccessProductCatalog,
  canAccessStoreFinanceNav,
  canAccessStoreSalesOrdersNav
} from "../sidebarRoleAccess";
import { UserRole } from "../../../Profile/enums/profileEnums";

describe("sidebarRoleAccess (parity with backend controllers)", () => {
  it("dashboard analytics matches Identity AnalyticsController DASHBOARD_ROLES", () => {
    expect(canAccessDashboardAnalytics(UserRole.COMPANY_ADMIN)).toBe(true);
    expect(canAccessDashboardAnalytics(UserRole.STORE_ADMIN)).toBe(true);
    expect(canAccessDashboardAnalytics(UserRole.WAREHOUSE_MANAGER)).toBe(true);
    expect(canAccessDashboardAnalytics(UserRole.SALES_PROCUREMENT)).toBe(true);
    expect(canAccessDashboardAnalytics(UserRole.INVENTORY_CLERK)).toBe(false);
    expect(canAccessDashboardAnalytics(UserRole.ANALYST)).toBe(false);
    expect(canAccessDashboardAnalytics(undefined)).toBe(false);
  });

  it("product catalog matches ProductController list/detail roles", () => {
    for (const role of [
      UserRole.COMPANY_ADMIN,
      UserRole.STORE_ADMIN,
      UserRole.WAREHOUSE_MANAGER,
      UserRole.INVENTORY_CLERK,
      UserRole.SALES_PROCUREMENT
    ]) {
      expect(canAccessProductCatalog(role)).toBe(true);
      expect(canAccessCategoryList(role)).toBe(true);
      expect(canAccessStoreSalesOrdersNav(role)).toBe(true);
    }
    expect(canAccessProductCatalog(UserRole.ANALYST)).toBe(false);
    expect(canAccessProductCatalog(UserRole.BUYER)).toBe(false);
  });

  it("store finance nav is hidden for company admin only", () => {
    expect(canAccessStoreFinanceNav(UserRole.COMPANY_ADMIN)).toBe(false);
    expect(canAccessStoreFinanceNav(UserRole.STORE_ADMIN)).toBe(true);
  });
});
