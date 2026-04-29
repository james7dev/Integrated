import { OrderStatus, ScanType } from "../enums/orderStatus";

// ─── Core Entity Types ────────────────────────────────────────────────────────

export interface OrderItemDetail {
  productItemId: string | null;
  productName: string | null;
  variationName: string | null;
  unit: string | null;
}

export interface OrderItem {
  itemId: string;
  /** Top-level when OMS enriches; same as detail.variationName when present. */
  variationName?: string | null;
  quantity: number; // Float in schema
  unitPrice: number; // Float in schema
  lineTotal: number; // Float in schema
  detail: OrderItemDetail | null;
}

export interface Order {
  orderId: string;
  orderNumber: string;
  companyId: string;
  storeId: string;
  status: OrderStatus;
  subtotalAmount: number; // Float in schema — flat field, NOT nested under amounts{}
  taxAmount: number; // Float in schema — flat field, NOT nested under amounts{}
  totalAmount: number; // Float in schema — flat field, NOT nested under amounts{}
  customerId: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  /** From OMS / GraphQL — aligns with inventory reservation TTL after reserve-and-price. */
  reservationExpiresAt?: string | null;
  /** User id or SYSTEM (scheduled job). */
  updatedBy?: string | null;
}

// ─── Scan / Confirm Types ─────────────────────────────────────────────────────

export interface OrderLine {
  orderLineId: string;
  productName: string;
  variationName?: string | null;
  quantity: number; // Float in schema
  unitPrice: number; // Float in schema
  subtotal: number; // Float in schema
  productItemId: string;
}

/**
 * ScanResult is returned by scanOrderItem and confirmOrderItem.
 *
 * Check `type` to determine next action:
 *   ITEM_ADDED           → item added; orderLine holds the result
 *   QUANTITY_REQUIRED    → call confirmOrderItem with desired quantity
 *   MEASUREMENT_REQUIRED → call confirmOrderItem with measured weight/volume
 */
export interface ScanResult {
  type: ScanType;
  /** Product selling mode from order/inventory scan payload (e.g. SINGLE_ITEM, UNIT_BASED, MEASURED). */
  sellingMode?: string | null;
  orderLine: OrderLine | null; // Present only when ITEM_ADDED
  subtotalAmount: number | null;
  taxAmount: number | null;
  totalAmount: number | null;
  productItemId: string | null;
  productName: string | null;
  variationName?: string | null;
  unit: string | null;
  remainingQuantity: number | null; // Float in schema
  measureType: string | null;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface GetOrderInput {
  orderId: string;
}

export interface CreateOrderInput {
  /**
   * Required. STORE_MANAGER: taken from JWT (userDetails.storeId).
   * COMPANY_ADMIN: no storeId in token — must be selected from store picker
   * in AddSalesOrderModal and passed explicitly.
   */
  storeId: string; // FIX: required — backend rejects null/missing storeId
  /** Required — every sales order is tied to a customer. */
  customerId: string;
}

export interface AddOrderItemInput {
  orderId: string;
  itemId: string;
  quantity: number; // Int in schema
}

export interface UpdateOrderItemInput {
  orderId: string;
  productItemId: string;
  quantity: number; // Float in schema — same as confirm; server rounds to stored whole units
}

export interface RemoveOrderItemInput {
  orderId: string;
  productItemId: string;
}

export interface ScanOrderItemInput {
  orderId: string;
  productItemId: string;
}

export interface ConfirmOrderItemInput {
  orderId: string;
  productItemId: string;
  quantity: number; // Float in schema — supports fractional measurements e.g. 2.5kg
}

export interface CancelOrderInput {
  orderId: string;
  cancelReason?: string;
}

export interface AcceptOfferInput {
  orderId: string;
}

export interface CompleteOrderInput {
  orderId: string;
}

/** GraphQL `updateOrderStatus` — same as proxy `UpdateOrderStatusInput`. */
export interface UpdateOrderStatusInput {
  orderId: string;
  status: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────
// Each key matches the exact GraphQL operation name so hooks can destructure
// response.<operationName> directly.

/** GraphQL input for listOrders / listOrdersByStore (optional fields; defaults on server). */
export interface ListOrdersInput {
  page?: number;
  pageSize?: number;
  /** When set, only orders with this status are returned. */
  status?: OrderStatus;
}

/**
 * useListOrders (COMPANY_ADMIN) uses ListOrdersResponse.
 */
export interface ListOrdersResponse {
  listOrders: {
    code: string;
    orders: Order[];
    totalCount: number;
    totalPages: number;
    page: number;
    pageSize: number;
  };
}

/**
 * useListOrdersByStore (STORE_MANAGER) uses ListOrdersByStoreResponse.
 */
export interface ListOrdersByStoreResponse {
  listOrdersByStore: {
    code: string;
    orders: Order[];
    totalCount: number;
    totalPages: number;
    page: number;
    pageSize: number;
  };
}

export interface GetOrderResponse {
  getOrder: {
    code: string;
    order: Order | null;
  };
}

export interface GetOrderByPayloadResponse {
  getOrderByPayload: {
    code: string;
    order: Order | null;
  };
}

export interface AddOrderItemResponse {
  addOrderItem: {
    code: string;
    order: Order | null;
  };
}

export interface UpdateOrderItemResponse {
  updateOrderItem: {
    code: string;
    order: Order | null;
  };
}

export interface RemoveOrderItemResponse {
  removeOrderItem: {
    code: string;
    order: Order | null;
  };
}

export interface CreateOrderResponse {
  createOrder: {
    code: string;
    order: Order | null;
  };
}

export interface ScanOrderItemResponse {
  scanOrderItem: {
    code: string;
    /** Absent when `code` is not OK (matches proxy schema). */
    scan: ScanResult | null;
  };
}

export interface ConfirmOrderItemResponse {
  confirmOrderItem: {
    code: string;
    scan: ScanResult | null;
  };
}

export interface CancelOrderResponse {
  cancelOrder: {
    code: string;
    order: Order | null;
  };
}

export interface AcceptOfferResponse {
  acceptOffer: {
    code: string;
    order: Order | null;
  };
}

export interface UpdateOrderStatusResponse {
  updateOrderStatus: {
    code: string;
    order: Order | null;
  };
}

export interface CompleteOrderResponse {
  completeOrder: {
    code: string;
    order: Order | null;
  };
}

export interface UpdateOrderCustomerInput {
  orderId: string;
  customerId: string | null;
}

export interface UpdateOrderCustomerResponse {
  updateOrderCustomer: {
    code: string;
    order: Order | null;
  };
}
