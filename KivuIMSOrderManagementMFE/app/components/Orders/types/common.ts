import { OrderStatus } from "../enums/orderStatus";
import { OrderDocumentType } from "../enums/orderDocumentType";
import { OrderItemEntryStatus } from "../enums/orderItemEntryStatus";

export interface DocumentLink {
  documentId: string;
  documentType: OrderDocumentType;
  relationship: "source" | "target" | "related";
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
 * 1. Item QR code scanned → OrderItemEntry created with status=RESERVED
 * 2. Item status: IN_STOCK → RESERVED (immediately)
 * 3. Order stays in DRAFT with RESERVED entries
 * 4. When order placed → status changes to SOLD, item status: RESERVED → SOLD
 * 5. If item voided → status changes to VOIDED, item status: RESERVED → IN_STOCK
 * 6. If item returned → status changes to RETURNED, item status: SOLD → IN_STOCK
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
  status: OrderItemEntryStatus; // Status of this entry
  scannedAt: string; // When this item was scanned into the order
  reservedAt: string; // When this item was marked as RESERVED (same as scannedAt)
  soldAt?: string; // When this item was marked as SOLD (after order completion/confirmation)
  voidedAt?: string; // When this item was voided from the order
  returnedAt?: string; // When this item was returned
  scannedBy?: string; // User who scanned this item
}

export interface BaseOrderDocument {
  id: string;
  documentNumber: string; // Auto-generated (e.g., PO-001, SO-001)
  companyId: string;
  storeId?: string;
  status: OrderStatus;
  // Multi-device flow (P0)
  // QR code is generated from orderId on-the-fly (not stored)
  // QR code contains URL: /orders/{orderType}/{orderId}
  isOpen?: boolean; // Whether order is currently open for scanning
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
  /** Server-provided (inventory reservation window end). */
  reservationExpiresAt?: string;
}
