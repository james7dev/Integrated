# Order Creation & Adding Product Items via Barcode Gun — Workflow

This document describes the **new workflow** for creating a sales order and adding product items using a barcode scanner (barcode gun).

---

## High-level flow

```mermaid
flowchart TB
    subgraph CreateOrder["1. Create order"]
        A[Sales Order List] --> B{New Order}
        B -->|Has products| C[createSalesOrder API]
        B -->|No products| D[Open AddSalesOrderModal]
        C --> E[Order created DRAFT]
        D --> F[User fills form] --> C
        E --> G[Navigate to Sales Order Detail]
    end

    subgraph ScanItems["2. Add items with barcode gun"]
        G --> H[Order Detail page]
        H --> I[OrderBarcodeScanner mounted]
        I --> J[Barcode gun types value + Enter]
        J --> K[useBarcodeScanner detects scan]
        K --> L[scanItemToOrder mutation]
        L --> M{Backend response}
    end

    subgraph ResponseHandling["3. Response handling"]
        M -->|ITEM_ADDED| N[Update order in UI]
        M -->|QUANTITY_REQUIRED| O[Show QuantityConfirmModal]
        M -->|MEASUREMENT_REQUIRED| P[Show MeasurementConfirmModal]
        O --> Q[User enters qty] --> R[confirmItemToOrder mutation]
        P --> S[User enters value] --> R
        R --> N
        N --> T[Item RESERVED]
    end

    subgraph Finalize["4. Finalize order"]
        T --> U{User action}
        U -->|Complete| V[completeOrder → RESERVED→SOLD]
        U -->|Cancel| W[cancelOrder → RESERVED→IN_STOCK]
        U -->|Void item| X[voidItemFromOrder → entry VOIDED]
    end
```

---

## Detailed sequence (create order + barcode scan)

```mermaid
sequenceDiagram
    participant User
    participant SalesOrderList
    participant API
    participant SalesOrderDetail
    participant BarcodeScanner
    participant useBarcodeScanner
    participant Modal

    Note over User,Modal: 1. Create order
    User->>SalesOrderList: Click "New Order"
    alt Has products
        SalesOrderList->>API: createSalesOrder (lineItems from first product)
        API-->>SalesOrderList: order (DRAFT)
        SalesOrderList->>SalesOrderDetail: Navigate to /orders/sales/:orderId
    else No products
        SalesOrderList->>Modal: Open AddSalesOrderModal
        User->>Modal: Fill form & submit
        Modal->>API: createSalesOrder
        API-->>Modal: order
        Modal->>SalesOrderDetail: Navigate to order detail
    end

    Note over User,Modal: 2. Barcode scan (order detail)
    SalesOrderDetail->>BarcodeScanner: Render OrderBarcodeScanner
    BarcodeScanner->>useBarcodeScanner: handleScan callback, enabled
    User->>BarcodeScanner: Barcode gun: type value + Enter
    useBarcodeScanner->>useBarcodeScanner: Detect rapid input + Enter
    useBarcodeScanner->>BarcodeScanner: onScan(barcode)
    BarcodeScanner->>API: scanItemToOrder(orderId, productItemQRCode)

    alt ITEM_ADDED (SINGLE_ITEM or after confirm)
        API-->>BarcodeScanner: order + itemEntry
        BarcodeScanner->>SalesOrderDetail: onOrderUpdated(order)
        SalesOrderDetail->>User: Line added, item RESERVED
    else QUANTITY_REQUIRED (UNIT_BASED)
        API-->>BarcodeScanner: remainingQuantity
        BarcodeScanner->>Modal: Show QuantityConfirmModal
        User->>Modal: Enter quantity
        Modal->>API: confirmItemToOrder(orderId, productItemId, quantity)
        API-->>Modal: order + itemEntry
        Modal->>BarcodeScanner: onOrderUpdated(order)
    else MEASUREMENT_REQUIRED (MEASURED)
        API-->>BarcodeScanner: remainingQuantity
        BarcodeScanner->>Modal: Show MeasurementConfirmModal
        User->>Modal: Enter weight/volume
        Modal->>API: confirmItemToOrder(orderId, productItemId, quantity)
        API-->>Modal: order + itemEntry
        Modal->>BarcodeScanner: onOrderUpdated(order)
    end

    Note over User,Modal: 3. Optional: void / complete / cancel
    User->>SalesOrderDetail: Void item / Complete order / Cancel order
    SalesOrderDetail->>API: voidItemFromOrder | completeOrder | cancelOrder
    API-->>SalesOrderDetail: updated order
```

---

## Component & hook flow

```mermaid
flowchart LR
    subgraph UI
        SOL[SalesOrderList]
        SOD[SalesOrderDetail]
        OBS[OrderBarcodeScanner]
        QCM[QuantityConfirmModal]
        MCM[MeasurementConfirmModal]
    end

    subgraph Hooks
        useBS[useBarcodeScanner]
        useScan[useScanItemToOrder]
        useConfirm[useConfirmItemToOrder]
    end

    subgraph API
        scanAPI[scanItemToOrder mutation]
        confirmAPI[confirmItemToOrder mutation]
    end

    SOL -->|New Order| SOD
    SOD --> OBS
    OBS --> useBS
    OBS --> useScan
    OBS --> useConfirm
    useBS -->|barcode string| OBS
    OBS -->|productItemQRCode| useScan
    useScan --> scanAPI
    scanAPI -->|ITEM_ADDED| OBS
    scanAPI -->|remainingQuantity| OBS
    OBS --> QCM
    OBS --> MCM
    QCM --> useConfirm
    MCM --> useConfirm
    useConfirm --> confirmAPI
    confirmAPI -->|order| OBS
```

---

## Key points

| Step | What happens |
|------|-------------------------------|
| **Create order** | "New Order" either creates an order (with first product if available) and navigates to detail, or opens AddSalesOrderModal. Order is **DRAFT**. |
| **Order detail** | Sales Order Detail page shows **OrderBarcodeScanner**: scan input + "Add Item" button. Scanning is enabled when order status is in `SCANABLE_STATUSES` (e.g. DRAFT). |
| **Barcode input** | Barcode gun types the barcode (e.g. productItemId) and sends **Enter**. **useBarcodeScanner** treats rapid keydowns + Enter as a scan (not manual typing). |
| **Scan API** | **scanItemToOrder** mutation sends `orderId` + `productItemQRCode`. Backend returns **ITEM_ADDED** (order + itemEntry) or **remainingQuantity** (trigger quantity/measurement modal). |
| **Confirm (UNIT_BASED / MEASURED)** | If backend says quantity/measurement required, **QuantityConfirmModal** or **MeasurementConfirmModal** opens; user enters value → **confirmItemToOrder** → item added, **RESERVED**. |
| **Item status** | On add: product item **IN_STOCK → RESERVED**. On complete order: **RESERVED → SOLD**. On cancel/void: **RESERVED → IN_STOCK** (or entry VOIDED). |

---

## Files involved

- **Sales Order List / New Order:** `SalesOrderList.tsx`, `SalesOrderListToolbar.tsx`, `AddSalesOrderModal.tsx`
- **Order Detail + Scanner:** `SalesOrderDetail.tsx`, `OrderBarcodeScanner.tsx`
- **Barcode detection:** `useBarcodeScanner.ts`
- **Scan / confirm APIs:** `useMultiDeviceOrder.ts` (`useScanItemToOrder`, `useConfirmItemToOrder`)
- **GraphQL:** `multiDeviceOrderQuery.ts` (`scanItemToOrderMutation`, `confirmItemToOrderMutation`)
- **Modals:** `QuantityConfirmModal.tsx`, `MeasurementConfirmModal.tsx`
