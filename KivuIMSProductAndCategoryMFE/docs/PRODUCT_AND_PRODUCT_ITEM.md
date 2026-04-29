# Product & Product Item — System Guide (Backend + UI)

This document describes **domain models**, **validation**, and **business logic** for products and product items, across the **inventory backend**, **GraphQL proxy**, and **this MFE** (`KivuIMSProductAndCategoryMFE`). It supersedes overlapping sections in monorepo `docs/PRODUCT_AND_PRODUCT_ITEM_BACKEND.md` and `docs/PRODUCT_AND_PRODUCT_ITEM_UI.md` for **delete rules**, **item update scope**, **reserved/sold behavior**, and **SKU exposure** (verify those files if you keep them in parallel).

---

## Stack map

| Layer | Location | Role |
|--------|-----------|------|
| **Backend** | `KivunovaIMSBackendProductsAndCategoryService` (sibling repo) | JPA entities, DTO validation, services, state machine, REST `/api/products`, `/api/product-items` |
| **Proxy** | `KivuIMSProxyService` (sibling repo) | GraphQL schema; forwards operations to inventory REST with JWT |
| **UI** | **This repo** — paths below under `app/` | Catalog + item management (Module Federation under inventory shell) |
| **Shared alerts** | `KivuFrontendCommon` | `ALERT_BANNER_CODE` + `alertBannerCodeMap` for backend `code` strings |
| **Orders** | `KivuIMSOrderManagementMFE` | Picks product items via same proxy GraphQL (subset of fields) |

---

## 1. Domain models (backend)

### 1.1 Product (`products`)

| Aspect | Detail |
|--------|--------|
| **Scope** | **Company** (`companyId` from JWT) + **store** (`storeId` on the product row). **Categories** stay **company-wide**; product catalog rows are **per store** (same category id can be used across stores). |
| **Identity** | `id` generated (e.g. `PROD…`). |
| **Catalog** | `name`, `brandName`, `description`, `supplierId`, `category`, derived `categoryPath`, `imageUrl`. |
| **Selling** | `sellingMode`, `baseUnit`, `isPartialSellingAllowed`. **No** product-level stock thresholds or catalog dimensions — those live on **product items** only. |
| **Lifecycle** | `status` (`ProductStatus`: e.g. `ACTIVE`, `DELETED`). Delete = **soft** → `DELETED`. |

### 1.2 ProductItem (`product_items`)

| Aspect | Detail |
|--------|--------|
| **Scope** | **Parent `Product` + `storeId`** (per-store inventory). Create always resolves a non-blank `storeId` for new rows. |
| **Identity** | `id` generated (e.g. `PITEM…`). |
| **Labeling** | `variationName`, `sku` (column **unique** when non-null; service enforces on create/update when SKU is sent), `lotNumber`. |
| **Money** | `price` (list), `purchasePrice`, `minSalesPrice`. |
| **Quantities** | `totalQuantity`, `remainingQuantity`, `reservedQuantity` — changed via **`transition`**, not the metadata update API. |
| **Line physicals** | `weight`, `height`, `width`, `thickness`, `color`, `material`, `packagingType`, `packSize`. |
| **Dates** | `expirationDate`, `productionDate` (entity fields; GraphQL item **update** input may omit them — REST DTO can still carry them if the endpoint accepts them). |
| **Lifecycle** | `state` (`ProductItemState`), `version` (optimistic locking). |
| **JSON** | `productId`, `companyId`, `sellingMode` exposed via getters from parent product where applicable. |

---

## 2. Enums (behavior)

| Enum | Values / usage |
|------|----------------|
| **`SellingMode`** | `SINGLE_ITEM`, `UNIT_BASED`, `MEASURED` — quantity & unit rules on **item create** and sale validation. |
| **`BaseUnit`** | With **MEASURED**, must **not** be `UNIT`; with **SINGLE_ITEM** / **UNIT_BASED**, item rules expect **`UNIT`**. |
| **`ProductStatus`** | Product soft-delete uses **`DELETED`**; listings often filter **ACTIVE**. |
| **`ProductItemState`** | e.g. `CREATED`, `IN_STOCK`, `RESERVED`, `SOLD`, `DAMAGED`, `DELETED`, … |
| **`ProductItemEvent`** | `STOCK`, `RESERVE`, `CANCEL_RESERVATION`, `COMPLETE_SALE`, damage-style events → **state machine**. |

---

## 3. Backend — validation layers

1. **REST DTOs** (`ProductCreateRequest`, `ProductUpdateRequest`, `ProductItemCreateRequest`, `ProductItemUpdateRequest`, …): Jakarta **`@Valid`** — `@NotBlank`, `@Size`, `@Pattern`, `@DecimalMin`, etc.
2. **Services** (`ProductService`, `ProductItemService`): company/store **ownership**, category path, selling mode + base unit, **SKU uniqueness**, **store resolution** for item create, **measured** line dimensions (optional, non-negative when present), **product delete vs items**, **item patch/delete vs state**, **reservations** on item delete.
3. **State machine**: `transition()` applies events with quantity checks and **`INVALID_TRANSITION`** on illegal moves.

---

## 4. Backend — business rules by operation

### 4.1 Product

| Operation | Rules |
|-----------|--------|
| **Create / update** | `companyId` from JWT; category on create; `CategoryPathService`; **non-blank description** required for all selling modes; MEASURED + base unit ≠ UNIT. |
| **Delete** | Soft **`DELETED`** only if **no** items remain outside terminal states: count where `state NOT IN (DELETED, SOLD)` must be **0**. Else **`PRODUCT_HAS_ACTIVE_PRODUCT_ITEMS`**. |

### 4.2 ProductItem — create

| Rule | Detail |
|------|--------|
| **Store** | Company admin **must** send `storeId` (`STORE_ID_REQUIRED`). Store user: JWT store; body `storeId` must match or be omitted. |
| **Access** | Product in same company; `validateProductItemAccess` pattern for store-scoped users. |
| **Selling** | `validateSellingModeRules` — quantity + unit vs parent product. |
| **MEASURED line unit** | Effective unit from request or product `baseUnit`; **weight / height / width** are **optional**; if present must be **≥ 0** (`BaseUnitPhysicalRules.validate`). |
| **SKU** | If non-blank, globally unique (`SKU_ALREADY_EXISTS`). |

### 4.3 ProductItem — update (`updateProductItem`)

| Rule | Detail |
|------|--------|
| **Access** | `validateProductItemAccess` — **DELETED** → not found. |
| **Mutability** | **`assertProductItemMutableForUserEdits`**: **`RESERVED`** or **`SOLD`** → **`PRODUCT_ITEM_NOT_MODIFIABLE`**. |
| **Patch** | Per field: `req.getX() != null` applies change; blank strings → **null** for text. **Updatable:** `variationName`, `price`, `purchasePrice`, `minSalesPrice`, `lotNumber`, `weight`, `height`, `width`, `thickness`, `color`, `material`, `packagingType`, `packSize`. **Not** quantities/state (use **`transition`**). |

### 4.4 ProductItem — delete (`deleteProductItem`)

| Rule | Detail |
|------|--------|
| **Mutability** | Same as update: **not** `RESERVED` / **`SOLD`**. |
| **Reservations** | Any **`OrderReservation`** for item → **`INVALID_REQUEST`**. |
| **Effect** | State → **`DELETED`** (soft). |

### 4.5 ProductItem — `transition`

Lock row; validate event and quantities; respect **`isPartialSellingAllowed`** and selling mode (e.g. single item → qty 1); update quantities; sync state via state machine — **`INVALID_TRANSITION`** / **`INSUFFICIENT_STOCK`** / **`INVALID_QUANTITY`** as applicable.

### 4.6 Representative API error codes

| Code | Meaning |
|------|---------|
| `PRODUCT_HAS_ACTIVE_PRODUCT_ITEMS` | Product delete blocked — items exist not in `DELETED`/`SOLD`. |
| `PRODUCT_ITEM_NOT_MODIFIABLE` | Update/delete item in `RESERVED` or `SOLD`. |
| `STORE_ID_REQUIRED` | Company admin item create without `storeId`. |
| `SKU_ALREADY_EXISTS` | Duplicate SKU (when SKU is used). |
| `PRODUCT_NOT_FOUND` / `PRODUCT_ITEM_NOT_FOUND` | Missing or inaccessible / deleted hidden. |

---

## 5. Proxy (GraphQL)

- **Schema:** `KivuIMSProxyService/src/main/resources/graphql/*.graphqls`.
- **ProductItem type** and **create/update inputs** are a **whitelist** of what clients may send; the proxy forwards JSON to REST. **`ProductItem.storeId`** is **`String!`** (required on the GraphQL type); the inventory service must return a non-null store for each item or the query will error at resolution time.
- **`UpdateProductItemInput`** (current intent): `id`, `variationName`, `lotNumber`, prices, and physical spec fields — aligned with service patch behavior.
- **SKU:** Removed from **GraphQL** product-item inputs and type for the inventory UI path; **backend** still supports SKU on **direct REST** and DB uniqueness if populated by other clients.
- **Errors:** Response body `code` (e.g. enum name) is surfaced to the UI when present (`InventoryErrorMapper`).
- **Low-stock alerts:** Backend compares in-stock item `remainingQuantity` to a **fixed threshold** (`10`) until per-item minimums exist on `product_items`.

---

## 6. UI (this MFE — `app/`)

### 6.1 API layer

| Area | Files |
|------|--------|
| **GraphQL** | `app/Graphql/querries/productQuery.ts`, `productItemQuery.ts`; `app/Graphql/types/*.ts` |
| **Hooks** | `app/hooks/api/useProduct.ts`, `useProductItem.ts` — `fetchGraphQL`, Redux updates, alerts; item **create** uses form `storeId` for **`COMPANY_ADMIN`**, otherwise JWT / inventory context resolution |
| **Mock** | `app/Graphql/utils/mockProductItemApi.ts` (local dev) |

### 6.2 Product screens & forms

| Concern | Location |
|---------|-----------|
| **List / filters** | `ProductList.tsx`, `ProductListToolbar.tsx`, filters under `components/Products/filters/` |
| **Detail / tabs** | `ProductView.tsx`, `constants/productTabsConfig.tsx` |
| **Add product** | `AddProductModal.tsx` — schema via `utils/buildProductFormSchema.ts`; **`COMPANY_ADMIN`:** required **Store** from `listStores` in the modal (not from list-filter Redux). |
| **Edit product** | `EditProductModal.tsx` |
| **Delete product** | `DeleteProductModal.tsx` — calls **`useDeleteProduct`**; navigates to product list on success; copy explains **all items must be sold or removed** before delete (matches **`PRODUCT_HAS_ACTIVE_PRODUCT_ITEMS`**) |
**UI validation highlights (product):** category, brand, selling mode, base unit (MEASURED ≠ UNIT), partial selling locked for single/unit-based, **description required (all selling modes)**. **No** separate inventory threshold or catalog dimension sections on add/edit product. **`COMPANY_ADMIN` create:** **`storeId`** chosen in **Add Product** modal (`listStores`). **Store-scoped roles:** backend uses JWT store; no store field on the form. **`products.companyAdminProductListStoreIdByCompany`** is **only** for **product list** filtering, not for create.

### 6.3 Product item screens & forms

| Concern | Location |
|---------|-----------|
| **List under product** | `ProductItemList.tsx` — pagination, search, status filter; `ProductItemRow.tsx` |
| **Add item** | `AddProductItemModal.tsx` — Yup `getProductItemSchema(sellingMode, t)`; **`useCreateProductItem`**; **no SKU field** (aligned with GraphQL omit). **`COMPANY_ADMIN`:** **`productCatalogStoreId`** prop = parent **`product.storeId`** (catalog is store-scoped); **no store dropdown**. **Base unit** for MEASURED is read-only from parent product. **Other roles:** no store field; JWT store via hook. |
| **Item detail** | `ProductItemDetail.tsx` — **`useGetProductItemDetail`**; **Edit** → `EditProductItemModal`; **Delete** confirm → **`useDeleteProductItem`**; **Edit/Delete disabled** when state is **RESERVED** or **SOLD** (`utils/productItemLifecycle.ts`) |
| **Edit item (modal)** | `EditProductItemModal.tsx` — variation name, lot, three prices, physical specs (weight, height, width, thickness, color, material, packaging type, pack size); **`useUpdateProductItem`** |
| **Store for company admin (item list)** | **`listProductItemsByProduct`** receives **`storeId: product.storeId`** when **`COMPANY_ADMIN`** (same store as the catalog product). No toolbar store picker on the item list. **`useCreateProductItem`** uses modal-injected **`storeId`** for admin; missing catalog store → **`STORE_ID_REQUIRED`**. |
| **Bulk clone items** | `ProductItemList.tsx` — clone payload uses **`storeId: baseItem.storeId || product.storeId`** so admin bulk-create stays on the product’s store. |

**UI validation highlights (item create):** variation name required; three prices required ≥ 0; quantity/unit rules per selling mode; **weight / height / width optional** for all modes. **`COMPANY_ADMIN`:** catalog **`product.storeId`** must be present (banner if missing on submit).

### 6.4 UI ↔ backend alignment

| Topic | Alignment |
|-------|-----------|
| **Product delete** | UI explains item clearance; backend enforces count of non-terminal items. |
| **Item edit/delete** | UI disables for RESERVED/SOLD; backend throws **`PRODUCT_ITEM_NOT_MODIFIABLE`** if called anyway. |
| **Item update payload** | GraphQL + `toUpdateProductItemInput` send only fields the proxy schema allows; matches service patch list. |
| **Alerts** | `KivuFrontendCommon` maps codes such as `PRODUCT_HAS_ACTIVE_PRODUCT_ITEMS`, `PRODUCT_ITEM_NOT_MODIFIABLE`, `STORE_ID_REQUIRED`, `SKU_ALREADY_EXISTS`, etc. |
| **Admin `storeId` on item create** | UI sends `CreateProductItemInput.storeId` from **`product.storeId`** (prop) for **`COMPANY_ADMIN`**; backend rule in §4.2 unchanged. |

---

## 7. Known discrepancies / notes

1. **SKU:** Omitted from **GraphQL** and **add-item UI** for now; **DB and REST** can still carry SKU if other clients set it.
2. **Clearing numeric dimensions via GraphQL:** Empty optional dimensions in the edit UI typically **omit** updates, so previous values may remain unless the API gains explicit null-clear semantics for doubles.

---

## 8. Related documentation

- Monorepo **`docs/PRODUCT_AND_PRODUCT_ITEM_BACKEND.md`** — detailed DTO field tables (partially outdated on delete/update Q&A).
- Monorepo **`docs/PRODUCT_AND_PRODUCT_ITEM_UI.md`** — older UI-only reference (SKU on add form listed there is **stale** if SKU was removed).

---

*Generated to reflect product/item flows across backend, proxy, and this MFE. Reconcile older monorepo docs or remove duplicate sections to avoid drift.*
