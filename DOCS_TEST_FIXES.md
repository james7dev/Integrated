# Kivu IMS E2E Test Analysis & Fix Guide

This document provides a detailed breakdown of the issues identified during the comprehensive E2E test execution and instructions on how to resolve them.

## Summary of Results
- **Total Tests:** 102
- **Passing:** 72
- **Failing:** 21
- **Pending/Skipped:** 9

---

## 1. Environmental & Data Dependencies (Staging)

### A. Analyst Role Redirect (Company Mismatch)
- **Issue:** The `analyst` user (`edevnow@gmail.com`) is consistently redirected to the `/membership` page.
- **Cause:** Diagnostic checks reveal that `edevnow@gmail.com` is associated with **Company ID `69208769fed3e321618d0f14`**, while the `admin` (`james2024karl@gmail.com`) and other working roles belong to **Company ID `692c4a7a2ac0d825955bca04`**.
- **Observation:** The Admin's company has an `ACTIVE` subscription, but the Analyst's company does **not** have an active subscription on staging, triggering the redirect.
- **Fix:** Either:
    1. Update the staging database to move `edevnow@gmail.com` to Company `692c4a7a2ac0d825955bca04`.
    2. Assign an active subscription plan to Company `69208769fed3e321618d0f14`.

### B. Admin Sales Order (Empty Customer List)
- **Issue:** The `admin` role fails during the "Create Sales Order" flow.
- **Cause:** When the admin selects a store, the customer autocomplete remains empty because the `listCustomers` GraphQL query returns an empty array `[]` for that store.
- **Fix:** Ensure that every store in the staging environment has at least one customer assigned, or update the test to select a store known to have customers.

### C. Download Apps Links
- **Issue:** `container/download-apps-flow.cy.ts` fails.
- **Cause:** The test expects valid `href` links for Mac and Windows installers, but these are currently empty or missing in the staging environment.
- **Fix:** This is a staging content issue. If installers aren't ready, this test should be skipped or the staging environment should be populated with placeholder installer links.

---

## 2. UI & Selector Regressions

### A. Registration "To-Login" Link
- **Issue:** `container/registration.cy.ts` fails to find the link to return to the login page.
- **Cause:** The selector `[data-testid='registration-to-login']` or the button text "Login" is not matching the current UI.
- **Fix:** Update `KivuIMSIntegrationTest/cypress/support/selectors.ts` to match the current DOM structure of the registration page.

### B. Login Spec Failures
- **Issue:** Several tests in `container/login.cy.ts` fail to find the email/password inputs or the submit button.
- **Cause:** This often happens when the i18n translations take too long to load, causing the component to render late or in a loading state.
- **Fix:** Increase the timeout for login selectors or ensure the i18n initialization is awaited before looking for form elements.

---

## 3. Improvements Applied

### Optimized GraphQL Utilities
- **Action:** Replaced existing `fetchGraphQL` and `uploadFileGraphQL` implementations in all MFEs and the Container app.
- **Benefit:**
    - Detailed console grouping of requests.
    - Explicit logging of Access and Refresh tokens.
    - Automatic Sentry exception capturing with full context.
    - Precise error mapping to Alert Banner codes.
    - Performance timing for every request and JSON parse.

### Multi-MFE Local Execution
- **Action:** Configured and started all MFEs (Orders, Inventory, Membership) on their respective ports (5174-5176).
- **Benefit:** Allows the Integration Test suite to run against a fully functional, integrated local environment while pointing to the staging backend.

---

## 4. How to Run Tests Locally

1. **Start MFEs:**
   ```bash
   # In each MFE directory (Container, Orders, Inventory, Membership)
   npm run build
   PORT=517X ./node_modules/.bin/serve -s dist -l 517X
   ```

2. **Run Cypress:**
   ```bash
   cd KivuIMSIntegrationTest
   npm run cy:run
   ```
