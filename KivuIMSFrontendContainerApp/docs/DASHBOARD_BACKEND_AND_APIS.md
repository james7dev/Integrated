# Dashboard Backend and APIs

This document covers how to source dashboard data from the backend: current state, product/order service patterns, recommended API shapes, **trend calculation**, and **performance**.

---

## 1. Current state

- **Dashboard UI:** [DashboardPage.tsx](../app/components/Dashboard/DashboardPage.tsx) renders metric cards (Net Revenue, Gross Profit, Transactions, etc.), Sales vs Inventory chart, Inventory Movement by store, Top Moving Category, and Most Sold Products.
- **Data source today:** All values are **hardcoded** in [useDashboardData.ts](../app/hooks/api/useDashboardData.ts). Sales vs Inventory for the date range is generated client-side in [metricsUtils.ts](../app/components/Dashboard/utils/metricsUtils.ts). No dashboard API calls.
- **Proxy:** KivuIMSProxyService exposes GraphQL and forwards to identity, membership, and inventory. There are **no dashboard or analytics queries** in the proxy.

---

## 2. What data the backend must provide

| Dashboard element | Required data | Source |
|-------------------|---------------|--------|
| Metric cards (Net Revenue, Gross Profit, Transactions, Margin, AOV, Products Sold) | Aggregates over date range + comparison period for "vs today" % | Orders/transactions + line items |
| Sales vs Inventory Trend | Time series: per day (or bucket) sales and inventory | Orders/fulfillments + inventory snapshots or movements |
| Inventory Movement by store | Per-store metric for the period | Inventory movements or transactions by store_id |
| Top Moving Category | Per-category aggregate (e.g. units sold or revenue) | Order line items → products → categories |
| Most Sold Products | Top N products by quantity (or value) sold | Order line items grouped by product |

---

## 3. Product and order services review

### 3.1 Product service (via proxy, inventory backend)

- **Queries:** `listProducts(input)`, `getProductDetail(input)`, `listProductItemsByProduct(input)`, `listProductItemAvailability(input)`, `getLowStockAlerts`.
- **Pattern:** Single `input` argument; proxy forwards to inventory REST; tenant from token (no companyId in input).
- **Inventory REST (examples):** `POST /api/products/list`, `POST /api/products/detail`, `POST /api/product-items/list-by-product`, `GET /api/product-items/low-stock`.
- **Response shape:** `{ code: String!, ...data }` (e.g. `ListProductsResponse { code, products }`). Product has `id`, `name`, `category`, `status`, etc.; ProductItem has `productId`, `storeId`, `state`, `price`, `totalQuantity`, `remainingQuantity`.

### 3.2 Order service (Order MFE – not in proxy yet)

- **Expected:** `getSalesOrderList(input)`, `getSalesOrderDetail(input)`, `createSalesOrder`, `updateSalesOrder`. Input: `companyId?`, `storeId?`, `status?`.
- **SalesOrder:** `id`, `documentNumber`, `companyId`, `storeId`, `status`, `totalAmount`, `currency`, `createdAt`, **lineItems** with `productId`, `productName`, `quantity`, `unitPrice`, `totalPrice`, `itemEntries` (productItemId, quantity, status, soldAt).
- This shape is enough for dashboard aggregates: revenue, profit (if cost available), transaction count, AOV, products sold, and breakdowns by product/category/store.

---

## 4. Recommended dashboard API shape

Align with existing patterns: **single input**, **code + payload** response, **tenant from token**, optional **storeId**.

### 4.1 GraphQL (recommended)

```graphql
input GetDashboardMetricsInput {
  startDate: String!
  endDate: String!
  storeId: String
}

type DashboardKpi {
  id: String!
  title: String!
  value: String!
  trend: Float!
  positive: Boolean
  spark: [Float!]
}

type SalesInventoryDataPoint {
  date: String!
  sales: Float!
  inventory: Float!
}

type CategoryShare {
  label: String!
  value: Float!
}

type ProductShare {
  name: String!
  percent: Float!
}

type DashboardMetricsResponse {
  code: String!
  kpis: [DashboardKpi!]
  salesAndInventoryTrend: [SalesInventoryDataPoint!]
  movementByStore: [CategoryShare!]
  topCategories: [CategoryShare!]
  mostSoldProducts: [ProductShare!]
}

# In queries
getDashboardMetrics(input: GetDashboardMetricsInput!): DashboardMetricsResponse
```

Proxy calls backend e.g. `POST /api/dashboard/metrics` with `{ startDate, endDate, storeId? }` and maps JSON to this type. Frontend [useDashboardData.ts](../app/hooks/api/useDashboardData.ts) calls `getDashboardMetrics` and maps to existing [DashboardData](../app/components/Dashboard/types/dashboardTypes.ts).

### 4.2 REST backend (optional)

- `GET /api/dashboard/metrics?startDate=...&endDate=...&storeId=...`
- Response: `{ code, kpis, salesAndInventoryTrend, movementByStore, topCategories, mostSoldProducts }` (same shape as above). Proxy can call this and expose it as the GraphQL query above.

---

## 5. Trend calculation

**Trend** in the UI = percentage change vs a comparison period (e.g. "vs today" = selected range vs previous period of same length).

**Formula:**

- `current` = aggregate for the selected date range (e.g. Feb 9–16).
- `previous` = aggregate for the **previous** period of the same length (e.g. Feb 2–8).
- `trendPercent = previous !== 0 ? ((current - previous) / previous) * 100 : 0`
- `positive = current >= previous`

**Sparkline:** Time series of the same metric **within** the selected range (e.g. one value per day). Return as `spark: [Float!]` per KPI.

**Where to compute:** In the **backend**. Run two aggregations (current period + previous period), compute `trendPercent` and `positive`, and optionally build `spark` from daily (or bucketed) values. Return `value`, `trendPercent`, `positive`, and `spark` so the frontend only displays them.

---

## 6. Performance

| Lever | What to do |
|-------|------------|
| **Pre-aggregation** | Store daily (or hourly) rollups in tables (e.g. `daily_sales`: date, store_id, revenue, transaction_count, units_sold). Dashboard queries SUM over these instead of raw orders/line items. |
| **Materialized views** | PostgreSQL: create a materialized view that pre-joins/aggregates; refresh on a schedule (e.g. every 15 min or nightly). Dashboard reads from the view. |
| **Caching** | Cache the dashboard API response (e.g. Redis) keyed by companyId, storeId, startDate, endDate; TTL 5–15 min. |
| **Indexes** | On orders/line items: `(company_id, store_id, created_at)`. On rollup tables: `(date, store_id)`. |
| **Single request** | One endpoint returns all dashboard metrics for the requested range; avoid multiple round-trips. |
| **Async refresh** | For heavy rollups, run a scheduled job that writes into `daily_sales` or a materialized view; API only reads. |

**Order of implementation:**

1. **First:** Compute trends in the backend (current + previous period); add response caching (Redis) keyed by company, store, date range; TTL 5–15 min.
2. **If still slow:** Introduce a daily (or finer) rollup table; fill via scheduled job; dashboard API aggregates only from this table.
3. **If needed:** Materialized view or read replica for analytics so heavy date-range scans don’t hit the primary transactional DB.

---

## 7. Data flow (high level)

```mermaid
sequenceDiagram
  participant UI as Container_Dashboard
  participant Proxy as KivuIMSProxyService
  participant API as Dashboard_Backend
  participant DB as Database

  UI->>Proxy: GraphQL getDashboardMetrics(start, end)
  Proxy->>API: GET/POST dashboard metrics
  API->>DB: Aggregation queries (or rollup tables)
  DB-->>API: Raw aggregates
  API->>API: Compute trends, build response
  API-->>Proxy: JSON
  Proxy-->>UI: GraphQL response
  UI->>UI: Map to DashboardData
```

---

## 8. References

- Container dashboard: [DashboardPage.tsx](../app/components/Dashboard/DashboardPage.tsx), [useDashboardData.ts](../app/hooks/api/useDashboardData.ts), [dashboardTypes.ts](../app/components/Dashboard/types/dashboardTypes.ts).
- Proxy: KivuIMSProxyService (GraphQL schema and inventory controller forwarding).
- Order MFE: [salesOrderQuery.ts](../../KivuIMSOrderManagementMFE/app/Graphql/querries/salesOrderQuery.ts), [salesOrder.ts](../../KivuIMSOrderManagementMFE/app/components/Orders/types/salesOrder.ts), [common.ts](../../KivuIMSOrderManagementMFE/app/components/Orders/types/common.ts).
