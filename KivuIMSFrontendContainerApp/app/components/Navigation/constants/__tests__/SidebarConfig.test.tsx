import getSideBarMenuItems from "../SidebarConfig";
import { UserRole } from "../../../Profile/enums/profileEnums";

const t = (_key: string, fallback: string) => fallback;

function collectMenuTestIds(
  items: ReturnType<typeof getSideBarMenuItems>
): string[] {
  return items.flatMap((item) => {
    const top = item.testId ? [item.testId] : [];
    const nested =
      item.items
        ?.map((sub) => sub.testId)
        .filter((id): id is string => Boolean(id)) ?? [];
    return [...top, ...nested];
  });
}

describe("SidebarConfig", () => {
  it("does not include Finance for company admin", () => {
    const items = getSideBarMenuItems(t, UserRole.COMPANY_ADMIN);
    const ids = collectMenuTestIds(items);
    expect(ids).not.toContain("sidebar-nav-finance");
    expect(ids.filter((id) => id.includes("finance"))).toHaveLength(0);
  });

  it("includes Finance and sub-items for store admin", () => {
    const items = getSideBarMenuItems(t, UserRole.STORE_ADMIN);
    const ids = collectMenuTestIds(items);
    expect(ids).toContain("sidebar-nav-finance");
    expect(ids).toContain("sidebar-nav-finance-payments");
    expect(ids).toContain("sidebar-nav-finance-invoices");
    expect(ids).toContain("sidebar-nav-finance-receipts");
  });

  it("does not include Categories for ANALYST (not in CategoryController list-by-company roles)", () => {
    const items = getSideBarMenuItems(t, UserRole.ANALYST);
    const ids = collectMenuTestIds(items);
    expect(ids).not.toContain("sidebar-nav-inventory-categories");
  });

  it("includes Categories for warehouse manager (identity store role)", () => {
    const items = getSideBarMenuItems(t, UserRole.WAREHOUSE_MANAGER);
    const ids = collectMenuTestIds(items);
    expect(ids).toContain("sidebar-nav-inventory-categories");
  });

  it("includes Orders for each role allowed on product list / order-reservation controllers", () => {
    for (const role of [
      UserRole.COMPANY_ADMIN,
      UserRole.STORE_ADMIN,
      UserRole.WAREHOUSE_MANAGER,
      UserRole.INVENTORY_CLERK,
      UserRole.SALES_PROCUREMENT
    ]) {
      const items = getSideBarMenuItems(t, role);
      const ids = collectMenuTestIds(items);
      expect(ids).toContain("sidebar-nav-orders-sales");
    }
  });

  it("does not include Orders or Products for ANALYST (not in product / reservation role sets)", () => {
    const items = getSideBarMenuItems(t, UserRole.ANALYST);
    const ids = collectMenuTestIds(items);
    expect(ids).not.toContain("sidebar-nav-orders-sales");
    expect(ids).not.toContain("sidebar-nav-inventory-products");
  });

  it("includes Categories and Orders for inventory clerk", () => {
    const items = getSideBarMenuItems(t, UserRole.INVENTORY_CLERK);
    const ids = collectMenuTestIds(items);
    expect(ids).toContain("sidebar-nav-orders-sales");
    expect(ids).toContain("sidebar-nav-inventory-categories");
  });
});
