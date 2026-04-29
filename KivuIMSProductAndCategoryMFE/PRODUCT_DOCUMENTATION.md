# Product Module - Complete Documentation

This document consolidates all product-related documentation, including the implementation plan, PRD alignment verification, and progress tracking.

## Table of Contents
1. [Implementation Plan](#product-item-level-inventory-scanning---implementation-plan)
2. [PRD Alignment Verification](#prd-alignment-verification)
3. [Progress Tracking](#product-module---progress-tracking)

---

# Product Item Level Inventory Scanning - Implementation Plan

## Overview
This plan outlines the implementation of item-level inventory scanning features for products, including product items management, QR code generation, and seamless item creation workflows.

---

## Task Breakdown

### **Task 1: Update Product Interface & Create Product Item Interface**
**Goal**: Extend the Product interface and create a new ProductItem interface based on the PRD requirements.

**Deliverables**:
- Update `app/components/Products/types/products.ts`:
  - Add any missing fields to `Product` interface if needed
  - Create new `ProductItem` interface with fields:
    - `id: string` (unique item identifier)
    - `productId: string` (reference to parent product)
    - `itemNumber?: string` (optional item number/serial)
    - `status: ProductItemStatus` (enum: ACTIVE, SOLD, DAMAGED, RETURNED, etc.)
    - `location?: string` (warehouse/store location)
    - `purchasePrice?: number` (item-specific purchase price if different)
    - `salesPrice?: number` (item-specific sales price if different)
    - `createdAt: string`
    - `updatedAt?: string`
    - `createdBy: string`
    - `updatedBy?: string`
    - `storeId: string`
    - `companyId: string`
  - Create `ProductItemFormData` interface for forms
  - Create response/request interfaces for API calls (moved to GraphQL types)
- Create `app/components/Products/enums/productItems.ts`:
  - Define `ProductItemStatus` enum
- Create sample data in `app/components/Products/constants/productItems.ts`:
  - `SampleProductItems` array for development/testing
  - Link items to products via `productId` (use IDs from `SampleProducts`)

**Files to Create/Modify**:
- `app/components/Products/types/products.ts` (modify)
- `app/components/Products/enums/productItems.ts` (create)
- `app/components/Products/constants/productItems.ts` (create)

---

### **Task 2: Create Product Detail View Component with Tabs**
**Goal**: Refactor ProductDetailPage to use tabs (Details and Product Items).

**Deliverables**:
- Create `app/components/Products/ProductView.tsx`:
  - Main container component with tab navigation
  - Uses Material-UI Tabs component (similar to Profile/Company components)
  - Two tabs: "Details" and "Product Items"
  - Tab 1: Renders existing product details (current ProductDetailPage content)
  - Tab 2: Renders ProductItemList component (placeholder for now)
- Update `app/components/Products/ProductDetailPage.tsx`:
  - Extract the detail view into a separate component `ProductDetailsTab.tsx`
  - Keep the header (title, Edit, Delete buttons) in ProductView
- Create `app/components/Products/ProductDetailsTab.tsx`:
  - Contains the current product detail fields display
  - Reusable component for the Details tab content

**Files to Create/Modify**:
- `app/components/Products/ProductView.tsx` (create)
- `app/components/Products/ProductDetailsTab.tsx` (create)
- `app/components/Products/ProductDetailPage.tsx` (modify - refactor to use ProductView)

---

### **Task 3: Create Product Item List Component**
**Goal**: Display a list of product items with QR codes in a table/grid format.

**Deliverables**:
- Create `app/components/Products/ProductItemList.tsx`:
  - Table/grid view showing product items
  - Columns: Item ID, Item Number, Status, Location, QR Code (visual), Actions
  - Search/filter functionality
  - Pagination support
  - Empty state component (`NoProductItemsFound.tsx`)
- Create `app/components/Products/ProductItemRow.tsx`:
  - Individual row component for table view
  - Displays item information
  - Includes QR code display
- Create `app/components/Products/NoProductItemsFound.tsx`:
  - Empty state when no items exist
- Install QR code library:
  - Add `qrcode.react` or `react-qr-code` to package.json
  - Install via npm

**Files to Create/Modify**:
- `app/components/Products/ProductItemList.tsx` (create)
- `app/components/Products/ProductItemRow.tsx` (create)
- `app/components/Products/NoProductItemsFound.tsx` (create)
- `package.json` (modify - add QR code dependency)

---

### **Task 4: Create Product Item Detail Component with QR Code**
**Goal**: Display individual product item details with prominent QR code display.

**Deliverables**:
- Create `app/components/Products/ProductItemDetail.tsx`:
  - Detail view for a single product item
  - Prominent QR code display (generated from item.id)
  - Item information display (similar to ProductDetailPage structure)
  - Print/download QR code functionality (optional for future)
- Design considerations:
  - QR code should be clearly visible
  - Include item ID, product name, and other key info
  - Responsive design for mobile/desktop

**Files to Create/Modify**:
- `app/components/Products/ProductItemDetail.tsx` (create)

---

### **Task 5: Add "Add Items" Button to Product Item List**
**Goal**: Add a button in the Product Items tab to trigger item creation.

**Deliverables**:
- Update `app/components/Products/ProductItemList.tsx`:
  - Add "Add Items" button in the header (similar to ProductList)
  - Button opens AddProductItemModal
  - Position: Top right of the list, consistent with existing UI patterns

**Files to Create/Modify**:
- `app/components/Products/ProductItemList.tsx` (modify)

---

### **Task 6: Implement Add Product Item Modal & Flow**
**Goal**: Create a seamless flow for adding items (new or existing) with bulk creation support.

**Deliverables**:
- Create `app/components/Products/AddProductItemModal.tsx`:
  - Modal with two options:
    1. **Create New Item**: Form to create a brand new item
       - Fields: Item Number (optional), Location, Purchase Price, Sales Price, etc.
       - Quantity input (how many items to create)
    2. **Add to Existing Item**: Select existing item and add quantity
       - Dropdown/search to select existing item
       - Quantity input
  - When quantity > 1:
    - Show confirmation: "You are about to create X items. Each item will have a unique ID and QR code."
    - Progress indicator during bulk creation
  - After submission:
    - Create N items in database (using sample data for now)
    - Generate N QR codes (one per item)
    - Show success message with count
    - Refresh item list
- Create `app/components/Products/types/productItemForms.ts`:
  - `CreateProductItemFormData` interface
  - `AddToExistingItemFormData` interface
- Create `app/components/Products/constants/productItemForms.ts`:
  - Default form values
  - Validation schemas (Yup)
- Update Redux store:
  - Add `productItems` slice in `app/store/slices/productItemSlice.ts`
  - Actions: `setProductItemList`, `addProductItems`, `setProductItemDetail`, etc.
- Create GraphQL queries:
  - `app/Graphql/querries/productItemQuery.ts`:
    - `getProductItemListQuery` - Query to fetch list of product items
    - `getProductItemDetailQuery` - Query to fetch single product item
    - `createProductItemQuery` - Mutation to create single product item
    - `createProductItemsQuery` - Mutation to create multiple product items (bulk)
    - `updateProductItemQuery` - Mutation to update product item
    - `deleteProductItemQuery` - Mutation to delete product item
- Create GraphQL types:
  - `app/Graphql/types/productItem.ts`:
    - `GetProductItemListResponse`
    - `GetProductItemDetailRequest` & `GetProductItemDetailResponse`
    - `CreateProductItemRequest` & `CreateProductItemResponse`
    - `CreateProductItemsRequest` & `CreateProductItemsResponse` (bulk)
    - `UpdateProductItemRequest` & `UpdateProductItemResponse`
    - `DeleteProductItemRequest` & `DeleteProductItemResponse`
- Create mock API utility:
  - `app/Graphql/utils/mockProductItemApi.ts`:
    - `mockFetchProductItemGraphQL` function that simulates API responses
    - Returns sample data matching GraphQL response structure
    - Includes delay simulation for realistic behavior
    - Handles all product item operations (list, detail, create, update, delete)
- Create API hooks with mocked responses:
  - `app/hooks/api/useProductItem.ts`:
    - `useGetProductItemList` - Fetches list of product items (mocked)
    - `useGetProductItemDetail` - Fetches single product item (mocked)
    - `useCreateProductItem` - Creates single product item (mocked)
    - `useCreateProductItems` - Creates multiple product items in bulk (mocked)
    - `useUpdateProductItem` - Updates product item (mocked)
    - `useDeleteProductItem` - Deletes product item (mocked)
    - All hooks use `mockFetchProductItemGraphQL` instead of `fetchGraphQL`
    - Hooks follow same pattern as `useProduct.ts`
    - Easy to swap to real API by changing one import when backend is ready

**Files to Create/Modify**:
- `app/components/Products/AddProductItemModal.tsx` (create)
- `app/components/Products/types/productItemForms.ts` (create)
- `app/components/Products/constants/productItemForms.ts` (create)
- `app/store/slices/productItemSlice.ts` (create)
- `app/Graphql/querries/productItemQuery.ts` (create)
- `app/Graphql/types/productItem.ts` (create)
- `app/Graphql/utils/mockProductItemApi.ts` (create)
- `app/hooks/api/useProductItem.ts` (create)
- `app/store/store.ts` (modify - add productItem reducer)

---

## Implementation Order

1. **Task 1**: Update Product Interface & Create Product Item Interface
2. **Task 2**: Create Product Detail View Component with Tabs
3. **Task 3**: Create Product Item List Component
4. **Task 4**: Create Product Item Detail Component with QR Code
5. **Task 5**: Add "Add Items" Button to Product Item List
6. **Task 6**: Implement Add Product Item Modal & Flow

---

## Technical Notes

### QR Code Library
- Recommended: `qrcode.react` or `react-qr-code`
- Generate QR code from `item.id` (unique identifier)
- Display size: Responsive, minimum 150x150px for scanning

### Sample Data Strategy
- Use similar pattern to `SampleProducts`
- Store in `app/components/Products/constants/productItems.ts`
- Link items to products via `productId`

### State Management
- Use Redux Toolkit for product items state
- Follow existing patterns from `productSlice.ts`
- Sample data in initial state until backend is ready

### UI/UX Patterns
- Follow existing component patterns (ProductList, ProductDetailPage)
- Use Material-UI components consistently
- Responsive design (mobile/desktop)
- Loading states, error handling, empty states

### GraphQL Queries & Mocking Strategy
- **GraphQL Query Strings**: Created in `app/Graphql/querries/productItemQuery.ts`
  - Follow same pattern as `productQuery.ts`
  - Include all necessary fields in query strings
  - Ready for backend integration
  
- **Mock API Function**: Created in `app/Graphql/utils/mockProductItemApi.ts`
  - Simulates GraphQL API responses using sample data
  - Returns data in same format as real API would
  - Includes `code` field using `API_RESPONSE_CODE.OK` from `app/Enums/api.ts`
  - Includes artificial delay (100-300ms) for realistic UX
  - Handles all CRUD operations
  - Matches response structure: `{ getProductItems: { code: "OK", productItemList: [...] } }`
  
- **Hooks Implementation**: Created in `app/hooks/api/useProductItem.ts`
  - Uses `mockFetchProductItemGraphQL` instead of `fetchGraphQL`
  - Follows exact same pattern as `useProduct.ts`
  - When backend is ready, simply change:
    ```typescript
    // From:
    import { mockFetchProductItemGraphQL } from "../../Graphql/utils/mockProductItemApi";
    mutationFn: (input) => mockFetchProductItemGraphQL(query, { input }, setAlert)
    
    // To:
    import { fetchGraphQL } from "../../Graphql/utils";
    mutationFn: (input) => fetchGraphQL(query, { input }, setAlert)
    ```

### Future Backend Integration
- GraphQL queries are ready and match expected backend schema
- Mock API function returns data in same format as real API
- Easy to swap mock function with real `fetchGraphQL` in hooks
- Maintain consistent interface contracts
- No component changes needed when switching to real API

---

## Testing Considerations

- Unit tests for new components
- Integration tests for item creation flow
- QR code generation verification
- Bulk creation performance (if creating 100+ items)

---

## Dependencies to Add

```json
{
  "qrcode.react": "^3.1.0" // or "react-qr-code": "^2.0.0"
}
```

---

## Success Criteria

- ✅ Product detail page shows two tabs (Details, Product Items)
- ✅ Product items list displays with QR codes
- ✅ "Add Items" button opens modal with two options
- ✅ Can create new items (single or bulk)
- ✅ Can add quantity to existing items
- ✅ Each created item has unique ID and QR code
- ✅ UI is responsive and follows existing design patterns
- ✅ Sample data works seamlessly until backend is ready


---

# PRD Alignment Verification

## ✅ Product Interface - ALIGNED

### PRD Requirements:
```typescript
interface Product { 
 productId: string; 
 name: string; 
 sku: string; 
 sellingMode: SellingMode; 
 unit: Unit; 
 displayUnit?: string; // UI-only (KG, L, M, SQM)  
 isActive: boolean; 
 createdAt: string; 
 updatedAt: string; 
}
```

### Implementation Status:
✅ **All PRD fields implemented correctly:**
- `productId: string` ✅
- `name: string` ✅
- `sku: string` ✅
- `sellingMode: SellingMode` ✅
- `unit: Unit` ✅
- `displayUnit?: string` ✅
- `isActive: boolean` ✅
- `createdAt: string` ✅
- `updatedAt: string` ✅

**Note:** Additional optional fields added for backward compatibility (productCategory, supplierId, etc.) - these don't conflict with PRD.

---

## ✅ ProductItem Interface - ALIGNED

### PRD Requirements:
```typescript
interface ProductItem { 
 itemId: string; 
 productId: string; 
 totalQuantity: number;        // stored in Product.unit  
 remainingQuantity: number;    // stored in Product.unit  
 state: ProductItemStatus; 
 createdAt: string; 
 updatedAt: string; 
 lastUpdatedBy: string; 
}
```

### Implementation Status:
✅ **All PRD fields implemented correctly:**
- `itemId: string` ✅ (changed from `id`)
- `productId: string` ✅
- `totalQuantity: number` ✅
- `remainingQuantity: number` ✅
- `state: ProductItemStatus` ✅ (changed from `status`)
- `createdAt: string` ✅
- `updatedAt: string` ✅
- `lastUpdatedBy: string` ✅ (changed from `updatedBy`)

**Note:** Additional optional fields added for business needs (itemNumber, location, physical attributes, etc.) - these don't conflict with PRD.

---

## ✅ ProductItemStatus Enum - ALIGNED

### PRD Requirements:
```
CREATED
IN_STOCK
RESERVED
SOLD
DAMAGED
EXPIRED
LOST
CONSUMED
```

### Implementation Status:
✅ **All statuses match PRD exactly:**
- `CREATED` ✅
- `IN_STOCK` ✅
- `RESERVED` ✅
- `SOLD` ✅
- `DAMAGED` ✅
- `EXPIRED` ✅
- `LOST` ✅
- `CONSUMED` ✅

**Removed:** ACTIVE, RETURNED, IN_TRANSIT, DELETED (not in PRD)

---

## ✅ SellingMode Enum - ALIGNED

### PRD Requirements:
```
SINGLE_ITEM
UNIT_BASED
MEASURED
```

### Implementation Status:
✅ **All modes match PRD exactly:**
- `SINGLE_ITEM` ✅
- `UNIT_BASED` ✅
- `MEASURED` ✅

---

## ✅ Unit Enum - ALIGNED

### PRD Requirements:
```
UNIT   // countable items
G      // grams (weight)
ML     // milliliters (volume)
CM     // centimeters (length)
SQCM   // square centimeters (area)
```

### Implementation Status:
✅ **All units match PRD:**
- `UNIT` ✅
- `G` ✅
- `ML` ✅
- `CM` ✅
- `SQCM` ✅

**Additional:** UnitSystem (METRIC, IMPERIAL) and MeasureType (COUNT, WEIGHT, VOLUME, LENGTH, AREA) added for completeness.

---

## Summary

### ✅ Core PRD Requirements: 100% Aligned

All required fields from the PRD are correctly implemented:
- Product interface: All 9 required fields ✅
- ProductItem interface: All 8 required fields ✅
- ProductItemStatus: All 8 statuses ✅
- SellingMode: All 3 modes ✅
- Unit: All 5 base units ✅

### 📝 Additional Fields

Optional fields added for business needs (all marked as optional):
- Product: productCategory, supplierId, brandName, etc.
- ProductItem: itemNumber, location, physical attributes, barcode, lotNumber, etc.

These additional fields:
- ✅ Don't conflict with PRD requirements
- ✅ Are all optional
- ✅ Support backward compatibility
- ✅ Enable extended business functionality

### 🎯 Conclusion

**The implementation is fully aligned with the PRD requirements.** All core fields match exactly, and additional optional fields provide flexibility without violating PRD constraints.


---

# Product Module - Progress Tracking

## ✅ Completed Features
### Phase 2: Inventory Management
- [x] **Products Module**
  - [x] Product List with search, filter, pagination
  - [x] Product Detail Page with tabs (Details, Product Items)
  - [x] Create/Edit/Delete Product modals
  - [x] Product Items management
  - [x] QR Code generation for product items
  - [x] Product Item Detail page
  - [x] Bulk item creation
- [x] **Categories Module**
  - [x] Category List
  - [x] Create/Edit/Delete Category modals
  - [x] Category management utilities


## 📋 Remaining Tasks

### High Priority (P0)

#### 4. Suppliers Module
- [ ] **Suppliers List** - Display all suppliers with search, filter, pagination
- [ ] **Supplier Detail Page** - View supplier information
- [ ] **Create/Edit Supplier Modals** - Add and update suppliers
- [ ] **Delete Supplier** - Remove supplier functionality
- [ ] **Navigation Integration** - Uncomment Suppliers in sidebar menu
- [ ] **Type Definitions** - Supplier interface and form data
- [ ] **Redux Slice** - supplierSlice
- [ ] **GraphQL Queries** - Supplier queries and mutations
- [ ] **Custom Hooks** - useSupplier hooks
- **Status**: Commented out in navigation (SidebarConfig.tsx line 60-64)

