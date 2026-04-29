# Cypress E2E with GitHub Actions – Implementation Plan

## 1. HLD vs actual repository mapping

| HLD term | Actual repo / package | Path (for change detection) | Dev port |
|----------|------------------------|-----------------------------|----------|
| Container / Shell | KivuIMSUIContainerApp | `KivuIMSUIContainerApp/**` | 5173 |
| Inventory / Product MFE | KivuIMSProductAndCategoryMFE | `KivuIMSProductAndCategoryMFE/**` | 5174 |
| Orders MFE | KivuIMSOrderManagementMFE | `KivuIMSOrderManagementMFE/**` | 5175 |
| Membership MFE | KivuIMSMembershipMFE | `KivuIMSMembershipMFE/**` | 5176 |
| Users / Admin MFE | KivuImsAdminPortalUI | `KivuImsAdminPortalUI/**` | 5177 |
| Shared packages | KivuFrontendCommon | `KivuFrontendCommon/**` | N/A |
| Backend (proxy) | KivuIMSProxyService | `KivuIMSProxyService/**` | N/A |

**Notes:**

- The container loads Product, Order, and Membership as remotes via RemoteTenantConfig (KivuFrontendCommon/app/tenantConfig/config.ts); Admin Portal is a **separate app** (port 5177), not an MFE inside the shell.
- Routes: login at `/:lang?/login`, portal at `/:lang?/portal`, inventory at `/:lang?/portal/inventory/*`, orders at `/:lang?/portal/orders/*`, finance at `/:lang?/portal/finance/*`, membership at `/:lang?/membership/*` (from Routers.tsx and routeConstants).
- Each app has its own `.github/workflows/main.yml` (build + unit tests). There is **no repo root `.github`**; structure suggests either a monorepo with per-app workflows or multiple repos in one workspace.

---

## 2. Where Cypress lives

**Recommendation: single Cypress project inside the Container app** (KivuIMSUIContainerApp).

- E2E runs against the **container URL** (e.g. `http://localhost:5173`); the container then loads MFEs by URL (dev: localhost:5174/5175/5176).
- One `cypress.config.ts`, one `cypress/support`, one `cypress/e2e` with the HLD structure (smoke, container, inventory, orders, membership, users, shared).
- Keeps all E2E config and specs in the app that owns the entry point and routing.

**Alternative (if you prefer a dedicated E2E package):** add a top-level package (e.g. `KivuIMSE2E` or `e2e/`) with its own `package.json` and Cypress, and scripts/CI that start the container + MFEs then run Cypress. Same specs layout; only the location of `cypress/` and who runs the scripts changes.

---

## 3. Repository structure assumption and CI

- **If this is one Git repo (monorepo):** use a **root-level** workflow (e.g. `.github/workflows/cypress-e2e.yml` at repo root) so path filters can trigger on changes in any app. The workflow will:
  - Check out the repo (single checkout).
  - Install and build only what's needed (at least Container; for full E2E, also the three MFEs).
  - Start container (5173) + Product (5174) + Order (5175) + Membership (5176) in the background (e.g. `npm run dev` in each directory, or a root script if you add one).
  - Run Cypress from the Container app (e.g. `cd KivuIMSUIContainerApp && npx cypress run`).
- **If each app is a separate Git repo:** you won't have a single "root" workflow. Options: (a) run Cypress only from the Container repo against a **deployed staging URL** (`CYPRESS_BASE_URL`), so no need to start MFEs in CI; or (b) introduce a dedicated **E2E repo** that checks out Container + MFEs (or uses submodules) and runs Cypress. The plan below assumes **one monorepo** and a root workflow; we can adjust if you confirm polyrepo.

---

## 4. Path-based change detection (actual paths)

Use these path filters in GitHub Actions so the right suites run:

| Paths changed | Suites to run |
|---------------|----------------|
| `KivuIMSUIContainerApp/**` | Smoke + container |
| `KivuIMSProductAndCategoryMFE/**` | Smoke + inventory (product) |
| `KivuIMSOrderManagementMFE/**` | Smoke + orders |
| `KivuIMSMembershipMFE/**` | Smoke + membership |
| `KivuImsAdminPortalUI/**` | Smoke + users (admin) |
| `KivuFrontendCommon/**` | Smoke + shared regression |
| `KivuIMSProxyService/**` | Smoke + shared/backend regression |
| Any of the above | Smoke always; plus targeted suites above |
| Nightly / release | Full regression (all suites) |

Implement with `dorny/paths-filter` or manual `git diff` against `main` (or `github.event.before` on push) to set job outputs and matrix for Cypress.

---

## 5. Running the full stack for E2E (CI)

To run Cypress against the real container + remotes:

1. **Install:** Container + (for full or targeted runs) KivuIMSProductAndCategoryMFE, KivuIMSOrderManagementMFE, KivuIMSMembershipMFE. Install `@kivunova/kivufrontendcommon` from KivuFrontendCommon (e.g. `npm install` in each app; or link in a monorepo).
2. **Start in background (e.g. in order):**
   - MFE dev servers: KivuIMSProductAndCategoryMFE (5174), KivuIMSOrderManagementMFE (5175), KivuIMSMembershipMFE (5176).
   - Then container: KivuIMSUIContainerApp (5173).
3. **Wait:** `wait-on` (or similar) for `http://localhost:5173` (and optionally 5174–5176 if you want to ensure remotes are up).
4. **Run:** `CYPRESS_BASE_URL=http://localhost:5173 npx cypress run` from the Container app (or from the E2E package if you create one).

Remote URLs in CI must point to localhost. getRemoteUrl (KivuFrontendCommon) already uses `process.env.REACT_APP_MFE_PORT_*_URL` or `http://localhost:${port}`; for dev serve, the default localhost URLs are correct. Ensure the container build used in CI is built with the same env (or defaults) so it loads remotes at 5174/5175/5176.

---

## 6. Selector and auth gaps

- **Login:** LoginForm.tsx does not use `data-testid` on the form or submit button; unit tests use `getByLabelText("Email")` / `getByLabelText("Password")` / `getByText("Log in")`. For stable E2E, add `data-testid` (e.g. `login-email`, `login-password`, `login-submit`) and use them in Cypress; keep existing labels for a11y.
- **data-testid:** Many components already use `data-testid`. Audit critical E2E flows (login, navigation, one flow per MFE) and add `data-testid` where missing (especially in Container and shared components).
- **Auth in CI:** Implement `cy.loginAs(role)` using test credentials (e.g. `CYPRESS_ADMIN_EMAIL`, `CYPRESS_ADMIN_PASSWORD`) from GitHub secrets; ensure the backend (or stub) used in CI accepts these. If you use a seeded staging DB, use that; otherwise consider API-level mocks or a dedicated test user.

---

## 7. Implementation phases (aligned with HLD)

### Phase 1 – Cypress, smoke, first pipeline

- Add Cypress to KivuIMSUIContainerApp: `cypress.config.ts`, `cypress/support/e2e.ts`, `cypress/fixtures`, and `cypress/e2e/smoke/` (e.g. `login.cy.ts`, `navigation.cy.ts`), plus `cypress/e2e/container/` (e.g. `shell-load.cy.ts`, `remote-loading.cy.ts`).
- Add `data-testid` to login form (email, password, submit) and any elements used by smoke tests.
- Add npm scripts in Container: `cypress:open`, `cypress:run`, and optionally `cypress:run:smoke` (e.g. `--spec "cypress/e2e/smoke/**/*.cy.ts"`).
- GitHub Actions:
  - **Option A (monorepo):** Add `.github/workflows/cypress-e2e.yml` at **repo root** (create root `.github/workflows` if needed), trigger on `push` to `main` and `pull_request` to `main`, path filter so any UI repo change can trigger; one job that starts container + three MFEs (as above), then runs `cypress run` (or `cypress:run:smoke` for Phase 1).
  - **Option B (polyrepo / no root):** Add a second workflow in KivuIMSUIContainerApp/.github/workflows (e.g. `cypress-e2e.yml`) that runs on Container changes; for Phase 1 run only smoke (and optionally container) specs; use `CYPRESS_BASE_URL` pointing to a **staged URL** if you can't start MFEs in this repo.
- Config: `baseUrl: process.env.CYPRESS_BASE_URL || "http://localhost:5173"`, `specPattern: "cypress/e2e/**/*.cy.{js,ts}"`, `supportFile: "cypress/support/e2e.ts"`, video/screenshots on, `defaultCommandTimeout: 10000`.
- **Definition of done:** Cypress runs locally; smoke (and container) tests run in CI on every PR/push (or on main only if you prefer to limit triggers).

### Phase 2 – MFE suites and change detection

- Add MFE-specific specs under `cypress/e2e/inventory/`, `cypress/e2e/orders/`, `cypress/e2e/membership/`, `cypress/e2e/users/` (users = Admin Portal flows; note Admin is a separate app at 5177, so either run Cypress with a second base URL or test Admin in a separate job).
- Implement path-based change detection in the workflow (e.g. `dorny/paths-filter` with the path matrix above) and run only smoke + the suites for changed paths (e.g. `cypress run --spec "cypress/e2e/smoke/**,cypress/e2e/inventory/**"` when Product MFE changed).
- Add custom commands in `cypress/support/commands.ts`: `cy.loginAs(role)`, `cy.visitMfe(path)`, `cy.waitForAppReady()` (wait for shell + remotes). Use KivuFrontendCommon route constants for paths where possible.
- **Definition of done:** PRs that change a given MFE run smoke + that MFE's suite; artifacts (videos/screenshots) on failure.

### Phase 3 – Shared / backend regression and reporting

- Add `cypress/e2e/shared/` (e.g. `session-refresh.cy.ts`, `permission-guards.cy.ts`).
- Trigger shared/backend regression when `KivuFrontendCommon/**` or `KivuIMSProxyService/**` change; run smoke + shared (and optionally a minimal backend-health check).
- Improve reporting: upload Cypress screenshots/videos as artifacts; optionally add a reporter (e.g. `mochawesome` or Cypress Dashboard) for summaries.
- **Definition of done:** Shared and proxy changes run the shared regression suite; artifacts and basic reports available in CI.

### Phase 4 – Full regression and release

- Add a workflow (or schedule) for full regression: run all specs (smoke + container + inventory + orders + membership + users + shared), e.g. on schedule (nightly) or on release tag / `main` after merge.
- Optionally add a "release gate" job that must pass before deploy; document quality gates (e.g. smoke + targeted MFE must pass for PR merge; full regression must pass for release).
- **Definition of done:** Full regression runs on a defined trigger; release process documented and gated.

---

## 8. Architecture overview

```mermaid
flowchart LR
  subgraph trigger [Trigger]
    PR[Pull Request]
    PushMain[Push to main]
  end

  subgraph ci [GitHub Actions]
    Filter[Path filter]
    StartStack[Start Container + MFEs]
    Cypress[Cypress run]
    Artifacts[Upload artifacts]
  end

  subgraph app [Application]
    Container[Container 5173]
    Product[Product MFE 5174]
    Order[Order MFE 5175]
    Membership[Membership MFE 5176]
  end

  PR --> Filter
  PushMain --> Filter
  Filter --> StartStack
  StartStack --> Container
  StartStack --> Product
  StartStack --> Order
  StartStack --> Membership
  Container --> Cypress
  Cypress --> Artifacts
```

---

## 9. Risks and mitigations (from HLD, applied to your repos)

| Risk | Mitigation |
|------|-------------|
| Flaky tests | Use `data-testid` and deterministic waits; avoid brittle class/position selectors. |
| Slow CI | Selective runs via path filters; smoke-only on most PRs; full regression on schedule or release. |
| Cross-MFE dependencies | Smoke tests at container level (shell + remote load); keep MFE specs focused on that MFE's routes. |
| Unstable test data | Seeded staging data or dedicated test users; avoid depending on production. |
| Admin Portal separate app | Run Admin E2E in a separate job with `CYPRESS_BASE_URL=http://localhost:5177` or against staged Admin URL; or defer Admin E2E to Phase 2/4. |

---

## 10. Open decisions

1. **Monorepo vs polyrepo:** Confirm whether all apps live in one Git repo. If polyrepo, we should lock in Option B (Container-only workflow + staging URL) or an E2E repo that orchestrates multiple checkouts.
2. **Smoke trigger:** HLD says "every PR" might be too much. Decide: run smoke on every PR, or only on push to `main` (and optionally manual dispatch).
3. **Admin Portal E2E:** Include Admin (KivuImsAdminPortalUI) in the same Cypress project with a second base URL / config, or a separate workflow and Cypress project for Admin only.

Once these are decided, the plan can be executed phase by phase with minimal rework.
