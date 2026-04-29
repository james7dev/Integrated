/* eslint-disable @typescript-eslint/no-explicit-any */
import purchaseOrderReducer, {
  setPurchaseOrderList,
  setPurchaseOrderDetail,
  resetPurchaseOrderDetail
} from "../purchaseOrderSlice";
import { PurchaseOrder } from "../../../components/Orders/types/purchaseOrder";

describe("purchaseOrderSlice", () => {
  const mockPurchaseOrder = {
    id: "po-1",
    documentNumber: "PO-001",
    companyId: "company-1",
    status: "DRAFT" as any,
    supplierId: "supplier-1",
    supplierName: "Test Supplier",
    lineItems: [],
    subtotal: 1000,
    totalAmount: 1000,
    currency: "USD",
    createdAt: "2024-01-01",
    updatedAt: "2024-01-01",
    createdBy: "user-1"
  } as PurchaseOrder;

  const mockPurchaseOrders: PurchaseOrder[] = [
    { ...mockPurchaseOrder, id: "po-1", documentNumber: "PO-001" },
    { ...mockPurchaseOrder, id: "po-2", documentNumber: "PO-002" }
  ];

  describe("setPurchaseOrderList", () => {
    it("should set purchase order list", () => {
      const state = {
        purchaseOrderList: [] as PurchaseOrder[],
        purchaseOrderDetail: undefined
      };
      const nextState = purchaseOrderReducer(
        state,
        setPurchaseOrderList(mockPurchaseOrders)
      );
      expect(nextState.purchaseOrderList).toEqual(mockPurchaseOrders);
    });

    it("should replace existing list", () => {
      const state = {
        purchaseOrderList: mockPurchaseOrders,
        purchaseOrderDetail: undefined
      };
      const newOrders: PurchaseOrder[] = [
        { ...mockPurchaseOrder, id: "po-3", documentNumber: "PO-003" }
      ];
      const nextState = purchaseOrderReducer(
        state,
        setPurchaseOrderList(newOrders)
      );
      expect(nextState.purchaseOrderList).toEqual(newOrders);
    });
  });

  describe("setPurchaseOrderDetail", () => {
    it("should set purchase order detail", () => {
      const state = {
        purchaseOrderList: [] as PurchaseOrder[],
        purchaseOrderDetail: undefined
      };
      const nextState = purchaseOrderReducer(
        state,
        setPurchaseOrderDetail(mockPurchaseOrder)
      );
      expect(nextState.purchaseOrderDetail).toEqual(mockPurchaseOrder);
    });

    it("should replace existing detail", () => {
      const existingOrder = { ...mockPurchaseOrder, id: "old-id" };
      const state = {
        purchaseOrderList: [] as PurchaseOrder[],
        purchaseOrderDetail: existingOrder
      };
      const nextState = purchaseOrderReducer(
        state,
        setPurchaseOrderDetail(mockPurchaseOrder)
      );
      expect(nextState.purchaseOrderDetail).toEqual(mockPurchaseOrder);
    });
  });

  describe("resetPurchaseOrderDetail", () => {
    it("should reset purchase order detail to undefined", () => {
      const state = {
        purchaseOrderList: [] as PurchaseOrder[],
        purchaseOrderDetail: mockPurchaseOrder
      };
      const nextState = purchaseOrderReducer(state, resetPurchaseOrderDetail());
      expect(nextState.purchaseOrderDetail).toBeUndefined();
    });
  });
});
