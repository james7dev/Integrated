import { BaseOrderDocument, OrderLineItem } from "./common";
import { Address } from "@kivunova/kivufrontendcommon";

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
  lineItems: Omit<OrderLineItem, "id" | "totalPrice">[];
  tax?: number;
  shippingCost?: number;
  currency: string;
  notes?: string;
}

// GraphQL Request/Response Types
export interface GetPurchaseOrderListInput {
  companyId?: string;
  storeId?: string;
  status?: string;
}

export type GetPurchaseOrderListRequest = GetPurchaseOrderListInput;

export interface GetPurchaseOrderListResponse {
  getPurchaseOrderList: {
    code: string;
    message?: string;
    purchaseOrderList: PurchaseOrder[];
  };
}

export interface GetPurchaseOrderDetailRequest {
  orderId: string;
}

export interface GetPurchaseOrderDetailResponse {
  getPurchaseOrderDetail: {
    code: string;
    message?: string;
    purchaseOrder: PurchaseOrder;
  };
}

export interface CreatePurchaseOrderRequest {
  input: PurchaseOrderFormData;
}

export interface CreatePurchaseOrderResponse {
  createPurchaseOrder: {
    code: string;
    message?: string;
    purchaseOrder: PurchaseOrder;
  };
}

export interface UpdatePurchaseOrderRequest {
  input: {
    orderId: string;
    supplierId?: string;
    expectedDeliveryDate?: string;
    deliveryAddress?: Address;
    terms?: string;
    tax?: number;
    shippingCost?: number;
    notes?: string;
    lineItems?: Omit<OrderLineItem, "id" | "totalPrice">[];
  };
}

export interface UpdatePurchaseOrderResponse {
  updatePurchaseOrder: {
    code: string;
    message?: string;
    purchaseOrder: PurchaseOrder;
  };
}
