import React from "react";
import {
  Category,
  GridView,
  PaymentOutlined,
  Person,
  PriceCheck,
  RealEstateAgentOutlined,
  Receipt,
  ShoppingCart,
  Store,
  StoreOutlined
} from "@mui/icons-material";
import {
  PAGE_PORTAL_COMPANY,
  PAGE_PORTAL_DASHBOARD,
  PAGE_PORTAL_FINANCE,
  PAGE_PORTAL_FINANCE_INVOICES,
  PAGE_PORTAL_FINANCE_PAYMENTS,
  PAGE_PORTAL_FINANCE_RECEIPTS_LIST,
  PAGE_PORTAL_INVENTORY_CATEGORIES,
  PAGE_PORTAL_INVENTORY_PRODUCT,
  PAGE_PORTAL_ORDERS_SALES_LIST,
  PAGE_PORTAL_PROFILE,
  PAGE_PORTAL_STORE,
  PAGE_PORTAL_STORES,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import { UserRole } from "../../Profile/enums/profileEnums";
import {
  canAccessCategoryList,
  canAccessDashboardAnalytics,
  canAccessProductCatalog,
  canAccessStoreFinanceNav,
  canAccessStoreSalesOrdersNav
} from "./sidebarRoleAccess";

type TranslateFn = (key: string, defaultValue: string) => string;

const getSideBarMenuItems = (t: TranslateFn, role: UserRole) => {
  const isAdmin = role === UserRole.COMPANY_ADMIN;
  const isStoreAdmin = role === UserRole.STORE_ADMIN;
  const showOverview = canAccessDashboardAnalytics(role);
  const canViewProducts = canAccessProductCatalog(role);
  const canViewCategories = canAccessCategoryList(role);
  const canViewOrders = canAccessStoreSalesOrdersNav(role);
  const showFinance = canAccessStoreFinanceNav(role);

  return [
    ...(showOverview
      ? [
          {
            label: t("sidebar-overview", "Overview"),
            icon: <GridView />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_DASHBOARD}`,
            testId: "sidebar-nav-dashboard"
          }
        ]
      : []),
    ...(canViewProducts
      ? [
          {
            label: t("sidebar-products", "Products"),
            icon: <ShoppingCart />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_INVENTORY_PRODUCT}`,
            testId: "sidebar-nav-inventory-products"
          }
        ]
      : []),
    ...(canViewCategories
      ? [
          {
            label: t("sidebar-categories", "Categories"),
            icon: <Category />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_INVENTORY_CATEGORIES}`,
            testId: "sidebar-nav-inventory-categories"
          }
        ]
      : []),
    ...(canViewOrders
      ? [
          {
            label: t("sidebar-orders", "Orders"),
            icon: <RealEstateAgentOutlined />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_ORDERS_SALES_LIST}`,
            testId: "sidebar-nav-orders-sales"
          }
        ]
      : []),
    ...(showFinance
      ? [
          {
            label: t("sidebar-finance", "Finance"),
            icon: <PriceCheck />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_FINANCE}`,
            testId: "sidebar-nav-finance",
            items: [
              {
                label: t("sidebar-payments", "Payments"),
                icon: <PaymentOutlined />,
                path: `${PORTAL_PREFIX}/${PAGE_PORTAL_FINANCE_PAYMENTS}`,
                testId: "sidebar-nav-finance-payments"
              },
              {
                label: t("sidebar-invoices", "Invoices"),
                icon: <Receipt />,
                path: `${PORTAL_PREFIX}/${PAGE_PORTAL_FINANCE_INVOICES}`,
                testId: "sidebar-nav-finance-invoices"
              },
              {
                label: t("sidebar-receipts", "Receipts"),
                icon: <Receipt />,
                path: `${PORTAL_PREFIX}/${PAGE_PORTAL_FINANCE_RECEIPTS_LIST}`,
                testId: "sidebar-nav-finance-receipts"
              }
            ]
          }
        ]
      : []),
    {
      label: t("sidebar-profile", "Profile"),
      icon: <Person />,
      path: `${PORTAL_PREFIX}/${PAGE_PORTAL_PROFILE}`,
      testId: "sidebar-nav-profile"
    },
    ...(isAdmin
      ? [
          {
            label: t("sidebar-stores", "Stores"),
            icon: <Store />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_STORES}`,
            testId: "sidebar-nav-stores"
          },
          {
            label: t("sidebar-company", "Company"),
            icon: <StoreOutlined />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_COMPANY}`,
            testId: "sidebar-nav-company"
          }
        ]
      : []),
    ...(isStoreAdmin
      ? [
          {
            label: t("sidebar-store", "Store"),
            icon: <StoreOutlined />,
            path: `${PORTAL_PREFIX}/${PAGE_PORTAL_STORE}`,
            testId: "sidebar-nav-store"
          }
        ]
      : [])
    // {
    //   label: "Administration",
    //   icon: <Settings />,
    //   path: `${PORTAL_PREFIX}/${PAGE_PORTAL_ADMIN}`,
    //   items: [
    //     // {
    //     //   label: "Profile",
    //     //   icon: <Person />,
    //     //   path: `${PORTAL_PREFIX}/${PAGE_PORTAL_PROFILE}`
    //     // },
    //     // {
    //     //   label: "Company",
    //     //   icon: <StoreOutlined />,
    //     //   path: `${PORTAL_PREFIX}/${PAGE_PORTAL_COMPANY}`
    //     // }
    //     // {
    //     //   label: "Employees",
    //     //   icon: <Hail />,
    //     //   path: `${PORTAL_PREFIX}/${PAGE_PORTAL_PEOPLE_EMPLOYEES}`
    //     // }
    //     // {
    //     //   label: "System Settings",
    //     //   icon: <AdminPanelSettingsOutlined />,
    //     //   path: `${PORTAL_PREFIX}/${PAGE_PORTAL_ADMIN_SETTINGS}`
    //     // },
    //     // {
    //     //   label: "Audit Logs",
    //     //   icon: <Feed />,
    //     //   path: `${PORTAL_PREFIX}/${PAGE_PORTAL_ADMIN_LOGS}`
    //     // }
    //   ]
    // }
  ];
};

export default getSideBarMenuItems;
