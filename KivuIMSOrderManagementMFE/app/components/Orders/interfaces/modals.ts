import type { Order as SalesOrder, OrderItem } from "../types/salesOrder";
import type { PurchaseOrder } from "../types/purchaseOrder";

export interface QuantityConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (quantity: number) => void;
  productName: string;
  remainingQuantity: number;
  unit?: string;
  isLoading?: boolean;
}

export interface MeasurementConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (quantity: number) => void;
  productName: string;
  remainingQuantity: number;
  unit: string;
  measureType?: string;
  isLoading?: boolean;
}

export interface DeleteSalesOrderModalProps {
  open: boolean;
  onClose: () => void;
  salesOrder: SalesOrder;
}

export interface AddOrderItemModalProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  onAdded: () => void | Promise<void>;
}

export interface EditOrderLineModalProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  line: OrderItem | null;
  onUpdated: () => void | Promise<void>;
}

export interface RemoveOrderLineModalProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  line: OrderItem | null;
  onRemoved: () => void | Promise<void>;
}

export interface DeletePurchaseOrderModalProps {
  open: boolean;
  onClose: () => void;
  purchaseOrder: PurchaseOrder;
}

export interface AddSalesOrderModalProps {
  open: boolean;
  onClose: () => void;
  onOrderCreated?: (orderId: string) => void; // ✅ Added
  // ✅ Removed: purchaseOrderId, purchaseOrderStatus, purchaseOrderType
}

export interface AddPurchaseOrderModalProps {
  open: boolean;
  onClose: () => void;
}

export interface EditPurchaseOrderModalProps {
  open: boolean;
  onClose: () => void;
  purchaseOrder: PurchaseOrder;
}
