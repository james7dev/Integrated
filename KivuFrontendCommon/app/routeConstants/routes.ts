// 🔹 Auth & General Routes
export const PAGE_ROUTE_HOMEPAGE = "/";
export const PAGE_ROUTE_LOGIN = "login";
export const PAGE_ROUTE_REGISTRATION = "registration";
export const PAGE_ROUTE_FORGOT_PASSWORD = "forgot-password";
export const PAGE_ROUTE_OTP_VERIFICATION = "verify-otp";
export const PAGE_ROUTE_RESET_PASSWORD = "reset-password";
export const PAGE_ROUTE_PAGE_NOT_FOUND = "page-not-found";

// 🔹 Portal Root
export const PAGE_PORTAL_DASHBOARD = "";

// 🔹 Inventory
export const PAGE_PORTAL_INVENTORY = "inventory";
export const PAGE_PORTAL_INVENTORY_PRODUCT = "inventory/products";
export const PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL =
  "inventory/products/:productId";
export const PAGE_PORTAL_INVENTORY_CATEGORIES = "inventory/categories";
export const PAGE_PORTAL_INVENTORY_STOCK = "inventory/stock";
export const PAGE_PORTAL_INVENTORY_SUPPLIERS = "inventory/suppliers";
export const PAGE_PORTAL_INVENTORY_PRODUCT_ITEM =
  "inventory/products/:productId/items/:itemId";

// 🔹 Orders
export const PAGE_PORTAL_ORDERS = "orders";
export const PAGE_PORTAL_ORDERS_PURCHASE_LIST = "orders/purchase";
export const PAGE_PORTAL_ORDERS_PURCHASE_DETAIL = "orders/purchase/:orderId";
export const PAGE_PORTAL_ORDERS_SALES_LIST = "orders/sales";
export const PAGE_PORTAL_ORDERS_SALES_DETAIL = "orders/sales/:orderId";
export const PAGE_PORTAL_ORDERS_INVOICES_LIST = "orders/invoices";
export const PAGE_PORTAL_ORDERS_INVOICE_DETAIL = "orders/invoices/:invoiceId";
export const PAGE_PORTAL_ORDERS_PAYMENTS_LIST = "orders/payments";
export const PAGE_PORTAL_ORDERS_PAYMENT_DETAIL = "orders/payments/:paymentId";
export const PAGE_PORTAL_ORDERS_RECEIPTS_LIST = "orders/receipts";
export const PAGE_PORTAL_ORDERS_RECEIPT_DETAIL = "orders/receipts/:receiptId";

// 🔹 Finance
export const PAGE_PORTAL_FINANCE = "finance";
export const PAGE_PORTAL_FINANCE_PAYMENTS = "finance/payments";
export const PAGE_PORTAL_FINANCE_INVOICES = "finance/invoices";
export const PAGE_PORTAL_FINANCE_RECEIPTS_LIST = "finance/receipts";
export const PAGE_PORTAL_FINANCE_RECEIPT_DETAIL = "finance/receipts/:receiptId";

// 🔹 People
export const PAGE_PORTAL_PEOPLE = "people";
export const PAGE_PORTAL_PEOPLE_EMPLOYEES = "company/employees";
export const PAGE_PORTAL_STORES = "company/stores";
export const PAGE_PORTAL_STORE_DETAILS = "company/stores/:storeId";
// 🔹 Profile
export const PAGE_PORTAL_PROFILE = "profile";
export const PAGE_PORTAL_COMPANY = "company";
export const PAGE_PORTAL_STORE = "store";

// 🔹 Administration
export const PAGE_PORTAL_ADMIN = "admin";
export const PAGE_PORTAL_ADMIN_SETTINGS = "admin/settings";
export const PAGE_PORTAL_ADMIN_LOGS = "admin/logs";

// 🔹 Membership - Ingress routes (entry points reachable from Container/external MFEs)
export const PAGE_ROUTE_MEMBERSHIP = "membership";
export const PAGE_ROUTE_MEMBERSHIP_PLANS = "membership/plans";
export const PAGE_ROUTE_MEMBERSHIP_SUBSCRIPTIONS = "membership/subscriptions";

// MFE tenant path
export const INVENTORY_MANAGEMENT = "/inventory/*";

export const PORTAL_PREFIX = "portal";
