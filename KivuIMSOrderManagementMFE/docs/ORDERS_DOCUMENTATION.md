# Orders Module - Complete Documentation

This document consolidates all orders-related documentation, including the implementation plan, end-to-end flow requirements, and progress tracking.

## Table of Contents
1. [Implementation Plan](#orders-module---final-implementation-plan-p0)
2. [POS Order Flow (Barcode Gun)](#pos-order-flow-barcode-gun) — *Primary flow for checkout*
3. [End-to-End Flow Requirements](#end-to-end-flow-requirements)
4. [Progress Tracking](#orders-module---progress-tracking)

---

# Orders Module - Final Implementation Plan (P0)

## Executive Summary

This document provides the complete implementation plan for the P0 Orders module, covering Sales Orders, Purchase Orders, Invoices, Payments, and Receipts with full item-level inventory integration, multi-device support, and QR code scanning capabilities.

**P0 Scope:**
- Sales Orders
- Purchase Orders
- Invoices
- Payments
- Receipts
- **POS order flow** — Barcode gun, direct add on scan (primary checkout flow)
- Reservation before sale system
- Item-level inventory integration (SINGLE_ITEM, UNIT_BASED, MEASURED)

## 1. Architecture Overview

### 1.1 Document Flow
```
Purchase Order ↔ Sales Order → Invoice → Payment → Receipt
```

### 1.2 Core Principles
- **Server-side orders** - Orders are server-side entities, not device-bound
- **POS-first flow** - Clerk creates order, then uses barcode gun to add items directly on scan (no phone session, no explicit "Enable Scanning" step)
- **Reservation before sale** - Items move to RESERVED status when scanned, SOLD only after payment
- **Item-level inventory integration** - Orders work with ProductItems (not just Products)
- **Backend decision engine** - Scan response (ITEM_ADDED, QUANTITY_REQUIRED, MEASUREMENT_REQUIRED) driven by Product sellingMode
- **Document-based storage** for auditability
- **Traceability** via `sourceDocumentId` chain
- **Multi-tenant aware** via `companyId` field
- **Modular React components** with TypeScript

## 2. Data Models & Types

### 2.0 Design Principles for OrderLineItem

**Key Design Decision:**
- Items are **scanned dynamically** into orders, not pre-selected
- Order created (DRAFT) → Clerk navigates to Order Detail → Items scanned via barcode gun one by one
- Each scan (or confirm for UNIT_BASED/MEASURED) creates an `OrderItemEntry` that is RESERVED
- Order stays in DRAFT with RESERVED items until placed/completed
- When order placed → All RESERVED entries become SOLD

**OrderLineItem Structure:**
- Represents a product line in an order
- Contains `itemEntries[]` array - each entry is a scanned item
- `quantity` = sum of all `itemEntries[].quantity`
- For single-item products: Each scan = 1 entry with quantity=1
- For measurable products: Each scan = 1 entry with user-specified quantity (partial quantities allowed)

**OrderItemEntry:**
- Represents a single scanned item entry
- Tracks the specific ProductItem and quantity scanned
- Status: RESERVED (when scanned) → SOLD (when order placed) or VOIDED (if removed)

### 2.1 Common Base Types

```typescript
// app/components/Orders/types/common.ts

export interface DocumentLink {
  documentId: string;
  documentType: OrderDocumentType;
  relationship: 'source' | 'target' | 'related';
}

export enum OrderDocumentType {
  PURCHASE_ORDER = 'PURCHASE_ORDER',
  SALES_ORDER = 'SALES_ORDER',
  INVOICE = 'INVOICE',
  PAYMENT = 'PAYMENT',
  RECEIPT = 'RECEIPT'
}

export enum OrderStatus {
  DRAFT = 'DRAFT', // Order created, QR code generated, accepting item scans. Items are RESERVED
  OPEN = 'OPEN', // Order is active and accepting items (same as DRAFT, but explicitly opened)
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED', // Order confirmed/placed, items move from RESERVED to SOLD
  IN_PROGRESS = 'IN_PROGRESS',
  FULFILLED = 'FULFILLED',
  CANCELLED = 'CANCELLED', // Order cancelled, all RESERVED items return to IN_STOCK
  COMPLETED = 'COMPLETED' // Order completed, all items marked as SOLD
}

/**
 * OrderLineItem represents a product line in an order.
 * Items are scanned dynamically into the order (not pre-selected).
 * Each scan creates an OrderItemEntry.
 */
export interface OrderLineItem {
  id: string;
  productId: string;
  productName: string;
  // Item entries: Each entry represents a scanned item and its quantity
  // Items are scanned dynamically into the order, not pre-selected
  // When an item is scanned, it's immediately added here as RESERVED
  itemEntries: OrderItemEntry[];
  quantity: number; // Total quantity (sum of all itemEntries.quantity)
  unitPrice: number; // Price per unit at time of order (snapshot for historical accuracy, invoicing)
  totalPrice: number; // Calculated: quantity * unitPrice
  unit?: string; // Unit of measurement (e.g., "kg", "pieces") - optional, stored for display/historical accuracy
}

/**
 * OrderItemEntry represents a single scanned item in an order.
 * 
 * Flow:
 * 1. Item barcode scanned (or quantity/measurement confirmed) → OrderItemEntry created with status=RESERVED
 * 2. Item status: IN_STOCK → RESERVED (immediately for SINGLE_ITEM; after confirm for UNIT_BASED/MEASURED)
 * 3. Order stays in DRAFT with RESERVED entries
 * 4. When order placed → status changes to SOLD, item status: RESERVED → SOLD
 * 5. If item voided → status changes to VOIDED, item status: RESERVED → IN_STOCK
 * 
 * For measurable items:
 * - One ProductItem can have multiple entries (partial quantities)
 * - Each entry has its own quantity (e.g., 2.5kg from a 10kg bag)
 * - Remaining quantity on ProductItem is updated after each scan
 */
export interface OrderItemEntry {
  id: string; // Unique entry ID
  productItemId: string; // The specific ProductItem that was scanned
  quantity: number; // Quantity for this specific entry
    // - For single-item products: always 1
    // - For measurable products: user-specified quantity when scanned (e.g., 2.5 kg from a 10kg bag)
  status: 'RESERVED' | 'SOLD' | 'VOIDED'; // Status of this entry
  scannedAt: string; // When this item was scanned into the order
  reservedAt: string; // When this item was marked as RESERVED (same as scannedAt)
  soldAt?: string; // When this item was marked as SOLD (after order completion/confirmation)
  voidedAt?: string; // When this item was voided from the order
  scannedBy?: string; // User who scanned this item
}

export interface Address {
  street: string;
  city: string;
  state?: string;
  zipCode?: string;
  country: string;
}

export interface BaseOrderDocument {
  id: string;
  documentNumber: string; // Auto-generated (e.g., PO-001, SO-001)
  companyId: string;
  storeId?: string;
  status: OrderStatus;
  // POS flow: scanning is active when on Order Detail (no explicit "Enable Scanning" toggle)
  isOpen?: boolean; // Optional: whether order is open for scanning (legacy)
  // Reservation system (P0) - Derived from lineItems.itemEntries
  // Reserved items are tracked at the itemEntry level, not here
  // These are computed fields for quick access:
  totalReservedItems?: number; // Count of RESERVED item entries
  totalSoldItems?: number; // Count of SOLD item entries
  sourceDocumentId?: string; // For traceability
  linkedDocuments?: DocumentLink[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
  notes?: string;
  // Reservation expiration (P0)
  reservationExpiresAt?: string; // When reservations expire (backend-decided)
}
```

### 2.2 Purchase Order Types

```typescript
// app/components/Orders/types/purchaseOrder.ts

import { BaseOrderDocument, OrderLineItem, Address } from './common';

export interface PurchaseOrder extends BaseOrderDocument {
  supplierId: string;
  supplierName: string;
  supplierAddress?: Address;
  expectedDeliveryDate?: string;
  deliveryAddress?: Address;
  terms?: string; // Payment terms
  lineItems: OrderLineItem[];
  subtotal: number;
  tax?: number;
  shippingCost?: number;
  totalAmount: number;
  currency: string;
}

export interface PurchaseOrderFormData {
  supplierId: string;
  expectedDeliveryDate?: string;
  deliveryAddress?: Address;
  terms?: string;
  lineItems: Omit<OrderLineItem, 'id' | 'totalPrice'>[];
  tax?: number;
  shippingCost?: number;
  currency: string;
  notes?: string;
}
```

### 2.3 Sales Order Types

```typescript
// app/components/Orders/types/salesOrder.ts

import { BaseOrderDocument, OrderLineItem, Address } from './common';

export interface SalesOrder extends BaseOrderDocument {
  customerId?: string;
  customerName?: string;
  customerAddress?: Address;
  expectedDeliveryDate?: string;
  deliveryAddress?: Address;
  terms?: string;
  lineItems: OrderLineItem[];
  subtotal: number;
  tax?: number;
  shippingCost?: number;
  totalAmount: number;
  currency: string;
}

export interface SalesOrderFormData {
  customerId?: string;
  expectedDeliveryDate?: string;
  deliveryAddress?: Address;
  terms?: string;
  lineItems: Omit<OrderLineItem, 'id' | 'totalPrice'>[];
  tax?: number;
  shippingCost?: number;
  currency: string;
  notes?: string;
}
```

### 2.4 Invoice Types

```typescript
// app/components/Orders/types/invoice.ts

import { BaseOrderDocument, OrderLineItem, Address } from './common';

export interface Invoice extends BaseOrderDocument {
  invoiceNumber: string; // Auto-generated (e.g., INV-001)
  orderId: string; // Reference to PO or SO
  orderType: 'PURCHASE_ORDER' | 'SALES_ORDER';
  customerId?: string;
  customerName?: string;
  customerAddress?: Address;
  billingAddress?: Address;
  issueDate: string;
  dueDate: string;
  lineItems: OrderLineItem[];
  subtotal: number;
  tax?: number;
  shippingCost?: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  currency: string;
  paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID';
}

export interface InvoiceFormData {
  orderId: string;
  orderType: 'PURCHASE_ORDER' | 'SALES_ORDER';
  issueDate: string;
  dueDate: string;
  tax?: number;
  shippingCost?: number;
  notes?: string;
}
```

### 2.5 Payment Types

```typescript
// app/components/Orders/types/payment.ts

import { BaseOrderDocument } from './common';

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CHECK = 'CHECK',
  MOBILE_MONEY = 'MOBILE_MONEY',
  OTHER = 'OTHER'
}

export interface Payment extends BaseOrderDocument {
  paymentNumber: string; // Auto-generated (e.g., PAY-001)
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  transactionReference?: string;
  notes?: string;
  currency: string;
}

export interface PaymentFormData {
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  transactionReference?: string;
  notes?: string;
}
```

### 2.6 Receipt Types

```typescript
// app/components/Orders/types/receipt.ts

import { BaseOrderDocument, PaymentMethod } from './payment';

export interface Receipt extends BaseOrderDocument {
  receiptNumber: string; // Auto-generated (e.g., RCP-001)
  paymentId: string;
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  issuedDate: string;
  currency: string;
}

export interface ReceiptFormData {
  paymentId: string;
  invoiceId: string;
  issuedDate: string;
}
```

## 3. Component Structure

### 3.1 Directory Structure

```
app/components/Orders/
├── __tests__/
│   ├── PurchaseOrderList.test.tsx
│   ├── SalesOrderList.test.tsx
│   ├── InvoiceList.test.tsx
│   └── ...
├── PurchaseOrder/
│   ├── PurchaseOrderList.tsx
│   ├── PurchaseOrderDetail.tsx
│   ├── AddPurchaseOrderModal.tsx
│   ├── EditPurchaseOrderModal.tsx
│   ├── DeletePurchaseOrderModal.tsx
│   ├── NoPurchaseOrderFound.tsx
│   └── types/
│       └── purchaseOrderTypes.ts
├── SalesOrder/
│   ├── SalesOrderList.tsx
│   ├── SalesOrderDetail.tsx
│   ├── AddSalesOrderModal.tsx
│   ├── DeleteSalesOrderModal.tsx
│   ├── NoSalesOrderFound.tsx
│   └── types/
│       └── salesOrderTypes.ts
├── Invoice/
│   ├── InvoiceList.tsx
│   ├── InvoiceDetail.tsx
│   ├── AddInvoiceModal.tsx
│   ├── EditInvoiceModal.tsx
│   ├── NoInvoiceFound.tsx
│   └── types/
│       └── invoiceTypes.ts
├── Payment/
│   ├── PaymentList.tsx
│   ├── PaymentDetail.tsx
│   ├── AddPaymentModal.tsx
│   ├── NoPaymentFound.tsx
│   └── types/
│       └── paymentTypes.ts
├── Receipt/
│   ├── ReceiptList.tsx
│   ├── ReceiptDetail.tsx
│   ├── GenerateReceiptModal.tsx
│   ├── NoReceiptFound.tsx
│   └── types/
│       └── receiptTypes.ts
├── common/
│   ├── LinkedDocumentsDrawer.tsx
│   ├── OrderLineItemTable.tsx
│   ├── DocumentTraceabilityView.tsx
│   ├── OrderActionToolbar.tsx
│   ├── QRCodeScanner.tsx
│   ├── ItemFulfillmentModal.tsx
│   ├── ScannedItemsList.tsx
│   ├── OrderQRCodeDisplay.tsx
│   ├── OrderQRCodeScanner.tsx
│   ├── VoidItemModal.tsx
│   └── RealTimeOrderSync.tsx
├── enums/
│   ├── orderStatus.ts
│   ├── orderDocumentType.ts
│   └── paymentMethod.ts
├── types/
│   ├── common.ts
│   ├── purchaseOrder.ts
│   ├── salesOrder.ts
│   ├── invoice.ts
│   ├── payment.ts
│   └── receipt.ts
├── constants/
│   ├── purchaseOrderConstants.ts
│   ├── salesOrderConstants.ts
│   └── ...
└── utils/
    ├── orderUtils.ts
    ├── documentNumberGenerator.ts
    ├── traceabilityUtils.ts
    └── reservationUtils.ts
```

## 4. Key Features (P0)

### 4.1 POS Order Flow (Barcode Gun)

**Primary checkout flow** — Single device (desktop/tablet) with barcode gun; no phone session required.

**Flow:**
1. Clerk clicks **New Order** → `POST /api/orders` → Create DRAFT order → Redirect to Order Detail
2. On Order Detail page, barcode scanner hook is active (no explicit "Enable Scanning" step)
3. Clerk scans product item with barcode gun (inputs `productItemId` + Enter)
4. Frontend calls `POST /api/orders/{orderId}/items/scan` with `{ "productItemId": "item_abc123" }`
5. Backend returns one of: **ITEM_ADDED**, **QUANTITY_REQUIRED**, or **MEASUREMENT_REQUIRED**
6. Frontend reacts: append line (ITEM_ADDED), or show modal for quantity/measurement, then call `POST .../items/confirm`
7. Order stays DRAFT until placed; items are RESERVED

**Deprecated/removed:**
- "Enable Scanning" toggle
- QR code scan to open order on phone (no phone session)

### 4.2 Reservation Before Sale System

**Flow:**
1. Order created (DRAFT status) via New Order button
2. Clerk navigates to Order Detail; barcode scanning is always active
3. Items scanned directly into order (not pre-selected):
   - **SINGLE_ITEM**: Scan → Backend adds line, item RESERVED → ITEM_ADDED (no modal)
   - **UNIT_BASED**: Scan → Backend returns QUANTITY_REQUIRED → Modal for quantity → Confirm → ITEM_ADDED
   - **MEASURED**: Scan → Backend returns MEASUREMENT_REQUIRED → Modal for weight/volume/etc → Confirm → ITEM_ADDED
4. As soon as item is added → Item status: `IN_STOCK` → `RESERVED` (for SINGLE_ITEM immediately; for UNIT_BASED/MEASURED after confirm)
5. Order stays in DRAFT with RESERVED items
6. When order is placed/confirmed → All RESERVED items move to SOLD status
7. If order cancelled → All RESERVED items return to IN_STOCK

**Key Points:**
- Items are scanned dynamically via barcode gun
- Backend decision engine drives response type based on Product `sellingMode`
- Each scan/confirm creates an `OrderItemEntry` with status=RESERVED
- **Transactional Safety**: Prevent double-reservation, atomic operations

### 4.3 Barcode Gun Scanning & Item Entry

**Barcode input:**
- Barcode gun types `productItemId` (or mapped ID) and sends Enter
- Frontend `useBarcodeScanner` hook captures rapid input + Enter to detect scan vs. typing
- No camera; no QR code for item scanning — barcode value is the productItemId

**Scan API response handling:**

| Response Type | Backend Condition | Frontend Action |
|---------------|-------------------|-----------------|
| **ITEM_ADDED** | SINGLE_ITEM; or confirm for UNIT_BASED/MEASURED | Append line, play success sound, no modal |
| **QUANTITY_REQUIRED** | UNIT_BASED (e.g. box of 24 units) | Show QuantityConfirmModal; clerk enters qty → POST /confirm |
| **MEASUREMENT_REQUIRED** | MEASURED (kg, L, m, sqm) | Show MeasurementConfirmModal; clerk enters value → POST /confirm |

**Validation:**
- Prevent scanning items not available (not IN_STOCK)
- Prevent double-scanning same item (if already RESERVED)
- For UNIT_BASED/MEASURED: Validate quantity/measurement ≤ remainingQuantity

### 4.4 Document Flow
- **Purchase Order ↔ Sales Order**: Bidirectional conversion
- **Order → Invoice**: Generate invoice from confirmed order
- **Invoice → Payment**: Record payment against invoice
- **Payment → Receipt**: Generate receipt after payment
- **Traceability**: Full document chain via `sourceDocumentId`

### 4.5 Item-Level Inventory Integration
- Orders reference Products, but fulfillment happens at Item level
- Track individual ProductItems (not just product quantities)
- Real-time inventory sync upon order operations
- Validation: Ensure scanned items match order line items

## 5. Implementation Phases

### Phase 1: Foundation (Week 1) - done
1. ✅ Create type definitions for all order documents
2. ✅ Create enums (OrderStatus, PaymentMethod, etc.)
3. ✅ Create Redux slices for all order types
4. ✅ Create GraphQL query/mutation files structure
5. ✅ Create custom hooks structure
6. ✅ Update routes configuration

### Phase 2: Purchase Orders (Week 2) - done
1. ✅ Create PurchaseOrderList component
2. ✅ Create PurchaseOrderDetail component
3. ✅ Create AddPurchaseOrderModal component
4. ✅ Create EditPurchaseOrderModal component
5. ✅ Create DeletePurchaseOrderModal component
6. ✅ Implement GraphQL queries/mutations
7. ✅ Add tests for Purchase Order components

### Phase 3: Sales Orders (Week 2-3) - done
1. ✅ Create SalesOrderList component
2. ✅ Create SalesOrderDetail component
3. ✅ Create AddSalesOrderModal component
4. ✅ Implement conversion from Purchase Order to Sales Order
5. ✅ Implement GraphQL queries/mutations
6. ✅ Add tests for Sales Order components

### Phase 4: Invoices (Week 3) - done
1. ✅ Create InvoiceList component
2. ✅ Create InvoiceDetail component
3. ✅ Create AddInvoiceModal component (from Order)
4. ✅ Implement invoice generation from Orders
5. ✅ Add payment status tracking
6. ✅ Implement GraphQL queries/mutations
7. ✅ Add tests for Invoice components

### Phase 5: Payments & Receipts (Week 4) - dones
1. ✅ Create PaymentList component
2. ✅ Create PaymentDetail component
3. ✅ Create AddPaymentModal component
4. ✅ Create ReceiptList component
5. ✅ Create ReceiptDetail component
6. ✅ Implement receipt generation from Payment
7. ✅ Implement GraphQL queries/mutations
8. ✅ Add tests for Payment and Receipt components

### Phase 6: POS Order Flow & Reservation System (Week 4-5) - P0
1. [ ] Add POST /api/orders (create DRAFT)
2. [ ] Add POST /api/orders/{id}/items/scan (decision engine: ITEM_ADDED, QUANTITY_REQUIRED, MEASUREMENT_REQUIRED)
3. [ ] Add POST /api/orders/{id}/items/confirm
4. [ ] Create useBarcodeScanner hook
5. [ ] New Order → create DRAFT → redirect to order detail
6. [ ] Sales Order Detail: scan handling, QuantityConfirmModal, MeasurementConfirmModal
7. [ ] Implement reservation system (IN_STOCK → RESERVED → SOLD)
8. [ ] Implement item voiding (RESERVED → IN_STOCK), VoidItemModal
9. [ ] Implement order completion (RESERVED → SOLD) and cancellation (RESERVED → IN_STOCK)
10. [ ] Remove "Enable Scanning" toggle; deprecate OrderQRCodeScanner for phone
11. [ ] Add tests for POS scan flow and reservation system

### Phase 7: Item-Level Integration (Week 5) - P0
1. [ ] Integrate scan/confirm with ProductItemService (sellingMode, remainingQuantity)
2. [ ] Update OrderLineItem to track scanned/reserved/sold item IDs
3. [ ] Implement item-level inventory updates when orders are fulfilled
4. [ ] Add validation to prevent double-scanning
5. [ ] Add tests for item-level integration

### Phase 8: Common Features (Week 6)
1. ✅ Create LinkedDocumentsDrawer component
2. ✅ Create DocumentTraceabilityView component
3. ✅ Create OrderActionToolbar component
4. ✅ Implement document number generation utility
5. ✅ Add traceability utilities
6. ✅ Add reservation utilities

### Phase 9: Integration & Testing (Week 6-7)
1. ✅ Integrate all components with routing
2. ✅ End-to-end testing (including QR code scanning flows)
3. ✅ Multi-device testing (desktop, mobile, tablet)
4. ✅ Real-time synchronization testing
5. ✅ Reservation system testing
6. ✅ Performance optimization
7. ✅ Documentation updates

## 6. GraphQL Queries & Mutations

### 6.1 Purchase Order Queries

```typescript
// app/Graphql/querries/purchaseOrderQuery.ts

export const getPurchaseOrderListQuery = `
  query GetPurchaseOrderList($input: GetPurchaseOrderListInput!) {
    getPurchaseOrderList(input: $input) {
      code
      message
      purchaseOrderList {
        id
        documentNumber
        supplierId
        supplierName
        status
        totalAmount
        currency
        expectedDeliveryDate
        createdAt
        updatedAt
      }
    }
  }
`;

export const getPurchaseOrderDetailQuery = `
  query GetPurchaseOrderDetail($input: GetPurchaseOrderDetailInput!) {
    getPurchaseOrderDetail(input: $input) {
      code
      message
      purchaseOrder {
        id
        documentNumber
        supplierId
        supplierName
        supplierAddress
        status
        isOpen
        totalReservedItems
        totalSoldItems
        reservationExpiresAt
        lineItems {
          id
          productId
          productName
          quantity
          unitPrice
          totalPrice
          unit
          itemEntries {
            id
            productItemId
            quantity
            status
            scannedAt
            reservedAt
            soldAt
            voidedAt
          }
        }
        subtotal
        tax
        shippingCost
        totalAmount
        currency
        expectedDeliveryDate
        deliveryAddress
        terms
        sourceDocumentId
        linkedDocuments {
          documentId
          documentType
          relationship
        }
        createdAt
        updatedAt
        notes
      }
    }
  }
`;

export const createPurchaseOrderMutation = `
  mutation CreatePurchaseOrder($input: CreatePurchaseOrderInput!) {
    createPurchaseOrder(input: $input) {
      code
      message
      purchaseOrder {
        id
        documentNumber
        # ... all fields
      }
    }
  }
`;

export const updatePurchaseOrderMutation = `
  mutation UpdatePurchaseOrder($input: UpdatePurchaseOrderInput!) {
    updatePurchaseOrder(input: $input) {
      code
      message
      purchaseOrder {
        id
        # ... all fields
      }
    }
  }
`;

export const convertToSalesOrderMutation = `
  mutation ConvertToSalesOrder($input: ConvertToSalesOrderInput!) {
    convertToSalesOrder(input: $input) {
      code
      message
      salesOrder {
        id
        documentNumber
        # ... all fields
      }
    }
  }
`;
```

### 6.2 Sales Order Queries

```typescript
// app/Graphql/querries/salesOrderQuery.ts

export const getSalesOrderListQuery = `
  query GetSalesOrderList($input: GetSalesOrderListInput!) {
    getSalesOrderList(input: $input) {
      code
      message
      salesOrderList {
        id
        documentNumber
        customerId
        customerName
        status
        totalAmount
        currency
        expectedDeliveryDate
        createdAt
        updatedAt
      }
    }
  }
`;

// Similar structure to Purchase Order queries
```

### 6.3 Invoice Queries

```typescript
// app/Graphql/querries/invoiceQuery.ts

export const getInvoiceListQuery = `
  query GetInvoiceList($input: GetInvoiceListInput!) {
    getInvoiceList(input: $input) {
      code
      message
      invoiceList {
        id
        invoiceNumber
        orderId
        orderType
        customerName
        totalAmount
        amountPaid
        amountDue
        paymentStatus
        issueDate
        dueDate
        createdAt
      }
    }
  }
`;

export const createInvoiceFromOrderMutation = `
  mutation CreateInvoiceFromOrder($input: CreateInvoiceFromOrderInput!) {
    createInvoiceFromOrder(input: $input) {
      code
      message
      invoice {
        id
        invoiceNumber
        # ... all fields
      }
    }
  }
`;
```

### 6.4 Payment Queries

```typescript
// app/Graphql/querries/paymentQuery.ts

export const getPaymentListQuery = `
  query GetPaymentList($input: GetPaymentListInput!) {
    getPaymentList(input: $input) {
      code
      message
      paymentList {
        id
        paymentNumber
        invoiceId
        amount
        paymentMethod
        paymentDate
        currency
        createdAt
      }
    }
  }
`;

export const createPaymentMutation = `
  mutation CreatePayment($input: CreatePaymentInput!) {
    createPayment(input: $input) {
      code
      message
      payment {
        id
        paymentNumber
        # ... all fields
      }
    }
  }
`;
```

### 6.5 Receipt Queries

```typescript
// app/Graphql/querries/receiptQuery.ts

export const getReceiptListQuery = `
  query GetReceiptList($input: GetReceiptListInput!) {
    getReceiptList(input: $input) {
      code
      message
      receiptList {
        id
        receiptNumber
        paymentId
        invoiceId
        amount
        issuedDate
        currency
        createdAt
      }
    }
  }
`;

export const generateReceiptMutation = `
  mutation GenerateReceipt($input: GenerateReceiptInput!) {
    generateReceipt(input: $input) {
      code
      message
      receipt {
        id
        receiptNumber
        # ... all fields
      }
    }
  }
`;
```

### 6.6 POS Scan & Confirm (Barcode Gun Flow)

**REST endpoints (primary):** See [POS Order Flow](#pos-order-flow-barcode-gun) for `POST /api/orders`, `POST .../items/scan`, `POST .../items/confirm`.

**GraphQL mutations (if backend exposes):** Scan input uses `productItemId` (barcode value). Scan response type: `ITEM_ADDED` | `QUANTITY_REQUIRED` | `MEASUREMENT_REQUIRED`. Confirm mutation for UNIT_BASED/MEASURED.

```typescript
// app/Graphql/querries/multiDeviceOrderQuery.ts

// DEPRECATED: openOrderViaQRCode - phone session flow no longer used for primary POS
export const openOrderViaQRCodeQuery = `
  query OpenOrderViaQRCode($input: OpenOrderViaQRCodeInput!) {
    openOrderViaQRCode(input: $input) {
      code
      message
      order {
        id
        documentNumber
        status
        isOpen
        totalReservedItems
        reservationExpiresAt
        lineItems {
          id
          productId
          productName
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
            scannedAt
          }
        }
      }
    }
  }
`;

export const scanItemToOrderMutation = `
  mutation ScanItemToOrder($input: ScanItemToOrderInput!) {
    scanItemToOrder(input: $input) {
      code
      message
      order {
        id
        totalReservedItems
        reservationExpiresAt
        lineItems {
          id
          productId
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
            scannedAt
            reservedAt
          }
        }
      }
      itemEntry {
        id
        productItemId
        quantity
        status
        scannedAt
        reservedAt
      }
      itemUpdate {
        itemId
        previousStatus
        newStatus
      }
      # For measurable items, returns remaining quantity after scan
      remainingQuantity {
        productItemId
        remainingQuantity
      }
    }
  }
`;

# Input: ScanItemToOrderInput
# - orderId: String! (order to add item to)
# - productItemId: String! (barcode gun sends productItemId directly)

export const voidItemFromOrderMutation = `
  mutation VoidItemFromOrder($input: VoidItemFromOrderInput!) {
    voidItemFromOrder(input: $input) {
      code
      message
      order {
        id
        totalReservedItems
        lineItems {
          id
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
            voidedAt
          }
        }
      }
      itemUpdate {
        itemId
        previousStatus
        newStatus
        remainingQuantity
      }
    }
  }
`;

# Input: VoidItemFromOrderInput
# - orderId: String!
# - itemEntryId: String! (the OrderItemEntry ID to void, not the productItemId)

# Confirm quantity/measurement for UNIT_BASED or MEASURED (after QUANTITY_REQUIRED or MEASUREMENT_REQUIRED)
export const confirmItemToOrderMutation = `
  mutation ConfirmItemToOrder($input: ConfirmItemToOrderInput!) {
    confirmItemToOrder(input: $input) {
      code
      message
      type  # "ITEM_ADDED"
      orderLine { id productName quantity unitPrice subtotal }
    }
  }
`;
# Input: ConfirmItemToOrderInput
# - orderId: String!
# - productItemId: String!
# - quantity: Float!  # For UNIT_BASED (count) or MEASURED (weight/volume/etc.)

export const completeOrderMutation = `
  mutation CompleteOrder($input: CompleteOrderInput!) {
    completeOrder(input: $input) {
      code
      message
      order {
        id
        status
        totalSoldItems
        lineItems {
          id
          itemEntries {
            id
            productItemId
            quantity
            status
            soldAt
          }
        }
      }
      inventoryUpdates {
        itemId
        previousStatus
        newStatus
      }
    }
  }
`;

export const cancelOrderMutation = `
  mutation CancelOrder($input: CancelOrderInput!) {
    cancelOrder(input: $input) {
      code
      message
      order {
        id
        status
      }
      inventoryUpdates {
        itemId
        previousStatus
        newStatus
      }
    }
  }
`;

export const subscribeToOrderUpdatesSubscription = `
  subscription SubscribeToOrderUpdates($orderId: String!) {
    orderUpdates(orderId: $orderId) {
      orderId
      updateType
      order {
        id
        status
        lineItems {
          id
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
          }
        }
        totalReservedItems
      }
      timestamp
    }
  }
`;
```

## 7. Custom Hooks

### 7.1 Order Hooks (Purchase & Sales)

```typescript
// app/hooks/api/usePurchaseOrder.ts
// app/hooks/api/useSalesOrder.ts

export const useGetOrderList = () => { /* ... */ };
export const useGetOrderDetail = () => { /* ... */ };
export const useCreateOrder = () => { /* ... */ };
export const useUpdateOrder = () => { /* ... */ };
```

### 7.2 Invoice, Payment, Receipt Hooks

```typescript
// app/hooks/api/useInvoice.ts
// app/hooks/api/usePayment.ts
// app/hooks/api/useReceipt.ts

export const useGetInvoiceList = () => { /* ... */ };
export const useCreateInvoiceFromOrder = () => { /* ... */ };
export const useCreatePayment = () => { /* ... */ };
export const useGenerateReceipt = () => { /* ... */ };
```

### 7.3 Multi-Device Flow & Reservation Hooks (P0)

```typescript
// app/hooks/api/useMultiDeviceOrder.ts

// Note: QR code generation is done client-side using orderId
// No hook needed - use QR code library directly in OrderQRCodeDisplay component
// QR code URL format: /orders/{orderType}/{orderId}

export const useOpenOrderViaQRCode = () => { /* ... */ };
export const useScanItemToOrder = () => { /* ... */ };
export const useVoidItemFromOrder = () => { /* ... */ };
export const useCompleteOrder = () => { /* ... */ };
export const useCancelOrder = () => { /* ... */ };
export const useSubscribeToOrderUpdates = () => { /* ... */ };
```

## 8. Routes Configuration

```typescript
// app/PageRoutes.ts

// Orders - Purchase Orders
export const PAGE_PORTAL_ORDERS_PURCHASE_LIST = "orders/purchase";
export const PAGE_PORTAL_ORDERS_PURCHASE_DETAIL = "orders/purchase/:orderId";

// Orders - Sales Orders
export const PAGE_PORTAL_ORDERS_SALES_LIST = "orders/sales";
export const PAGE_PORTAL_ORDERS_SALES_DETAIL = "orders/sales/:orderId";

// Orders - Invoices
export const PAGE_PORTAL_ORDERS_INVOICES_LIST = "orders/invoices";
export const PAGE_PORTAL_ORDERS_INVOICE_DETAIL = "orders/invoices/:invoiceId";

// Orders - Payments
export const PAGE_PORTAL_ORDERS_PAYMENTS_LIST = "orders/payments";
export const PAGE_PORTAL_ORDERS_PAYMENT_DETAIL = "orders/payments/:paymentId";

// Orders - Receipts
export const PAGE_PORTAL_ORDERS_RECEIPTS_LIST = "orders/receipts";
export const PAGE_PORTAL_ORDERS_RECEIPT_DETAIL = "orders/receipts/:receiptId";
```

## 9. Testing Strategy

### 9.1 Unit Tests
- Component rendering tests
- Form validation tests
- Utility function tests
- Redux slice tests
- Hook tests

### 9.2 Integration Tests
- API integration tests
- Navigation tests
- Document flow tests (PO → SO → Invoice → Payment → Receipt)
- POS scan flow tests (scan, confirm, modals)
- Reservation system tests

### 9.3 E2E Tests
- Complete order creation flow (New Order → Order Detail)
- POS barcode scan flow (SINGLE_ITEM, UNIT_BASED, MEASURED)
- Reservation and completion flow
- Document conversion flow
- Payment flow

## 10. Dependencies & Considerations

### 10.1 External Dependencies
- Products module (for line items)
- Suppliers module (for purchase orders)
- Customers module (for sales orders) - may need to create
- Inventory module (for stock validation and item-level tracking)

### 10.2 Backend Requirements
- GraphQL/REST schema for all order types
- Document number generation service
- Traceability query service
- Payment processing integration
- **POST /api/orders** — Create DRAFT order (P0)
- **POST /api/orders/{id}/items/scan** — Scan product item; return ITEM_ADDED | QUANTITY_REQUIRED | MEASUREMENT_REQUIRED (P0)
- **POST /api/orders/{id}/items/confirm** — Confirm quantity/measurement for UNIT_BASED/MEASURED (P0)
- **Reservation system** with transactional safety (P0)
- **Item status management** (IN_STOCK → RESERVED → SOLD transitions) (P0)

### 10.3 UI/UX Considerations
- Responsive design for desktop/tablet (POS)
- Print-friendly receipt format
- Export functionality (PDF, CSV)
- **Barcode gun input** — useBarcodeScanner hook; no camera needed for item scanning
- **QuantityConfirmModal** — For UNIT_BASED products (quantity input)
- **MeasurementConfirmModal** — For MEASURED products (weight/volume input)
- **Reservation status indicators** (show reserved vs sold items)

## 11. Success Criteria

### 11.1 Functional Requirements
- ✅ All P0 document types (Sales Order, Purchase Order, Invoice, Payment, Receipt) fully functional
- [ ] POS order flow: New Order → scan with barcode gun → add items (ITEM_ADDED, QUANTITY_REQUIRED, MEASUREMENT_REQUIRED)
- [ ] Reservation system working correctly (IN_STOCK → RESERVED → SOLD)
- [ ] Item-level inventory integration (SINGLE_ITEM, UNIT_BASED, MEASURED)
- ✅ Document traceability chain
- ✅ Payment processing and receipt generation

### 11.2 Non-Functional Requirements
- ✅ Test coverage above 50%
- ✅ Responsive design for all screen sizes
- [ ] Transactional safety for all status changes
- [ ] Performance: Order list loads in < 2 seconds
- [ ] Barcode gun input: reliable detection of rapid input + Enter

## 12. Notes

- Follow existing codebase patterns (Products, Employees modules)
- Use Material-UI components consistently
- Implement proper error handling and loading states
- Ensure accessibility (WCAG compliance)
- Add proper TypeScript types throughout
- Follow the repository's coding style guidelines
- Maintain test coverage above 50%
- Document all GraphQL queries and mutations
- Implement proper logging for debugging multi-device flows

---

**Document Version**: 1.1  
**Last Updated**: February 2026  
**Status**: Ready for Implementation

---

# POS Order Flow (Barcode Gun)

This section defines the full POS order flow: Create Order → Scan → Add Items. It replaces the previous phone/QR-based multi-device flow for the primary checkout use case.

## 1. Create Order (Draft Session)

**Goal:** Clerk starts a checkout session.

| Step | Action |
|------|--------|
| **Frontend** | Clerk clicks **New Order** |
| **API** | `POST /api/orders` |
| **Body** | `{ "customerId": null }` |
| **Backend** | Create order with `status = DRAFT`, `total = 0`, no items |
| **Response** | `{ "orderId": "order_123", "status": "DRAFT" }` |
| **Frontend** | Redirect to Order Detail page; show order number, empty item list |

No "Enable Scanning" step — scanning is active when on Order Detail.

## 2. Scan Product Item

**Barcode gun behavior:** Types `item_abc123` + Enter. React scanner hook fires `onScan("item_abc123")`.

| Step | Action |
|------|--------|
| **Frontend** | Call `POST /api/orders/{orderId}/items/scan` |
| **Body** | `{ "productItemId": "item_abc123" }` |

## 3. Backend Decision Engine

Backend loads: Order, ProductItem, Product, `sellingMode`, `remainingQuantity`, item state.

### Case A — SINGLE_ITEM

- **Condition:** `sellingMode = SINGLE_ITEM`
- **Backend:** Validate `item.status = IN_STOCK` → Change to RESERVED → Create order line
- **Response:**
```json
{
  "type": "ITEM_ADDED",
  "orderLine": {
    "orderLineId": "line_1",
    "productName": "Samsung TV",
    "quantity": 1,
    "unitPrice": 500,
    "subtotal": 500
  }
}
```
- **Frontend:** Append line, play success sound. No popup.

### Case B — UNIT_BASED (Container)

- **Example:** Box of bonbon with 24 units
- **Response:**
```json
{
  "type": "QUANTITY_REQUIRED",
  "productItemId": "item_box_1",
  "productName": "Bonbon Box",
  "unit": "UNIT",
  "remainingQuantity": 24
}
```
- **Frontend:** Show modal — product name, remaining, quantity input. Clerk enters 5 → **Confirm API**
- **Confirm:** `POST /api/orders/{orderId}/items/confirm`  
  Body: `{ "productItemId": "item_box_1", "quantity": 5 }`
- **Backend:** Validate qty > 0, qty ≤ remaining; deduct (24 - 5 = 19); if remaining == 0 → SOLD; create order line
- **Response:** `{ "type": "ITEM_ADDED", "orderLine": { ... } }`
- **Frontend:** Add line, close modal, play success sound

### Case C — MEASURED (kg, liters, meters, sqm)

- **Example:** Rice bag (25 kg total)
- **Response:**
```json
{
  "type": "MEASUREMENT_REQUIRED",
  "productItemId": "item_rice_1",
  "productName": "Rice Bag",
  "measureType": "WEIGHT",
  "unit": "KG",
  "remainingQuantity": 25
}
```
- **Frontend:** Show modal — product name, remaining, measurement input. Clerk enters 3.5
- **Confirm:** `POST /api/orders/{orderId}/items/confirm`  
  Body: `{ "productItemId": "item_rice_1", "quantity": 3.5 }`
- **Backend:** Validate ≤ remaining; deduct; if remaining == 0 → SOLD; create order line
- **Response:** `{ "type": "ITEM_ADDED", "orderLine": { ... } }`

## 4. Order State After Items Added

- Order remains `status = DRAFT`
- Items: Some RESERVED (SINGLE_ITEM), some partially reduced (UNIT_BASED/MEASURED)
- No sale finalized until order is completed

## 5. State Handling

| Product Type | Scan | Confirm | Complete Order | Cancel Order |
|--------------|------|---------|----------------|--------------|
| **SINGLE_ITEM** | RESERVED | N/A | SOLD | IN_STOCK |
| **UNIT_BASED** | Unchanged | Deduct qty; SOLD if 0 | Unchanged | Restore qty, IN_STOCK |
| **MEASURED** | Unchanged | Deduct qty; SOLD if 0 | Unchanged | Restore qty, IN_STOCK |

## 6. REST API Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/orders` | Create DRAFT order |
| POST | `/api/orders/{orderId}/items/scan` | Scan product item; returns ITEM_ADDED, QUANTITY_REQUIRED, or MEASUREMENT_REQUIRED |
| POST | `/api/orders/{orderId}/items/confirm` | Confirm quantity/measurement for UNIT_BASED or MEASURED |

## 7. Frontend Components

- **useBarcodeScanner** — Hook to capture barcode gun input (rapid chars + Enter)
- **QuantityConfirmModal** — For QUANTITY_REQUIRED (product name, remaining, quantity input)
- **MeasurementConfirmModal** — For MEASUREMENT_REQUIRED (product name, remaining, unit, measurement input)
- **Sales Order Detail** — When order is DRAFT, mount barcode hook and scan/confirm handlers

---

# End-to-End Flow Requirements

This document outlines the complete workflow for Orders → Invoices → Payments → Receipts.

## 1. Purchase Order Detail Page

### Actions Available:
- ✅ **Create Sales Order**: Button to create a sales order from the purchase order
- ✅ **Print Purchase Order**: Button to print the purchase order

### Display:
- All purchase order details
- Linked sales orders (if any)
- Linked invoices (if any)
- Linked receipts (if invoice is paid/partial)

---

## 2. Sales Order Detail Page

### Actions Available:
- ✅ **Print Sales Order**: Button to print the sales order
- ✅ **Generate Invoice**: Button to create an invoice (only if invoice doesn't exist)
- ✅ **View Invoice**: Link to existing invoice (if invoice already exists)

### Display:
- All sales order details
- **Invoice Link**: If `invoiceId` exists in sales order, display as clickable link to navigate to invoice detail page
- Linked receipts (if invoice is paid/partial)

### Business Logic:
- If invoice exists: Show "View Invoice" link (no create button)
- If invoice doesn't exist: Show "Create Invoice" button

---

## 3. Invoice Detail Page

### Actions Available:
- ✅ **Print Invoice**: Button to print the invoice
- ✅ **Create Payment**: Button to create payment (only for UNPAID or PARTIAL invoices)
- ✅ **Revive Canceled Invoice**: Button to revive a canceled invoice (if status is CANCELLED)

### Display:
- All invoice details
- **Order Link**: Display `orderId` as clickable link to navigate back to the source order (Purchase Order or Sales Order)
- **Payment Links**: Display all payment IDs associated with this invoice as clickable links
  - Show list of all payments for this invoice
  - Each payment ID should be a link to the payment detail page
  - Display payment amount, date, and status for each payment

### Business Logic:
- Payment button only visible when `paymentStatus` is `UNPAID` or `PARTIAL`
- Revive button only visible when invoice status is `CANCELLED`
- One invoice can have multiple payments (display all)

---

## 4. Payment Detail Page

### Actions Available:
- ✅ **Print Payment**: Button to print the payment
- ✅ **Create Receipt**: Button to create receipt (only if receipt doesn't exist)
- ✅ **View Receipt**: Link to existing receipt (if receipt already exists)

### Display:
- All payment details
- **Invoice Link**: Display invoice ID as clickable link (already implemented)
- **Receipt Link**: If receipt exists for this payment, display as clickable link to receipt detail page

### Business Logic:
- If receipt exists: Show "View Receipt" link (no create button)
- If receipt doesn't exist: Show "Create Receipt" button

---

## Navigation Flow Summary

```
Purchase Order
  ├─→ Create Sales Order
  └─→ Print Purchase Order

Sales Order
  ├─→ Print Sales Order
  ├─→ Create Invoice (if doesn't exist)
  └─→ View Invoice (if exists) → Invoice Detail

Invoice Detail
  ├─→ Print Invoice
  ├─→ View/Go to Order (Purchase Order or Sales Order)
  ├─→ Create Payment (if UNPAID or PARTIAL)
  ├─→ Revive Invoice (if CANCELLED)
  └─→ View Payments (list of payment links) → Payment Detail

Payment Detail
  ├─→ Print Payment
  ├─→ View Invoice → Invoice Detail
  ├─→ Create Receipt (if doesn't exist)
  └─→ View Receipt (if exists) → Receipt Detail
```

---

## Implementation Checklist

### Purchase Order Detail
- [x] Create Sales Order button
- [x] Print Purchase Order button

### Sales Order Detail
- [x] Print Sales Order button
- [x] Create Invoice button (conditional)
- [x] Invoice link display (if invoiceId exists)
- [x] Conditional logic: show link OR create button

### Invoice Detail
- [x] Print Invoice button
- [x] Create Payment button (conditional on payment status)
- [x] Order link display (orderId as clickable link)
- [x] Payment links display (all payment IDs as clickable links)
- [x] Revive Invoice button (if status is CANCELLED)

### Payment Detail
- [x] Print Payment button
- [x] Invoice link (already implemented)
- [x] Create Receipt button (conditional)
- [x] Receipt link display (if receipt exists)
- [x] Conditional logic: show link OR create button

---

## Technical Notes

1. **Links should be styled consistently** using `BRAND_COLOR` and hover effects
2. **Conditional rendering** should check for existence before showing create buttons
3. **Navigation** should use React Router's `navigate` function
4. **Status checks** should use enums for type safety
5. **All links** should be accessible and keyboard navigable


---

# Orders Module - Progress Tracking

## ✅ Completed Features
### Phase 3: Orders Module - Core Implementation
- [x] **Purchase Orders**
  - [x] Purchase Order List (search, filter, pagination, sorting)
  - [x] Purchase Order Detail Page
  - [x] Create/Edit/Delete Purchase Order modals
  - [x] Print Purchase Order functionality
  - [x] Create Sales Order from Purchase Order
- [x] **Sales Orders**
  - [x] Sales Order List (search, filter, pagination, sorting)
  - [x] Sales Order Detail Page
  - [x] Create/Edit/Delete Sales Order modals
  - [x] Print Sales Order functionality
  - [x] Generate Invoice from Sales Order (conditional)
  - [x] View Invoice link (if invoice exists)
- [x] **Type Definitions & Enums**
  - [x] Order types (PurchaseOrder, SalesOrder)
  - [x] OrderStatus enum
  - [x] OrderDocumentType enum
  - [x] Common base types (BaseOrderDocument, OrderLineItem, Address)
- [x] **Redux Slices**
  - [x] purchaseOrderSlice
  - [x] salesOrderSlice
- [x] **GraphQL Structure**
  - [x] Query/mutation files structure
  - [x] Mock API utilities
- [x] **Custom Hooks**
  - [x] usePurchaseOrder
  - [x] useSalesOrder

### Phase 4: Finance Module - Invoices
- [x] **Invoice Module** (Standalone folder structure)
  - [x] Invoice List (search, filter, pagination, sorting)
  - [x] Invoice Detail Page
  - [x] Create Invoice Modal (from Order)
  - [x] Print Invoice functionality
  - [x] Make Payment button (conditional on payment status)
  - [x] Revive Canceled Invoice button (conditional)
  - [x] Order link display (navigate back to source order)
  - [x] Payment links section (all payments for invoice)
  - [x] Line items display
- [x] **Type Definitions**
  - [x] Invoice interface
  - [x] InvoiceFormData
  - [x] PaymentStatus enum
- [x] **Redux Slice**
  - [x] invoiceSlice
- [x] **GraphQL & Hooks**
  - [x] Invoice queries structure
  - [x] useInvoice hooks

### Phase 5: Finance Module - Payments
- [x] **Payment Module** (Standalone folder, moved from Orders)
  - [x] Payment List (search, filter, pagination, sorting)
  - [x] Payment Detail Page
  - [x] Create Payment Modal
  - [x] Print Payment functionality
  - [x] Create Receipt button (conditional)
  - [x] View Receipt link (if receipt exists)
  - [x] Invoice link display
- [x] **Type Definitions**
  - [x] Payment interface
  - [x] PaymentFormData
  - [x] PaymentMethod enum (CASH, MOMO, BANK_DEPOSIT)
- [x] **Redux Slice**
  - [x] paymentSlice
- [x] **GraphQL & Hooks**
  - [x] Payment queries structure
  - [x] usePayment hooks

### Phase 6: Finance Module - Receipts
- [x] **Receipt Module** (Standalone folder)
  - [x] Receipt List (search, filter, pagination, sorting)
  - [x] Receipt Detail Page
  - [x] Create Receipt Modal (from Payment)
  - [x] Print Receipt functionality
  - [x] Line items display (from associated invoice)
  - [x] Summary section (subtotal, tax, shipping, total)
- [x] **Type Definitions**
  - [x] Receipt interface
  - [x] ReceiptFormData
- [x] **Redux Slice**
  - [x] receiptSlice
- [x] **GraphQL & Hooks**
  - [x] Receipt queries structure
  - [x] useReceipt hooks
- [x] **Navigation**
  - [x] Added "Receipts" menu item under Finance

### Phase 7: End-to-End Flow Implementation
- [x] **Complete Document Flow**
  - [x] Purchase Order → Create Sales Order
  - [x] Sales Order → Generate Invoice (conditional)
  - [x] Invoice → Create Payment (conditional on status)
  - [x] Payment → Create Receipt (conditional)
  - [x] Navigation links between all related documents
- [x] **Print Functionality**
  - [x] Reusable PrintButton component (using react-to-print)
  - [x] Reusable PrintableContent component
  - [x] Print styles centralized in PrintableContent
  - [x] Custom print titles for receipts and invoices
  - [x] Print functionality for all document types
- [x] **Business Logic Centralization**
  - [x] Moved getPaymentStatusColor to utils
  - [x] Moved getOrderStatusColor to utils
  - [x] All status color functions use enums
- [x] **Code Organization**
  - [x] Invoice module moved to standalone folder
  - [x] Payment module moved outside Orders folder
  - [x] Receipt module created as standalone folder
  - [x] Orders folder contains only Purchase and Sales Orders


## 📋 Remaining Tasks

### High Priority (P0)

#### 1. POS Order Flow (Barcode Gun)
- [ ] **Backend: POST /api/orders** - Create DRAFT order
  - [ ] Add endpoint to OrderManagementService
  - [ ] Body: `{ "customerId": null }`; Response: `{ "orderId", "status": "DRAFT" }`
- [ ] **Backend: POST /api/orders/{id}/items/scan** - Scan product item
  - [ ] Add endpoint; integrate with ProductItemService (sellingMode, remainingQuantity)
  - [ ] Implement decision engine: return ITEM_ADDED | QUANTITY_REQUIRED | MEASUREMENT_REQUIRED
  - [ ] SINGLE_ITEM: validate IN_STOCK → RESERVED, create order line
  - [ ] UNIT_BASED/MEASURED: return QUANTITY_REQUIRED or MEASUREMENT_REQUIRED
- [ ] **Backend: POST /api/orders/{id}/items/confirm** - Confirm quantity/measurement
  - [ ] Validate quantity ≤ remaining; deduct; SOLD if remaining == 0
  - [ ] Create order line; return ITEM_ADDED
- [ ] **Frontend: useBarcodeScanner hook** - Capture barcode gun input
  - [ ] Detect rapid input + Enter (barcode gun behavior)
  - [ ] Call scan API with productItemId
- [ ] **Frontend: New Order flow** - Create DRAFT, redirect to order detail
- [ ] **Frontend: Sales Order Detail scan handling**
  - [ ] Mount barcode hook when order is DRAFT
  - [ ] Handle ITEM_ADDED (append line, success sound)
  - [ ] Handle QUANTITY_REQUIRED → QuantityConfirmModal → confirm API
  - [ ] Handle MEASUREMENT_REQUIRED → MeasurementConfirmModal → confirm API
- [ ] **Frontend: QuantityConfirmModal** - For UNIT_BASED products
- [ ] **Frontend: MeasurementConfirmModal** - For MEASURED products
- [ ] **Remove** - "Enable Scanning" toggle, OrderQRCodeScanner for opening orders on phone
- **Status**: Plan defined; implementation pending

#### 2. Reservation System (aligned with POS flow)
- [ ] **Item Status Management** - IN_STOCK → RESERVED → SOLD transitions
  - [ ] ProductItem status enum (RESERVED exists in ProductItemStateMachine)
  - [ ] Integrate with scan/confirm endpoints
- [ ] **Void Item from Order** - Remove item functionality
  - [ ] Complete `useVoidItemFromOrder` hook
  - [ ] Create `VoidItemModal` component
  - [ ] Update item status: RESERVED → IN_STOCK
- [ ] **Complete Order Flow** - RESERVED → SOLD on order completion
  - [ ] Complete `useCompleteOrder` hook
  - [ ] Add "Complete Order" button to order detail
- [ ] **Cancel Order Flow** - RESERVED → IN_STOCK on cancellation
  - [ ] Complete `useCancelOrder` hook
- [ ] **Transactional Safety** - Prevent double-reservation

#### 3. Revive Invoice Functionality
- [ ] **Implement Revive Invoice API** - Backend mutation
- [ ] **Revive Invoice Hook** - useReviveInvoice hook
- [ ] **Complete Revive Logic** - Update invoice status from CANCELLED
- **Status**: Button exists but functionality not implemented (InvoiceDetail.tsx line 162)

#### 4. Backend API Integration
- [ ] **Replace Mock Data** - Connect all modules to real GraphQL API
- [ ] **Purchase Order API** - Real queries/mutations (usePurchaseOrder.ts line 71)
- [ ] **Sales Order API** - Real queries/mutations (useSalesOrder.ts line 70)
- [ ] **Payment API** - Real queries/mutations
- [ ] **Invoice API** - Real queries/mutations
- [ ] **Receipt API** - Real queries/mutations
- [ ] **GraphQL Query Implementation** - Complete all TODO queries:
  - [ ] purchaseOrderQuery.ts (line 2)
  - [ ] salesOrderQuery.ts (line 2)
  - [ ] paymentQuery.ts (line 2)
  - [ ] invoiceQuery.ts (line 2)
  - [ ] multiDeviceOrderQuery.ts (line 2)

