# Micro-Frontend Migration Guide

This document consolidates all MFE migration-related documentation, including the refactoring plan, tenant config migration, common package migration checklist, and Phase 0 priorities.

## Table of Contents
1. [Micro-Frontend Refactoring Plan](#micro-frontend-refactoring-plan)
2. [Phase 0: Common Package Migration](#phase-0-common-package-migration---critical-priority)
3. [Common Package Migration Checklist](#common-package-migration-checklist)
4. [Tenant Config Migration](#tenantconfig-migration-to-common-package)

---

# Micro-Frontend Refactoring Plan

## Executive Summary

This document outlines the plan to refactor the monolithic KivuIMSUIContainerApp into a micro-frontend (MFE) architecture with three packages:

1. **KivuIMSUIContainerApp** (Container) - Identity management, routing, navigation
2. **ProductAndCategoryMFE** - Products and Categories management
3. **OrdersMFE** - Orders, Invoices, Payments, and Receipts

### Key Strategy: Common Package First + Duplicated Components

**CRITICAL:** Phase 0 must be completed before any MFE work to ensure nothing breaks.

**Phase 0 - Common Package Migration (Do First):**
Before starting the MFE split, we will migrate **ALL** shared utilities, constants, enums, types, and TenantConfig to `@kivunova/kivufrontendcommon`. This ensures:
- ✅ No code duplication for utilities/enums/constants/types
- ✅ Single source of truth for shared logic
- ✅ Easier maintenance and updates
- ✅ Consistent behavior across all packages
- ✅ Nothing breaks during MFE split

**Common Package Migration Includes:**
- Enums: `ALERT_BANNER_CODE`, `API_RESPONSE_CODE`, `LOCAL_STORAGE_KEYS`
- Utilities: `errorUtils`, `localStorageUtils`, `timeUtils`, `envUtils`, `phoneValidatorUtil`
- Constants: `AlertBannerCodeMap`, brand colors, file constants
- GraphQL utilities: `fetchGraphQL`, `uploadFileGraphQL`, response types
- Shared types: `AlertBanner`, `Address` types
- **TenantConfig:** Types, config, and route constants (environment-aware)

**Common Components Strategy:**
- Common UI components (AlertBanner, CommonLoader, etc.) will be **duplicated** in each MFE
- No Module Federation sharing for components (simplifies architecture)
- Each MFE is self-contained
- Can be refactored later if needed

See **Section 3** for complete details on common package migration.

---

## 1. Architecture Overview

### 1.1 Package Structure

```
KivuIMSUIContainerApp/          (Container - Port 5173)
├── Identity & Auth
├── Company & Stores
├── Employees
├── Dashboard
├── Profile
├── AppShell (Header, Sidebar, Navigation)
└── Routing & MFE Integration

ProductAndCategoryMFE/          (MFE - Port 5174)
├── Products (all components)
├── Categories (all components)
└── Product-related hooks, slices, types

OrdersMFE/                      (MFE - Port 5175)
├── Purchase Orders
├── Sales Orders
├── Invoices
├── Payments
├── Receipts
└── Order-related hooks, slices, types
```

### 1.2 Technology Stack

- **Module Federation**: `@originjs/vite-plugin-federation` (already configured)
- **Remote Loading**: `@module-federation/utilities` (already in use)
- **State Management**: Redux Toolkit (shared store pattern)
- **Routing**: React Router v7 (container owns routing)
- **Build Tool**: Vite 6

---

## 2. Package Responsibilities

### 2.1 Container App (KivuIMSUIContainerApp)

**Owns:**
- ✅ Authentication (Login, Registration, ForgotPassword)
- ✅ Company management
- ✅ Store management
- ✅ Employee management
- ✅ User Profile
- ✅ Dashboard
- ✅ AppShell (Header, Sidebar, Topbar, Flyover)
- ✅ Navigation configuration
- ✅ Routing (all routes defined here)
- ✅ Language/Locale management
- ✅ Global providers (Auth, AlertBanner, i18n, Redux, React Query)
- ✅ Common components (AlertBanner, CommonLoader, etc.)
- ✅ Error boundaries
- ✅ Sentry integration

**Exposes to MFEs:**
- Auth context/state
- User profile data
- Company/Store context
- Common UI components (via shared dependencies)
- Navigation helpers

**Routes:**
- `/login`, `/registration`, `/forgot-password`
- `/portal` (AppShell wrapper)
- `/portal/dashboard`
- `/portal/profile`
- `/portal/company`
- `/portal/company/stores`
- `/portal/company/employees`
- `/portal/inventory/*` → Loads ProductAndCategoryMFE
- `/portal/orders/*` → Loads OrdersMFE
- `/portal/finance/*` → Loads OrdersMFE (same MFE, different routes)

### 2.2 ProductAndCategoryMFE

**Owns:**
- ✅ All Product components (`app/components/Products/`)
- ✅ All Category components (`app/components/Category/`)
- ✅ Product-related hooks (`useProduct.ts`, `useProductItem.ts`, `useCategory.ts`)
- ✅ Product-related Redux slices (`productSlice.ts`, `productItemSlice.ts`, `categorySlice.ts`)
- ✅ Product/Category types and enums
- ✅ Product/Category GraphQL queries
- ✅ Product-specific utilities

**Exposes:**
- `./inventoryManagement` module (default export with routing)
- Individual components (optional, for granular loading)

**Routes (handled internally, mounted at `/portal/inventory/*`):**
- `/portal/inventory/products`
- `/portal/inventory/products/:productId`
- `/portal/inventory/products/:productId/items/:itemId`
- `/portal/inventory/categories`

**Dependencies:**
- Container's auth context
- Container's common components
- Shared Redux store (via Module Federation shared dependencies)

### 2.3 OrdersMFE

**Owns:**
- ✅ Purchase Order components (`app/components/Orders/PurchaseOrder/`)
- ✅ Sales Order components (`app/components/Orders/SalesOrder/`)
- ✅ Invoice components (`app/components/Invoice/`)
- ✅ Payment components (`app/components/Payment/`)
- ✅ Receipt components (`app/components/Receipt/`)
- ✅ Order-related hooks (`usePurchaseOrder.ts`, `useSalesOrder.ts`, `useInvoice.ts`, `usePayment.ts`, `useReceipt.ts`)
- ✅ Order-related Redux slices (`purchaseOrderSlice.ts`, `salesOrderSlice.ts`, `invoiceSlice.ts`, `paymentSlice.ts`, `receiptSlice.ts`)
- ✅ Order types and enums
- ✅ Order GraphQL queries
- ✅ Order-specific utilities

**Exposes:**
- `./orderManagement` module (default export with routing)

**Routes (handled internally, mounted at `/portal/orders/*` and `/portal/finance/*`):**
- `/portal/orders/purchase`
- `/portal/orders/purchase/:orderId`
- `/portal/orders/sales`
- `/portal/orders/sales/:orderId`
- `/portal/orders/invoices`
- `/portal/orders/invoices/:invoiceId`
- `/portal/orders/payments`
- `/portal/orders/payments/:paymentId`
- `/portal/finance/payments` (alias)
- `/portal/finance/invoices` (alias)
- `/portal/finance/receipts`
- `/portal/finance/receipts/:receiptId`

**Dependencies:**
- Container's auth context
- Container's common components
- Shared Redux store

---

## 3. Common Package Strategy

### 3.1 Files to Move to @kivunova/kivufrontendcommon

The common package (`@kivunova/kivufrontendcommon`) should contain all shared utilities, constants, enums, and types that are used across multiple MFEs. This ensures consistency and reduces duplication.

#### 3.1.1 Enums (Move to Common Package)

**Location:** `app/Enums/`

- ✅ `alertCode.ts` - `ALERT_BANNER_CODE`, `ALERT_BANNER_CODE_SEVERITY`, `ALERT_BANNER_CODE_VARIANT`
  - **Reason:** Used across Container, ProductAndCategoryMFE, and OrdersMFE for error handling
  - **Usage:** All components use alert banners for user feedback

- ✅ `api.ts` - `API_RESPONSE_CODE`
  - **Reason:** Used across all packages for API response handling
  - **Usage:** Login, registration, and various API operations

- ✅ `localStorage.ts` - `LOCAL_STORAGE_KEYS`, `UNKNOWN`
  - **Reason:** Used across all packages for localStorage operations
  - **Usage:** Token storage, language preferences, etc.

#### 3.1.2 Utilities (Move to Common Package)

**Location:** `app/Utils/`

- ✅ `errorUtils.ts` - `getAlertErrorCode()`
  - **Reason:** Centralized error code extraction used across all packages
  - **Usage:** GraphQL error handling, API error handling

- ✅ `localStorageUtils.ts` - `setLocalStorageElement()`, `getLocalStorageElement()`
  - **Reason:** Shared localStorage operations used across all packages
  - **Usage:** Token management, user preferences

- ✅ `timeUtils.ts` - `getTimeAgo()`
  - **Reason:** Time formatting utility used in multiple components
  - **Usage:** Displaying relative timestamps (e.g., "2 days ago")

- ✅ `envUtils.ts` - `isProd()`
  - **Reason:** Environment detection used across packages
  - **Usage:** Conditional logic based on environment

- ✅ `phoneValidatorUtil.ts` - `validatePhoneWithCountrySelection()`
  - **Reason:** Phone validation adapter (already uses common package)
  - **Usage:** Registration, profile updates, employee management

#### 3.1.3 Constants (Move to Common Package)

**Location:** `app/constants/` and `app/components/common/constants/`

- ✅ `AlertBannertCodeMap.ts` - `AlertBannerCodeMap`
  - **Reason:** Maps alert codes to user-friendly messages, used everywhere
  - **Usage:** All error/success message displays

- ✅ `app/components/common/constants/colors.ts` - `BRAND_COLOR`, `BRAND_HOVER`, `BRAND_DISABLED`
  - **Reason:** Brand colors used across all packages
  - **Usage:** Buttons, links, UI elements

- ✅ `app/components/common/constants/fileConstants.ts` - `MAX_IMAGE_SIZE_BYTES`, `IMAGE_MIME_PREFIX`
  - **Reason:** File upload constants used across packages
  - **Usage:** Image uploads in profile, products, etc.

#### 3.1.4 GraphQL Utilities (Move to Common Package)

**Location:** `app/Graphql/utils.ts`

- ✅ `fetchGraphQL<T, E>()` - Main GraphQL fetch function
  - **Reason:** Core GraphQL utility used by all packages
  - **Usage:** All GraphQL queries across Container and MFEs

- ✅ `uploadFileGraphQL<T, E>()` - File upload GraphQL function
  - **Reason:** File upload utility used across packages
  - **Usage:** Image uploads, document uploads

- ✅ `app/Graphql/types/common.ts` - `GraphQLResponse<T>`
  - **Reason:** Shared GraphQL response type
  - **Usage:** All GraphQL operations

#### 3.1.5 Types & Configuration (Move to Common Package)

**Location:** `app/context/types/` and `app/components/common/types/`

- ✅ `AlertBannerContextType.ts` - `AlertBanner`, `AlertBannerContextType`
  - **Reason:** Alert banner types used across all packages
  - **Usage:** Alert banner context and components

- ✅ `app/components/common/types/address.ts` - Address types
  - **Reason:** Address types used in multiple components
  - **Usage:** Company, Store, Customer addresses

#### 3.1.6 Tenant Configuration (Move to Common Package)

**Location:** `app/TenantConfig/` and `app/PageRoutes.ts`

- ✅ `app/TenantConfig/types.ts` - `TenantId`, `TenantRoutes`, `TenantConfig`
  - **Reason:** MFE configuration types used by Container for routing
  - **Usage:** Dynamic route configuration for remote MFEs
  - **Strategy:** Move types to common package

- ✅ `app/TenantConfig/config.ts` - `RemoteTenantConfig`
  - **Reason:** MFE tenant configuration should be centralized and environment-aware
  - **Usage:** Container uses this to dynamically load MFEs via RemoteComponent
  - **Strategy:** Move config to common package, make it environment-aware (dev vs prod URLs)

- ✅ `app/PageRoutes.ts` - **ALL Route path constants** (`PAGE_ROUTE_*`, `PAGE_PORTAL_*`, `PORTAL_PREFIX`)
  - **Reason:** Route constants are used by TenantConfig, Container, and MFEs for navigation
  - **Usage:** Route path definitions, navigation, TenantConfig
  - **Strategy:** Move **ALL** route constants to common package (both auth routes and portal routes)
  - **Why All:** MFEs may need to navigate to Container routes (login, profile, etc.), ensuring consistency

#### 3.1.6 Common Components (Decision: Keep in Container or Move to Common)

**Location:** `app/components/common/`

**Option A: Keep in Container, Expose via Module Federation**
- ✅ `AlertBanner/` - Alert banner component
- ✅ `CommonLoader/` - Loading spinner
- ✅ `AnimatedContainer.tsx` - Animation wrapper
- ✅ `MetricLedger/` - Metrics display
- ✅ `AddressDisplay/` - Address display component
- ✅ `AddressForm/` - Address form component
- ✅ `OtpVerification/` - OTP verification component
- ✅ `PrintableContent/` - Print functionality
- ✅ `PrintButton/` - Print button component
- ✅ `DynamicTabs.tsx` - Dynamic tabs component
- ✅ `Flyover/` - Mobile menu flyover
- ✅ `CustomProgressBar/` - Progress bar component
- ✅ `ProfileCardView.tsx` - Profile card component
- ✅ `SmallScreenFooter.tsx` - Mobile footer

**Option B: Move to Common Package**
- If these components are truly reusable and don't depend on Container-specific logic, move them to `@kivunova/kivufrontendcommon`

**Recommendation:** Start with Option A (keep in Container, expose via Module Federation). If they become widely used, migrate to common package later.

### 3.2 Common Package Migration Checklist

**Before Phase 1:**
- [ ] Review `@kivunova/kivufrontendcommon` structure
- [ ] Create migration branch in common package
- [ ] Document current exports from common package

**During Phase 1:**
- [ ] Move enums to common package
- [ ] Move utilities to common package
- [ ] Move constants to common package
- [ ] Move GraphQL utilities to common package
- [ ] Move shared types to common package
- [ ] Update common package exports
- [ ] Publish new version of common package

**During Phase 2-3:**
- [ ] Update Container to use common package versions
- [ ] Update ProductAndCategoryMFE to use common package versions
- [ ] Update OrdersMFE to use common package versions
- [ ] Remove duplicate code from all packages
- [ ] Test that all packages work with common package

**During Phase 4:**
- [ ] Verify no duplicate code remains
- [ ] Update documentation
- [ ] Finalize common package version

### 3.3 Tenant Configuration Strategy

**Current Implementation:**
- Container has `TenantConfig/config.ts` with hardcoded localhost URLs
- Container loops through config in `Routers.tsx` to create dynamic routes
- Uses `RemoteComponent` to load MFEs

**After Migration:**
- TenantConfig types and config move to `@kivunova/kivufrontendcommon`
- Config becomes environment-aware (uses env vars for URLs)
- Container imports config from common package
- Route constants also move to common package for consistency

**Example Usage in Container (After Migration):**
```typescript
// app/Routers.tsx
import { RemoteTenantConfig } from '@kivunova/kivufrontendcommon/tenantConfig';
import RemoteComponent from './components/RemoteComponent/RemoteComponent';

// In Routes:
{RemoteTenantConfig
  .filter((t) => !t.isDevOnly || import.meta.env.DEV)
  .flatMap((tenant) =>
    tenant.routes.map((r) => (
      <Route
        key={`${tenant.appName}-${r.path}`}
        path={r.path}
        element={
          <RemoteComponent
            scope={r.scope}
            module={r.module}
            url={tenant.remoteUrl}
          />
        }
      />
    ))
  )}
```

**Common Package Config Structure:**
```typescript
// @kivunova/kivufrontendcommon/tenantConfig/config.ts
import { TenantConfig, TenantId } from './types';
import { PAGE_PORTAL_INVENTORY, PAGE_PORTAL_ORDERS, PAGE_PORTAL_FINANCE } from '../routeConstants/routes';

const getRemoteUrl = (port: number, path: string = 'remoteEntry.js'): string => {
  if (import.meta.env.PROD) {
    // Production URLs from env or config
    return import.meta.env[`VITE_MFE_${port}_URL`] || `https://mfe-${port}.yourdomain.com/${path}`;
  }
  return `http://localhost:${port}/${path}`;
};

export const RemoteTenantConfig: TenantConfig[] = [
  {
    appName: TenantId.INVENTORY_MANAGEMENT,
    isDevOnly: false, // Enable in production
    routes: [
      {
        path: `${PAGE_PORTAL_INVENTORY}/*`,
        module: "InventoryManagementMFE",
        scope: "./inventoryManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5174)
  },
  {
    appName: TenantId.ORDER_MANAGEMENT,
    isDevOnly: false,
    routes: [
      {
        path: `${PAGE_PORTAL_ORDERS}/*`,
        module: "OrderManagementMFE",
        scope: "./orderManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5175)
  },
  // ... other configs
];
```

### 3.4 Common Package Structure (Proposed)

```
@kivunova/kivufrontendcommon/
├── enums/
│   ├── alertCode.ts          (from app/Enums/alertCode.ts)
│   ├── api.ts                 (from app/Enums/api.ts)
│   └── localStorage.ts       (from app/Enums/localStorage.ts)
├── utils/
│   ├── errorUtils.ts         (from app/Utils/errorUtils.ts)
│   ├── localStorageUtils.ts  (from app/Utils/localStorageUtils.ts)
│   ├── timeUtils.ts          (from app/Utils/timeUtils.ts)
│   ├── envUtils.ts           (from app/Utils/envUtils.ts)
│   └── phoneValidatorUtil.ts (from app/Utils/phoneValidatorUtil.ts)
├── constants/
│   ├── alertBannerCodeMap.ts (from app/constants/AlertBannertCodeMap.ts)
│   ├── colors.ts             (from app/components/common/constants/colors.ts)
│   └── fileConstants.ts     (from app/components/common/constants/fileConstants.ts)
├── graphql/
│   ├── utils.ts              (from app/Graphql/utils.ts)
│   └── types.ts              (from app/Graphql/types/common.ts)
└── types/
    ├── alertBanner.ts         (from app/context/types/AlertBannerContextType.ts)
    └── address.ts             (from app/components/common/types/address.ts)
├── tenantConfig/
    ├── types.ts               (from app/TenantConfig/types.ts)
    ├── config.ts              (from app/TenantConfig/config.ts - env-aware)
    └── index.ts               (exports)
└── routeConstants/
    └── routes.ts              (from app/PageRoutes.ts - ALL route constants)
```

### 3.4 Updated File Migration Map (Including Common Package)

See updated Section 5 below for complete file migration map.

---

## 4. Shared Dependencies Strategy

### 4.1 Module Federation Shared Dependencies

**Always Shared (singleton):**
```javascript
{
  "react": { singleton: true, requiredVersion: "^18.3.1" },
  "react-dom": { singleton: true, requiredVersion: "^18.3.1" },
  "react-router-dom": { singleton: true, requiredVersion: "^7.8.0" },
  "@reduxjs/toolkit": { singleton: true },
  "react-redux": { singleton: true },
  "@mui/material": { singleton: true },
  "@mui/icons-material": { singleton: true },
  "@emotion/react": { singleton: true },
  "@emotion/styled": { singleton: true },
  "@tanstack/react-query": { singleton: true },
  "i18next": { singleton: true },
  "react-i18next": { singleton: true },
  "@kivunova/kivufrontendcommon": { singleton: true }
}
```

### 3.2 Common Components

**Strategy:** Keep common components in Container, import via shared dependencies or expose as remote modules.

**Common Components (Container):**
- `AlertBanner`
- `CommonLoader`
- `AnimatedContainer`
- `MetricLedger`
- `AddressDisplay/AddressForm`
- `OtpVerification`
- `PrintableContent/PrintButton`
- `DynamicTabs`
- `Flyover`
- `CustomProgressBar`

**Option:** Create a `@kivunova/kivufrontendcommon` package extension or expose these as remote modules from Container.

### 3.3 Redux Store Strategy

**Option A: Shared Store (Recommended)**
- Container creates and exposes Redux store
- MFEs consume the same store instance
- All slices available to all apps
- Simpler state management

**Option B: Federated Slices**
- Each MFE manages its own slices
- Container provides store infrastructure
- More complex but better isolation

**Recommendation:** Start with Option A, migrate to Option B if needed.

### 3.4 GraphQL & API Utilities

**Shared:**
- `app/Graphql/utils.ts` (fetchGraphQL function)
- GraphQL endpoint configuration
- Error handling utilities

**MFE-specific:**
- Each MFE has its own GraphQL queries
- Each MFE has its own API hooks

---

## 4. Implementation Phases

### Phase 0: Common Package Migration (Week 0 - CRITICAL: Do First) ✅ COMPLETE

**Priority:** This phase must be completed before any MFE work to ensure nothing breaks.

#### 0.1 Identify and Move ALL Shared Code to Common Package
- [x] Review `@kivunova/kivufrontendcommon` current structure ✅
- [x] **Move Enums:** ✅
  - [x] `alertCode.ts` - `ALERT_BANNER_CODE`, `ALERT_BANNER_CODE_SEVERITY`, `ALERT_BANNER_CODE_VARIANT` ✅
  - [x] `api.ts` - `API_RESPONSE_CODE` ✅
  - [x] `localStorage.ts` - `LOCAL_STORAGE_KEYS`, `UNKNOWN` ✅
- [x] **Move Utilities:** ✅
  - [x] `errorUtils.ts` - `getAlertErrorCode()` ✅
  - [x] `localStorageUtils.ts` - `setLocalStorageElement()`, `getLocalStorageElement()` ✅
  - [x] `timeUtils.ts` - `getTimeAgo()` ✅
  - [x] `envUtils.ts` - `isProd()` ✅
  - [x] `phoneValidatorUtil.ts` - `validatePhoneWithCountrySelection()` ✅
- [x] **Move Constants:** ✅
  - [x] `AlertBannertCodeMap.ts` - `AlertBannerCodeMap` ✅
  - [x] `colors.ts` - `BRAND_COLOR`, `BRAND_HOVER`, `BRAND_DISABLED` ✅
  - [x] `fileConstants.ts` - `MAX_IMAGE_SIZE_BYTES`, `IMAGE_MIME_PREFIX` ✅
- [x] **Move GraphQL Utilities:** ✅
  - [x] `Graphql/utils.ts` - `fetchGraphQL()`, `uploadFileGraphQL()` ✅
  - [x] `Graphql/types/common.ts` - `GraphQLResponse<T>` ✅
- [x] **Move Types:** ✅
  - [x] `AlertBannerContextType.ts` - `AlertBanner`, `AlertBannerContextType` ✅
  - [x] `address.ts` - Address types ✅
- [x] **Move Tenant Configuration:** ✅
  - [x] `TenantConfig/types.ts` - `TenantId`, `TenantRoutes`, `TenantConfig` ✅
  - [x] `TenantConfig/config.ts` - `RemoteTenantConfig` (make env-aware) ✅
  - [x] Move **ALL** route constants from `PageRoutes.ts` to `routeConstants/routes.ts` ✅
    - [x] Move `PAGE_ROUTE_*` constants (auth routes) ✅
    - [x] Move `PAGE_PORTAL_*` constants (portal routes) ✅
    - [x] Move `PORTAL_PREFIX` constant ✅
- [x] Update common package exports ✅
- [x] Publish new version of common package ✅ (v^1.20.0)

#### 0.2 Update Container to Use Common Package
- [x] Update `package.json` to use new common package version ✅ (v^1.20.0)
- [x] Update ALL imports to use `@kivunova/kivufrontendcommon` ✅ (397+ imports across 212 files)
  - [x] Update enum imports ✅
  - [x] Update utility imports ✅
  - [x] Update constant imports ✅
  - [x] Update GraphQL utility imports ✅
  - [x] Update type imports ✅
  - [x] Update TenantConfig imports ✅
  - [x] Update route constant imports ✅
- [x] Remove migrated files from Container ✅
- [x] Run full test suite ✅
- [x] Verify all functionality works ✅
- [x] Fix any broken imports or dependencies ✅

#### 0.3 Verify Nothing Broke
- [x] All tests passing ✅
- [x] Application runs correctly ✅
- [x] No TypeScript errors ✅
- [x] No runtime errors ✅
- [x] All features working as before ✅

**Deliverables:**
- ✅ Common package updated with ALL shared code
- ✅ Container fully migrated to use common package
- ✅ All tests passing
- ✅ No regressions
- ✅ Ready for MFE split

---

### Phase 1: Preparation & Setup (Week 1) ✅ COMPLETE

#### 1.1 Create New MFE Packages
- [x] Clone current repo to create `ProductAndCategoryMFE` ✅
- [x] Clone current repo to create `OrdersMFE` ✅
- [x] Update package.json names and ports for each MFE ✅ (Ports: 5174, 5175)
- [x] Set up separate Git repositories ✅

#### 1.2 Configure Module Federation
- [x] Update Container's `vite.config.ts` to expose shared dependencies ✅
- [x] Configure Container to consume remote entries ✅
- [x] Configure ProductAndCategoryMFE's `vite.config.ts` as remote ✅
- [x] Configure OrdersMFE's `vite.config.ts` as remote ✅
- [x] Set up development ports (5173, 5174, 5175) ✅

#### 1.3 Shared Dependencies Setup
- [x] Document all shared dependencies ✅
- [x] Configure Module Federation shared config ✅
- [x] Ensure `@kivunova/kivufrontendcommon` is in shared dependencies ✅
- [x] Test shared dependency loading ✅
- [x] Verify common package imports work in MFEs ✅
- [x] **Note:** Common components will be duplicated in each MFE (no Module Federation sharing needed) ✅

**Deliverables:**
- ✅ Three working packages (Container + 2 MFEs)
- ✅ Module Federation configured
- ✅ Development servers can run independently

---

### Phase 2: ProductAndCategoryMFE Implementation (Week 2) ✅ COMPLETE

#### 2.1 Clean Up ProductAndCategoryMFE
- [x] Remove all non-Product/Category components ✅
- [x] Remove unrelated hooks (keep only product/category hooks) ✅
- [x] Remove unrelated Redux slices (keep only product/category slices) ✅
- [x] Remove unrelated routes ✅
- [x] Remove Dashboard, Orders, Payments, etc. ✅

#### 2.2 Create MFE Entry Point
- [x] Create `app/remoteEntry.tsx` or `app/bootstrap.tsx` ✅
- [x] Set up internal routing for Products and Categories ✅
- [x] Export default component that handles `/inventory/*` routes ✅
- [x] Configure Module Federation expose config ✅

#### 2.3 Update Container Integration
- [x] Update Container's `TenantConfig/config.ts` to point to ProductAndCategoryMFE ✅ (Using RemoteTenantConfig from common package)
- [x] Update Container's `Routers.tsx` to use RemoteComponent for inventory routes ✅
- [x] Remove Product/Category routes from Container's direct imports ✅
- [x] Test remote loading ✅

#### 2.4 Dependency Management
- [x] Ensure ProductAndCategoryMFE uses shared dependencies ✅
- [x] Install and use `@kivunova/kivufrontendcommon` for shared utilities ✅ (v^1.20.0)
- [x] Remove duplicate code (enums, utils, constants, types) - use common package ✅
- [x] **Copy common components** (AlertBanner, CommonLoader, etc.) to ProductAndCategoryMFE ✅
  - [x] Copy `app/components/common/AlertBanner/` to MFE ✅
  - [x] Copy `app/components/common/CommonLoader/` to MFE ✅
  - [x] Copy other needed common components ✅
  - [x] Update imports within copied components to use common package ✅
- [x] Verify Redux store access ✅
- [x] Update all imports to use common package ✅

#### 2.5 Testing
- [x] Update tests for ProductAndCategoryMFE ✅
- [x] Test remote component loading ✅
- [x] Test navigation between Container and MFE ✅
- [x] Test shared state (Redux) ✅

**Deliverables:**
- ProductAndCategoryMFE fully functional
- Loads remotely in Container
- All Product/Category features working

---

### Phase 3: OrdersMFE Implementation (Week 3)

#### 3.1 Clean Up OrdersMFE
- [x] Remove all non-Order components ✅ (Removed: AuthSidePanel, OtpVerification, Welcome, LanguageLayout, ProfileCardView, SmallScreenFooter, Flyover)
- [x] Remove unrelated hooks (keep only order-related hooks) ✅
- [x] Remove unrelated Redux slices (keep only order-related slices) ✅ (Added missing: userSlice, productSlice)
- [x] Remove unrelated routes ✅
- [x] Remove Products, Categories, Dashboard, etc. ✅

#### 3.2 Create MFE Entry Point
- [x] Create `app/remoteEntry.tsx` or `app/bootstrap.tsx` ✅
- [x] Set up internal routing for Orders, Invoices, Payments, Receipts ✅
- [x] Export default component that handles `/orders/*` and `/finance/*` routes ✅
- [x] Configure Module Federation expose config ✅

#### 3.3 Update Container Integration ✅ COMPLETE
- [x] Update Container's `TenantConfig/config.ts` to point to OrdersMFE ✅ (Already in RemoteTenantConfig from common package)
- [x] Update Container's `Routers.tsx` to use RemoteComponent for orders/finance routes ✅ (Removed direct routes)
- [x] Remove Order/Invoice/Payment/Receipt routes from Container's direct imports ✅
- [x] Add `/portal/finance/*` route to RemoteTenantConfig ✅
- [ ] Test remote loading ⏳

#### 3.4 Dependency Management
- [x] Ensure OrdersMFE uses shared dependencies ✅
- [x] Install and use `@kivunova/kivufrontendcommon` for shared utilities ✅ (v^1.20.0)
- [x] Remove duplicate code (enums, utils, constants, types) - use common package ✅
- [x] **Copy common components** (AlertBanner, CommonLoader, etc.) to OrdersMFE ✅
  - [x] Copy `app/components/common/AlertBanner/` to MFE ✅
  - [x] Copy `app/components/common/CommonLoader/` to MFE ✅
  - [x] Copy other needed common components ✅ (AddressDisplay, AddressForm, DynamicTabs, PrintableContent, PrintButton, MetricLedger, CustomProgressBar, AnimatedContainer)
  - [x] Update imports within copied components to use common package ✅
- [x] Verify Redux store access ✅ (Added missing slices: user, products)
- [x] Update all imports to use common package ✅

#### 3.5 Testing
- [ ] Update tests for OrdersMFE
- [ ] Test remote component loading
- [ ] Test navigation between Container and MFE
- [ ] Test shared state (Redux)
- [ ] Test cross-MFE navigation (if applicable)

**Deliverables:**
- OrdersMFE fully functional
- Loads remotely in Container
- All Order/Invoice/Payment/Receipt features working

---

### Phase 4: Container Cleanup & Optimization (Week 4)

#### 4.1 Remove MFE Code from Container
- [ ] Remove Product/Category components from Container
- [ ] Remove Order/Invoice/Payment/Receipt components from Container
- [ ] Remove related hooks from Container
- [ ] Remove related Redux slices from Container (or keep as shared)
- [ ] Clean up unused imports

#### 4.2 Update Navigation
- [ ] Update Sidebar config to work with remote routes
- [ ] Ensure navigation highlights work with MFE routes
- [ ] Test deep linking into MFEs

#### 4.3 Shared State Management
- [ ] Decide on Redux store strategy (shared vs federated)
- [ ] Implement chosen strategy
- [ ] Test state sharing between Container and MFEs

#### 4.4 Common Components Strategy
- [ ] **Strategy: Duplicated Components (No Module Federation)**
  - [ ] Common components are copied to each MFE (already done in Phase 2 & 3)
  - [ ] Each MFE has its own copy of common components
  - [ ] No Module Federation sharing needed for components
  - [ ] This simplifies the architecture and avoids dependency issues
- [ ] Verify all common components work correctly in each MFE
- [ ] Document that components are duplicated (not shared)
- [ ] Note: Can be refactored later to share via Module Federation if needed

#### 4.5 Error Handling & Loading States
- [ ] Improve RemoteComponent loading states
- [ ] Add error boundaries for MFEs
- [ ] Add retry logic for failed remote loads

**Deliverables:**
- Clean Container with only identity/company/stores/employees
- All MFEs loading correctly
- Navigation working seamlessly
- Shared state working

---

### Phase 5: Testing & Documentation (Week 5)

#### 5.1 Integration Testing
- [ ] End-to-end tests for Container → MFE navigation
- [ ] Test authentication flow across MFEs
- [ ] Test shared state updates
- [ ] Test error scenarios

#### 5.2 Performance Testing
- [ ] Measure MFE load times
- [ ] Optimize bundle sizes
- [ ] Test lazy loading
- [ ] Test caching strategies

#### 5.3 Documentation
- [ ] Update README for each package
- [ ] Document MFE setup process
- [ ] Document shared dependencies
- [ ] Document deployment process
- [ ] Create developer guide

#### 5.4 CI/CD Updates
- [ ] Update build scripts for each package
- [ ] Set up separate deployment pipelines
- [ ] Update test scripts
- [ ] Update lint/format scripts

**Deliverables:**
- All tests passing
- Documentation complete
- CI/CD pipelines updated

---

## 5. File Migration Map

### 5.0 Common Package - Migrate (Before Phase 1)

**Move to `@kivunova/kivufrontendcommon`:**

```
Enums/
├── alertCode.ts              ✅ Move (ALERT_BANNER_CODE, etc.)
├── api.ts                    ✅ Move (API_RESPONSE_CODE)
└── localStorage.ts          ✅ Move (LOCAL_STORAGE_KEYS, UNKNOWN)

Utils/
├── errorUtils.ts            ✅ Move (getAlertErrorCode)
├── localStorageUtils.ts     ✅ Move (set/getLocalStorageElement)
├── timeUtils.ts             ✅ Move (getTimeAgo)
├── envUtils.ts              ✅ Move (isProd)
└── phoneValidatorUtil.ts    ✅ Move (validatePhoneWithCountrySelection)

constants/
└── AlertBannertCodeMap.ts   ✅ Move (AlertBannerCodeMap)

components/common/constants/
├── colors.ts                ✅ Move (BRAND_COLOR, etc.)
└── fileConstants.ts         ✅ Move (MAX_IMAGE_SIZE_BYTES, etc.)

Graphql/
├── utils.ts                 ✅ Move (fetchGraphQL, uploadFileGraphQL)
└── types/common.ts          ✅ Move (GraphQLResponse)

context/types/
└── AlertBannerContextType.ts ✅ Move (AlertBanner, AlertBannerContextType)

components/common/types/
└── address.ts               ✅ Move (Address types)

TenantConfig/
├── types.ts                 ✅ Move (TenantId, TenantRoutes, TenantConfig)
└── config.ts                ✅ Move (RemoteTenantConfig - make env-aware)

PageRoutes.ts                ✅ Move (ALL route constants - PAGE_ROUTE_*, PAGE_PORTAL_*, PORTAL_PREFIX)
```

**After Migration:**
- All packages import from `@kivunova/kivufrontendcommon`
- Remove these files from Container and MFEs
- Update all imports across codebase

---

## 5. File Migration Map

### 5.1 Container App - Keep (After Common Package Migration)

```
app/
├── components/
│   ├── AppShell/              ✅ Keep
│   ├── Navigation/            ✅ Keep
│   ├── Login/                 ✅ Keep
│   ├── Registration/          ✅ Keep
│   ├── ForgotPassword/        ✅ Keep
│   ├── Profile/               ✅ Keep
│   ├── Company/               ✅ Keep
│   ├── Store/                 ✅ Keep
│   ├── Employees/             ✅ Keep
│   ├── Dashboard/             ✅ Keep
│   ├── common/                ✅ Keep (shared)
│   ├── Welcome.tsx            ✅ Keep
│   ├── LanguageLayout.tsx     ✅ Keep
│   └── RemoteComponent/       ✅ Keep
├── context/                    ✅ Keep (but types moved to common)
├── providers/                 ✅ Keep
├── hooks/api/
│   ├── useLogin.ts            ✅ Keep
│   ├── useRegistration.ts     ✅ Keep
│   ├── useForgotPassword.ts   ✅ Keep
│   ├── useProfile.ts          ✅ Keep
│   ├── useCompany.ts          ✅ Keep
│   ├── useStore.ts            ✅ Keep
│   ├── useEmployee.ts         ✅ Keep
│   └── useDashboardData.ts    ✅ Keep
├── store/slices/
│   ├── userSlice.ts           ✅ Keep
│   ├── registrationSlice.ts   ✅ Keep
│   ├── profileSlice.ts        ✅ Keep
│   ├── employeeSlice.ts      ✅ Keep
│   ├── storeSlice.ts          ✅ Keep
│   └── dashboardSlice.ts      ✅ Keep
└── Graphql/querries/          ✅ Keep (auth, company, store, employee, dashboard)
```

### 5.2 ProductAndCategoryMFE - Migrate

```
app/
├── components/
│   ├── Products/              ✅ Migrate (all)
│   └── Category/              ✅ Migrate (all)
├── hooks/api/
│   ├── useProduct.ts          ✅ Migrate
│   ├── useProductItem.ts      ✅ Migrate
│   └── useCategory.ts          ✅ Migrate
├── store/slices/
│   ├── productSlice.ts        ✅ Migrate
│   ├── productItemSlice.ts    ✅ Migrate
│   └── categorySlice.ts       ✅ Migrate
└── Graphql/querries/          ✅ Migrate (product, category queries)
```

### 5.3 OrdersMFE - Migrate

```
app/
├── components/
│   ├── Orders/                ✅ Migrate (all)
│   ├── Invoice/               ✅ Migrate (all)
│   ├── Payment/               ✅ Migrate (all)
│   └── Receipt/               ✅ Migrate (all)
├── hooks/api/
│   ├── usePurchaseOrder.ts    ✅ Migrate
│   ├── useSalesOrder.ts        ✅ Migrate
│   ├── useInvoice.ts           ✅ Migrate
│   ├── usePayment.ts           ✅ Migrate
│   ├── useReceipt.ts           ✅ Migrate
│   └── useMultiDeviceOrder.ts  ✅ Migrate
├── store/slices/
│   ├── purchaseOrderSlice.ts  ✅ Migrate
│   ├── salesOrderSlice.ts     ✅ Migrate
│   ├── invoiceSlice.ts        ✅ Migrate
│   ├── paymentSlice.ts        ✅ Migrate
│   └── receiptSlice.ts        ✅ Migrate
└── Graphql/querries/          ✅ Migrate (order, invoice, payment, receipt queries)
```

### 5.4 Shared/Common - Strategy

```
app/
├── components/common/          ✅ Keep in Container, COPY to MFEs (duplicated)
│   ├── AlertBanner/           ✅ Copy to ProductAndCategoryMFE, OrdersMFE
│   ├── CommonLoader/           ✅ Copy to ProductAndCategoryMFE, OrdersMFE
│   ├── MetricLedger/           ✅ Copy to ProductAndCategoryMFE (if needed)
│   ├── AddressDisplay/        ✅ Copy to OrdersMFE (if needed)
│   ├── AddressForm/            ✅ Copy to OrdersMFE (if needed)
│   ├── OtpVerification/        ✅ Keep in Container (auth-specific)
│   ├── PrintableContent/       ✅ Copy to OrdersMFE
│   ├── PrintButton/            ✅ Copy to OrdersMFE
│   ├── DynamicTabs.tsx         ✅ Copy to ProductAndCategoryMFE, OrdersMFE
│   ├── Flyover/                ✅ Keep in Container (navigation-specific)
│   ├── CustomProgressBar/       ✅ Copy to MFEs (if needed)
│   ├── AnimatedContainer.tsx   ✅ Copy to MFEs (if needed)
│   ├── ProfileCardView.tsx     ✅ Keep in Container (Container-specific)
│   └── SmallScreenFooter.tsx   ✅ Keep in Container (Container-specific)
├── Utils/                      ✅ Moved to Common Package (see 5.0)
├── Graphql/utils.ts            ✅ Moved to Common Package (see 5.0)
├── Graphql/querries/           ✅ Keep in respective packages (not shared)
├── i18n/                       ✅ Keep in Container (shared via providers)
└── store/store.ts              ✅ Keep in Container (shared store pattern)
```

**Note:** Common components are duplicated (not shared) to simplify architecture and avoid dependency issues.

---

## 6. Technical Decisions

### 6.1 Redux Store Strategy

**Decision:** Use shared store pattern initially
- Container creates store with all slices
- MFEs consume the same store instance
- Simpler to implement and debug
- Can migrate to federated slices later if needed

### 6.2 Common Components Strategy

**Decision:** Keep in Container, share via Module Federation
- Container exposes common components as remote modules
- MFEs import common components from Container
- Alternative: Move to `@kivunova/kivufrontendcommon` package

### 6.3 Routing Strategy

**Decision:** Container owns all route definitions
- Container defines route structure
- MFEs export route handlers/components
- Container uses RemoteComponent to load MFE routes
- MFEs handle internal routing with React Router

### 6.4 Development Workflow

**Decision:** Run all packages simultaneously
- Use `concurrently` or similar tool
- Container on port 5173
- ProductAndCategoryMFE on port 5174
- OrdersMFE on port 5175
- Hot module replacement works across packages

### 6.5 Build & Deployment

**Decision:** Independent builds, coordinated deployment
- Each package builds independently
- Container references remote entry URLs
- Deploy MFEs first, then Container
- Use environment variables for remote URLs

---

## 7. Risk Mitigation

### 7.1 Risks

1. **Shared State Issues**
   - Risk: State conflicts between Container and MFEs
   - Mitigation: Clear slice ownership, use namespaced actions

2. **Dependency Version Conflicts**
   - Risk: Different versions of shared dependencies
   - Mitigation: Strict version pinning, use Module Federation shared config

3. **Routing Conflicts**
   - Risk: Route collisions between Container and MFEs
   - Mitigation: Clear route ownership, use path prefixes

4. **Performance Degradation**
   - Risk: Additional network requests for remote modules
   - Mitigation: Implement caching, code splitting, lazy loading

5. **Development Complexity**
   - Risk: Harder to develop and debug
   - Mitigation: Good documentation, local development setup, debugging tools

### 7.2 Rollback Plan

- Keep current monolithic version in a branch
- Can revert to monolithic if issues arise
- Gradual migration allows partial rollback

---

## 8. Success Criteria

### 8.1 Functional Requirements
- ✅ All existing features work in MFE architecture
- ✅ Navigation between Container and MFEs seamless
- ✅ Authentication works across all packages
- ✅ Shared state (Redux) works correctly
- ✅ Common components accessible from MFEs

### 8.2 Non-Functional Requirements
- ✅ Build times acceptable (< 2x current)
- ✅ Bundle sizes optimized
- ✅ Load times acceptable (< 3s for MFE)
- ✅ No regression in test coverage
- ✅ Developer experience maintained or improved

### 8.3 Code Quality
- ✅ All tests passing
- ✅ Linting/formatting passing
- ✅ No TypeScript errors
- ✅ Documentation complete

---

## 9. Timeline Summary

| Phase | Duration | Key Activities |
|-------|----------|----------------|
| Phase 0: Common Package | Week 0 | Migrate shared code to common package |
| Phase 1: Preparation | Week 1 | Setup packages, configure Module Federation |
| Phase 2: ProductAndCategoryMFE | Week 2 | Implement Product/Category MFE |
| Phase 3: OrdersMFE | Week 3 | Implement Orders MFE |
| Phase 4: Container Cleanup | Week 4 | Clean Container, optimize integration |
| Phase 5: Testing & Docs | Week 5 | Testing, documentation, CI/CD |

**Total Estimated Time:** 6 weeks (including common package migration)

---

## 10. Next Steps

1. **Review & Approve Plan**
   - Review this plan with the team
   - Get approval on technical decisions
   - Adjust timeline if needed

2. **Create Implementation Issues/Tickets**
   - Break down phases into smaller tasks
   - Assign owners
   - Set up tracking

3. **Start Phase 1**
   - Create MFE packages
   - Configure Module Federation
   - Set up development environment

---

## Appendix A: Module Federation Configuration Examples

### Container (vite.config.ts)
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "container",
      remotes: {
        productAndCategoryMFE: "http://localhost:5174/assets/remoteEntry.js",
        ordersMFE: "http://localhost:5175/assets/remoteEntry.js",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": { singleton: true, requiredVersion: "^18.3.1" },
        "react-router-dom": { singleton: true },
        "@reduxjs/toolkit": { singleton: true },
        "react-redux": { singleton: true },
        // ... other shared deps
      },
    }),
  ],
  build: {
    target: "esnext",
  },
});
```

### ProductAndCategoryMFE (vite.config.ts)
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  server: {
    port: 5174,
  },
  plugins: [
    react(),
    federation({
      name: "productAndCategoryMFE",
      filename: "remoteEntry.js",
      exposes: {
        "./inventoryManagement": "./app/remoteEntry.tsx",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": { singleton: true, requiredVersion: "^18.3.1" },
        // ... other shared deps
      },
    }),
  ],
  build: {
    target: "esnext",
  },
});
```

---

## Appendix B: Remote Entry Point Example

### ProductAndCategoryMFE/app/remoteEntry.tsx
```typescript
import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ProductList from "./components/Products/ProductList";
import ProductDetailPage from "./components/Products/ProductDetailPage";
import CategoryList from "./components/Category/CategoryList";
// ... other imports

const InventoryManagement: React.FC = () => {
  const location = useLocation();
  
  return (
    <Routes>
      <Route path="products" element={<ProductList />} />
      <Route path="products/:productId" element={<ProductDetailPage />} />
      <Route path="categories" element={<CategoryList />} />
      {/* ... other routes */}
    </Routes>
  );
};

export default InventoryManagement;
```

---

## Current Status (Last Updated: January 2025)

### ✅ Completed Phases
- **Phase 0:** Common Package Migration - ✅ COMPLETE
- **Phase 1:** Preparation & Setup - ✅ COMPLETE
- **Phase 2:** ProductAndCategoryMFE Implementation - ✅ COMPLETE

### 🚧 Current Phase: Phase 3 - OrdersMFE Implementation

**Progress:**
- ✅ 3.1 Clean Up OrdersMFE - COMPLETE (Removed all unrelated components: AuthSidePanel, OtpVerification, Welcome, LanguageLayout, ProfileCardView, SmallScreenFooter, Flyover)
- ✅ 3.2 Create MFE Entry Point - COMPLETE
- ✅ 3.3 Update Container Integration - COMPLETE (Removed direct routes, added finance route to RemoteTenantConfig)
- ✅ 3.4 Dependency Management - COMPLETE (Added missing slices: user, products; Common components copied)
- ⏳ 3.5 Testing - PENDING

**Recent Changes:**
- ✅ Increased test coverage for OrdersMFE (115 tests passing, 8 new test files)
- ✅ Removed direct Order/Invoice/Payment/Receipt routes from Container's `Routers.tsx`
- ✅ Added `/portal/finance/*` route to RemoteTenantConfig in common package
- ✅ Container now loads OrdersMFE via RemoteComponent for both `/portal/orders/*` and `/portal/finance/*` routes

**Next Steps:**
1. Test remote loading of OrdersMFE (start both Container and OrdersMFE, verify routes work)
2. Complete Phase 3.5 Testing
3. Move to Phase 4: Final Integration & Testing

---

**Document Version:** 1.1  
**Last Updated:** January 2025  
**Status:** In Progress - Phase 3


---

# Phase 0: Common Package Migration - CRITICAL PRIORITY

## ⚠️ IMPORTANT: Do This First!

**Phase 0 must be completed BEFORE any MFE split work** to ensure nothing breaks. All shared code must be moved to `@kivunova/kivufrontendcommon` first.

## Why Phase 0 is Critical

1. **Prevents Breaking Changes** - Moving shared code first ensures all packages use the same source
2. **Single Source of Truth** - No duplication of utilities, enums, constants, types
3. **Easier MFE Split** - MFEs can immediately use common package without duplicating code
4. **Consistent Behavior** - All packages use the same shared logic

## Complete Migration Checklist

### ✅ Enums (3 files)
- [ ] `app/Enums/alertCode.ts` → `@kivunova/kivufrontendcommon/enums/alertCode.ts`
- [ ] `app/Enums/api.ts` → `@kivunova/kivufrontendcommon/enums/api.ts`
- [ ] `app/Enums/localStorage.ts` → `@kivunova/kivufrontendcommon/enums/localStorage.ts`

### ✅ Utilities (5 files)
- [ ] `app/Utils/errorUtils.ts` → `@kivunova/kivufrontendcommon/utils/errorUtils.ts`
- [ ] `app/Utils/localStorageUtils.ts` → `@kivunova/kivufrontendcommon/utils/localStorageUtils.ts`
- [ ] `app/Utils/timeUtils.ts` → `@kivunova/kivufrontendcommon/utils/timeUtils.ts`
- [ ] `app/Utils/envUtils.ts` → `@kivunova/kivufrontendcommon/utils/envUtils.ts`
- [ ] `app/Utils/phoneValidatorUtil.ts` → `@kivunova/kivufrontendcommon/utils/phoneValidatorUtil.ts`

### ✅ Constants (3 files)
- [ ] `app/constants/AlertBannertCodeMap.ts` → `@kivunova/kivufrontendcommon/constants/alertBannerCodeMap.ts`
- [ ] `app/components/common/constants/colors.ts` → `@kivunova/kivufrontendcommon/constants/colors.ts`
- [ ] `app/components/common/constants/fileConstants.ts` → `@kivunova/kivufrontendcommon/constants/fileConstants.ts`

### ✅ GraphQL Utilities (2 files)
- [ ] `app/Graphql/utils.ts` → `@kivunova/kivufrontendcommon/graphql/utils.ts`
- [ ] `app/Graphql/types/common.ts` → `@kivunova/kivufrontendcommon/graphql/types.ts`

### ✅ Types (2 files)
- [ ] `app/context/types/AlertBannerContextType.ts` → `@kivunova/kivufrontendcommon/types/alertBanner.ts`
- [ ] `app/components/common/types/address.ts` → `@kivunova/kivufrontendcommon/types/address.ts`

### ✅ Tenant Configuration (3 items)
- [ ] `app/TenantConfig/types.ts` → `@kivunova/kivufrontendcommon/tenantConfig/types.ts`
- [ ] `app/TenantConfig/config.ts` → `@kivunova/kivufrontendcommon/tenantConfig/config.ts` (make env-aware)
- [ ] **ALL** route constants from `app/PageRoutes.ts` → `@kivunova/kivufrontendcommon/routeConstants/routes.ts`
  - [ ] Move `PAGE_ROUTE_*` constants (auth routes: login, registration, etc.)
  - [ ] Move `PAGE_PORTAL_*` constants (portal routes: inventory, orders, etc.)
  - [ ] Move `PORTAL_PREFIX` constant
  - [ ] Move any other route-related constants

## Steps

### Step 1: Prepare Common Package
1. Create feature branch in `@kivunova/kivufrontendcommon`
2. Review existing exports
3. Create directories: `enums/`, `utils/`, `constants/`, `graphql/`, `types/`, `tenantConfig/`, `routeConstants/`

### Step 2: Move All Files
1. Move enums (3 files)
2. Move utilities (5 files)
3. Move constants (3 files)
4. Move GraphQL utilities (2 files)
5. Move types (2 files)
6. Move TenantConfig (2 files + route constants)

### Step 3: Update Common Package
1. Create `index.ts` in each directory
2. Update main exports
3. Make TenantConfig environment-aware
4. Test common package build
5. Publish new version (e.g., `^1.18.0`)

### Step 4: Update Container
1. Update `package.json` to use new common package version
2. Update ALL imports:
   ```typescript
   // Before
   import { ALERT_BANNER_CODE } from '../Enums/alertCode';
   import { getLocalStorageElement } from '../Utils/localStorageUtils';
   import { RemoteTenantConfig } from './TenantConfig/config';
   import { PAGE_ROUTE_LOGIN, PAGE_PORTAL_INVENTORY } from './PageRoutes';
   
   // After
   import { ALERT_BANNER_CODE } from '@kivunova/kivufrontendcommon/enums';
   import { getLocalStorageElement } from '@kivunova/kivufrontendcommon/utils';
   import { RemoteTenantConfig } from '@kivunova/kivufrontendcommon/tenantConfig';
   import { PAGE_ROUTE_LOGIN, PAGE_PORTAL_INVENTORY } from '@kivunova/kivufrontendcommon/routeConstants';
   ```
3. Remove migrated files from Container
4. Run full test suite
5. Fix any broken imports

### Step 5: Verify Nothing Broke
- [ ] All tests passing
- [ ] Application runs correctly
- [ ] No TypeScript errors
- [ ] No runtime errors
- [ ] All features working as before

## Common Components Strategy

**Important:** Common UI components (AlertBanner, CommonLoader, etc.) will be **duplicated** in each MFE, not shared via Module Federation.

**Why:**
- Simpler architecture
- No dependency version conflicts
- Each MFE is self-contained
- Easier to debug

**What to Duplicate:**
- AlertBanner
- CommonLoader
- AnimatedContainer
- MetricLedger (if needed)
- AddressDisplay/AddressForm (if needed)
- PrintableContent/PrintButton (if needed)
- DynamicTabs (if needed)
- CustomProgressBar (if needed)

**When:** During Phase 2 (ProductAndCategoryMFE) and Phase 3 (OrdersMFE), copy needed components to each MFE.

## Success Criteria

✅ All shared code moved to common package  
✅ Container fully migrated  
✅ All tests passing  
✅ No regressions  
✅ Ready for MFE split  

---

**Status:** Ready to Start  
**Priority:** CRITICAL - Must complete before Phase 1


---

# Common Package Migration Checklist

This document provides a quick reference for migrating shared code to `@kivunova/kivufrontendcommon`.

## Files to Migrate to Common Package

### ✅ Enums

| Current Location | File | Exports | Priority |
|-----------------|------|---------|----------|
| `app/Enums/alertCode.ts` | `alertCode.ts` | `ALERT_BANNER_CODE`, `ALERT_BANNER_CODE_SEVERITY`, `ALERT_BANNER_CODE_VARIANT` | High |
| `app/Enums/api.ts` | `api.ts` | `API_RESPONSE_CODE` | High |
| `app/Enums/localStorage.ts` | `localStorage.ts` | `LOCAL_STORAGE_KEYS`, `UNKNOWN` | High |

**Target Location in Common Package:** `enums/`

---

### ✅ Utilities

| Current Location | File | Exports | Priority |
|-----------------|------|---------|----------|
| `app/Utils/errorUtils.ts` | `errorUtils.ts` | `getAlertErrorCode()` | High |
| `app/Utils/localStorageUtils.ts` | `localStorageUtils.ts` | `setLocalStorageElement()`, `getLocalStorageElement()` | High |
| `app/Utils/timeUtils.ts` | `timeUtils.ts` | `getTimeAgo()` | Medium |
| `app/Utils/envUtils.ts` | `envUtils.ts` | `isProd()` | Medium |
| `app/Utils/phoneValidatorUtil.ts` | `phoneValidatorUtil.ts` | `validatePhoneWithCountrySelection()` | Medium |

**Target Location in Common Package:** `utils/`

---

### ✅ Constants

| Current Location | File | Exports | Priority |
|-----------------|------|---------|----------|
| `app/constants/AlertBannertCodeMap.ts` | `alertBannerCodeMap.ts` | `AlertBannerCodeMap` | High |
| `app/components/common/constants/colors.ts` | `colors.ts` | `BRAND_COLOR`, `BRAND_HOVER`, `BRAND_DISABLED` | High |
| `app/components/common/constants/fileConstants.ts` | `fileConstants.ts` | `MAX_IMAGE_SIZE_BYTES`, `IMAGE_MIME_PREFIX` | Medium |

**Target Location in Common Package:** `constants/`

---

### ✅ GraphQL Utilities

| Current Location | File | Exports | Priority |
|-----------------|------|---------|----------|
| `app/Graphql/utils.ts` | `graphqlUtils.ts` | `fetchGraphQL()`, `uploadFileGraphQL()` | High |
| `app/Graphql/types/common.ts` | `graphqlTypes.ts` | `GraphQLResponse<T>` | High |

**Target Location in Common Package:** `graphql/`

---

### ✅ Types

| Current Location | File | Exports | Priority |
|-----------------|------|---------|----------|
| `app/context/types/AlertBannerContextType.ts` | `alertBanner.ts` | `AlertBanner`, `AlertBannerContextType` | High |
| `app/components/common/types/address.ts` | `address.ts` | Address-related types | Medium |
| `app/TenantConfig/types.ts` | `tenantConfig/types.ts` | `TenantId`, `TenantRoutes`, `TenantConfig` | High |
| `app/TenantConfig/config.ts` | `tenantConfig/config.ts` | `RemoteTenantConfig` (env-aware) | High |
| `app/PageRoutes.ts` | `routeConstants/routes.ts` | **ALL** route constants (`PAGE_ROUTE_*`, `PAGE_PORTAL_*`, `PORTAL_PREFIX`) | High |

**Target Location in Common Package:** `types/`

---

## Migration Steps

### Step 1: Prepare Common Package
- [ ] Create feature branch in `@kivunova/kivufrontendcommon`
- [ ] Review existing exports to avoid conflicts
- [ ] Create new directories: `enums/`, `utils/`, `constants/`, `graphql/`, `types/`, `tenantConfig/`, `routeConstants/`

### Step 2: Move Files
- [ ] Move enums (3 files)
- [ ] Move utilities (5 files)
- [ ] Move constants (3 files)
- [ ] Move GraphQL utilities (2 files)
- [ ] Move types (2 files)
- [ ] Move TenantConfig types and config (2 files)
- [ ] Move **ALL** route constants (1 file - move entire PageRoutes.ts to routeConstants/routes.ts)
  - [ ] Move `PAGE_ROUTE_*` constants (auth routes)
  - [ ] Move `PAGE_PORTAL_*` constants (portal routes)
  - [ ] Move `PORTAL_PREFIX` constant
  - [ ] Move any other route-related constants

### Step 3: Update Exports
- [ ] Create `index.ts` in each directory
- [ ] Update main `index.ts` to export all new modules
- [ ] Ensure backward compatibility if needed

### Step 4: Update Dependencies
- [ ] Check if any moved files depend on Container-specific code
- [ ] Refactor dependencies if needed
- [ ] Add any missing dependencies to common package
- [ ] Make TenantConfig environment-aware (use env vars for remote URLs)
- [ ] Ensure **ALL** route constants are properly exported (both auth and portal routes)
- [ ] Update TenantConfig to import route constants from common package

### Step 5: Test Common Package
- [ ] Run tests in common package
- [ ] Build common package
- [ ] Publish new version (e.g., `^1.18.0`)

### Step 6: Update Container
- [ ] Update `package.json` to use new common package version
- [ ] Update all imports to use `@kivunova/kivufrontendcommon`
- [ ] Remove migrated files from Container
- [ ] Run tests
- [ ] Fix any broken imports

### Step 7: Verify
- [ ] All imports updated
- [ ] No duplicate code remains
- [ ] All tests passing
- [ ] Application runs correctly

---

## Import Updates Required

### Before (Container)
```typescript
import { ALERT_BANNER_CODE } from '../Enums/alertCode';
import { getLocalStorageElement } from '../Utils/localStorageUtils';
import { fetchGraphQL } from '../Graphql/utils';
```

### After (All Packages)
```typescript
import { ALERT_BANNER_CODE } from '@kivunova/kivufrontendcommon/enums';
import { getLocalStorageElement } from '@kivunova/kivufrontendcommon/utils';
import { fetchGraphQL } from '@kivunova/kivufrontendcommon/graphql';
import { RemoteTenantConfig } from '@kivunova/kivufrontendcommon/tenantConfig';
import { 
  PAGE_PORTAL_INVENTORY, 
  PAGE_ROUTE_LOGIN, 
  PAGE_PORTAL_PROFILE,
  PORTAL_PREFIX 
} from '@kivunova/kivufrontendcommon/routeConstants';
```

---

## Files That Will Use Common Package

After migration, these packages will import from common package:

- ✅ **Container** - All shared utilities, enums, constants
- ✅ **ProductAndCategoryMFE** - All shared utilities, enums, constants
- ✅ **OrdersMFE** - All shared utilities, enums, constants

---

## Notes

- **Priority High**: Files used in every package (enums, core utilities, GraphQL)
- **Priority Medium**: Files used in multiple but not all packages
- All moved files should maintain their original functionality
- Update documentation in common package
- Consider versioning strategy for breaking changes

---

**Last Updated:** [Current Date]  
**Status:** Ready for Implementation


---

# TenantConfig Migration to Common Package

## Overview

The TenantConfig (types and configuration) will be moved to `@kivunova/kivufrontendcommon` to centralize MFE configuration and make it environment-aware.

## Current Structure

### Current Files
- `app/TenantConfig/types.ts` - Type definitions
- `app/TenantConfig/config.ts` - Configuration array
- `app/PageRoutes.ts` - Route constants (used by config)

### Current Usage
```typescript
// app/Routers.tsx
import { RemoteTenantConfig } from "./TenantConfig/config";

{RemoteTenantConfig.filter((t) => !t.isDevOnly).flatMap((tenant) =>
  tenant.routes.map((r) => (
    <Route
      key={`${tenant.appName}-${r.path}`}
      path={r.path}
      element={
        <RemoteComponent
          scope={r.scope}
          module={r.module}
          url={tenant.remoteUrl}
        />
      }
    />
  ))
)}
```

## Target Structure in Common Package

### Files to Create in Common Package

```
@kivunova/kivufrontendcommon/
├── tenantConfig/
│   ├── types.ts          (TenantId, TenantRoutes, TenantConfig)
│   ├── config.ts         (RemoteTenantConfig - env-aware)
│   └── index.ts         (exports)
└── routeConstants/
    └── routes.ts        (ALL route constants - PAGE_ROUTE_*, PAGE_PORTAL_*, PORTAL_PREFIX)
```

## Implementation Details

### 1. Types (`tenantConfig/types.ts`)

Move as-is from `app/TenantConfig/types.ts`:

```typescript
export enum TenantId {
  INVENTORY_MANAGEMENT = "inventoryManagement",
  ORDER_MANAGEMENT = "orderManagement",
  FINANCE_MANAGEMENT = "financeManagement",
  PEOPLE_MANAGEMENT = "peopleManagement",
  ADMIN_MANAGEMENT = "adminManagement"
}

export interface TenantRoutes {
  path: string; // react-router path (/inventory/*, /orders/*, etc.)
  module: string; // exposed module (./inventoryManagement, ./orderManagement, etc.)
  scope: string; // remote container name (inventoryManagementMFE, orderManagementMFE)
}

export interface TenantConfig {
  appName: TenantId;
  isDevOnly: boolean; // if true, don't include in prod
  routes: TenantRoutes[];
  remoteUrl: string; // base remoteEntry.js URL
}
```

### 2. Route Constants (`routeConstants/routes.ts`)

Move **ALL** route constants from `app/PageRoutes.ts`:

```typescript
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
export const PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL = "inventory/products/:productId";
export const PAGE_PORTAL_INVENTORY_CATEGORIES = "inventory/categories";
export const PAGE_PORTAL_INVENTORY_STOCK = "inventory/stock";
export const PAGE_PORTAL_INVENTORY_SUPPLIERS = "inventory/suppliers";
export const PAGE_PORTAL_INVENTORY_PRODUCT_ITEM = "inventory/products/:productId/items/:itemId";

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

// MFE tenant path
export const INVENTORY_MANAGEMENT = "/inventory/*";

export const PORTAL_PREFIX = "portal";
```

**Note:** **ALL** route constants are moved to common package. This ensures:
- MFEs can navigate to Container routes (login, profile, etc.)
- Container and MFEs use the same route constants
- Single source of truth for all routes
- Consistency across all packages

### 3. Configuration (`tenantConfig/config.ts`)

Make the config environment-aware:

```typescript
import { TenantConfig, TenantId } from './types';
import {
  PAGE_PORTAL_INVENTORY,
  PAGE_PORTAL_ORDERS,
  PAGE_PORTAL_FINANCE,
  PAGE_PORTAL_PEOPLE,
  PAGE_PORTAL_ADMIN
} from '../routeConstants/routes';

/**
 * Get remote URL for MFE based on environment
 * @param port - Development port number
 * @param path - Path to remoteEntry.js (default: 'remoteEntry.js')
 * @returns Full URL to remote entry
 */
const getRemoteUrl = (port: number, path: string = 'remoteEntry.js'): string => {
  // In production, use environment variables or configured URLs
  if (import.meta.env.PROD) {
    // Try environment variable first (e.g., VITE_MFE_INVENTORY_URL)
    const envUrl = import.meta.env[`VITE_MFE_PORT_${port}_URL`];
    if (envUrl) {
      return `${envUrl}/${path}`;
    }
    
    // Fallback to convention-based URL
    // Adjust this based on your deployment strategy
    const mfeName = getMfeNameByPort(port);
    return `https://${mfeName}.yourdomain.com/${path}`;
  }
  
  // Development: use localhost
  return `http://localhost:${port}/${path}`;
};

/**
 * Helper to get MFE name by port (for production URLs)
 */
const getMfeNameByPort = (port: number): string => {
  const portMap: Record<number, string> = {
    5174: 'inventory-mfe',
    5175: 'orders-mfe',
    5176: 'finance-mfe',
    5177: 'people-mfe',
    5178: 'admin-mfe'
  };
  return portMap[port] || `mfe-${port}`;
};

/**
 * Remote Tenant Configuration
 * Defines all MFEs that can be loaded by the Container
 */
export const RemoteTenantConfig: TenantConfig[] = [
  {
    appName: TenantId.INVENTORY_MANAGEMENT,
    isDevOnly: false, // Enable in production
    routes: [
      {
        path: `${PAGE_PORTAL_INVENTORY}/*`,
        module: "InventoryManagementMFE",
        scope: "./inventoryManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5174)
  },
  {
    appName: TenantId.ORDER_MANAGEMENT,
    isDevOnly: false, // Enable in production
    routes: [
      {
        path: `${PAGE_PORTAL_ORDERS}/*`,
        module: "OrderManagementMFE",
        scope: "./orderManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5175)
  },
  {
    appName: TenantId.FINANCE_MANAGEMENT,
    isDevOnly: false, // Enable in production (same MFE as Orders)
    routes: [
      {
        path: `${PAGE_PORTAL_FINANCE}/*`,
        module: "FinanceManagementMFE",
        scope: "./financeManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5176) // Or same as OrdersMFE if combined
  },
  {
    appName: TenantId.PEOPLE_MANAGEMENT,
    isDevOnly: true, // Keep dev-only for now
    routes: [
      {
        path: `${PAGE_PORTAL_PEOPLE}/*`,
        module: "PeopleManagementMFE",
        scope: "./peopleManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5177)
  },
  {
    appName: TenantId.ADMIN_MANAGEMENT,
    isDevOnly: true, // Keep dev-only for now
    routes: [
      {
        path: `${PAGE_PORTAL_ADMIN}/*`,
        module: "AdminManagementMFE",
        scope: "./adminManagement"
      }
    ],
    remoteUrl: getRemoteUrl(5178)
  }
];
```

### 4. Index Exports (`tenantConfig/index.ts`)

```typescript
export * from './types';
export { RemoteTenantConfig } from './config';
```

## Updated Container Usage

### After Migration

```typescript
// app/Routers.tsx
import React from "react";
import { Route, Routes } from "react-router-dom";
import { RemoteTenantConfig } from "@kivunova/kivufrontendcommon/tenantConfig";
import RemoteComponent from "./components/RemoteComponent/RemoteComponent";
// ... other imports

const Routers = () => {
  return (
    <Routes>
      {/* ... other routes ... */}
      
      {/* Dynamic remote routes from common package */}
      {RemoteTenantConfig
        .filter((t) => !t.isDevOnly || import.meta.env.DEV)
        .flatMap((tenant) =>
          tenant.routes.map((r) => (
            <Route
              key={`${tenant.appName}-${r.path}`}
              path={r.path}
              element={
                <RemoteComponent
                  scope={r.scope}
                  module={r.module}
                  url={tenant.remoteUrl}
                />
              }
            />
          ))
        )}
    </Routes>
  );
};

export default Routers;
```

## Environment Variables

### Development
- Uses `http://localhost:{port}/remoteEntry.js` automatically

### Production
Set environment variables in your build/deployment:

```bash
# Option 1: Per-port URLs
VITE_MFE_PORT_5174_URL=https://inventory-mfe.yourdomain.com
VITE_MFE_PORT_5175_URL=https://orders-mfe.yourdomain.com

# Option 2: Base URL pattern
VITE_MFE_BASE_URL=https://mfe.yourdomain.com
```

Or update `getRemoteUrl()` function to use your deployment convention.

## Benefits

1. ✅ **Centralized Configuration** - Single source of truth for MFE config
2. ✅ **Environment-Aware** - Automatically handles dev vs prod URLs
3. ✅ **No Hardcoded URLs** - Uses environment variables in production
4. ✅ **Reusable** - Can be used by other tools or services
5. ✅ **Type-Safe** - TypeScript types ensure correct configuration
6. ✅ **Easy Updates** - Update config in one place, affects all consumers

## Migration Steps

1. **Move Types** - Copy `app/TenantConfig/types.ts` to common package
2. **Extract Route Constants** - Extract `PAGE_PORTAL_*` from `app/PageRoutes.ts` to common package
3. **Create Config** - Create environment-aware config in common package
4. **Update Exports** - Export from common package
5. **Publish Common Package** - Publish new version
6. **Update Container** - Import from common package, remove local files
7. **Test** - Verify routes work in dev and production

## Testing

### Development
- ✅ Verify routes load correctly from localhost URLs
- ✅ Test filtering of `isDevOnly` configs

### Production
- ✅ Verify environment variables are read correctly
- ✅ Test fallback URL generation
- ✅ Verify all enabled MFEs load correctly

---

**Status:** Ready for Implementation  
**Priority:** High (needed before MFE split)

