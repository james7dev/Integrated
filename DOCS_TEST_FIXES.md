# E2E Test Fixes and Observations

This document summarizes the corrections made to the KivuIMS Integration Tests and observations regarding environmental dependencies.

## 1. Updated Credentials
**Issue:** Tests were failing due to outdated or inactive account credentials in `.env.local`.
**Correction:** Updated the environment variables with active staging accounts:
- **Admin:** `james2024karl@gmail.com` / `James@777`
- **Store Clerk:** `enockuwumukiza2@gmail.com`

## 2. Sidebar Role Visibility (Analyst)
**Issue:** `product-item-flow.cy.ts` (Analyst) was failing because it couldn't find the Finance sidebar link, and the `assertSidebarNavForPortalUser` command had incorrect expectations for the Analyst role.
**Correction:**
- Updated `KivuIMSIntegrationTest/cypress/support/portalUsers.ts`.
- The Analyst role actually has access to Dashboard, Products, Categories, and Orders in the current build, which was not reflected in the test support code.

## 3. Company Admin Data Dependency (Orders/Finance)
**Issue:** `sales-order-create-flow.cy.ts` and `finance-crud-flow.cy.ts` fail for the `admin` role during customer selection.
**Observation:**
- When a Company Admin selects a store (e.g., "Building and refurnishing materials"), the `GetCustomersList` GraphQL query returns an empty array.
- The test expects at least one customer to be selectable.
- **Status:** This is a data dependency. The tests pass for `storeAdmin` because that specific store account has customers. To fix for `admin`, the selected store in staging must have at least one customer assigned.

## 4. Membership Redirects
**Issue:** Some tests occasionally redirect to `/membership` if the account's subscription is not recognized as ACTIVE by the staging backend.
**Correction:**
- Added improved error logging via optimized `fetchGraphQL` utilities to see `ACCOUNT_NOT_ACTIVE` or other GraphQL-level errors directly in Cypress logs.
- Verified that the new `james2024karl@gmail.com` account successfully bypasses this redirect in most scenarios.

## 5. Analyst Shell Loading
**Issue:** Analyst tests still occasionally fail to find `app-shell`.
**Observation:** Analysts are restricted from Finance navigation in the sidebar configuration. If a test specifically asserts `sidebar-nav-finance` for an Analyst, it will fail. The `assertSidebarNavForPortalUser` was updated to correctly reflect that Analysts *cannot* see Finance, but *can* see Products/Orders.
