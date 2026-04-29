/* eslint-disable @typescript-eslint/no-explicit-any */

import salesOrderReducer, {
  setSalesOrderList,
  setSalesOrderDetail,
  resetSalesOrderDetail,
  clearSalesOrderList,
  updateSalesOrderInList,
  SalesOrderState
} from "../salesOrderSlice";

describe("salesOrderSlice", () => {
  const initialState: SalesOrderState = {
    salesOrderList: [],
    salesOrderDetail: null,
    salesOrderListMeta: null
  };

  const mockOrder = {
    orderId: "order-1",
    documentNumber: "SO-001",
    status: "DRAFT" as any
  };

  const mockOrders = [
    { orderId: "order-1", documentNumber: "SO-001", status: "DRAFT" as any },
    { orderId: "order-2", documentNumber: "SO-002", status: "OPEN" as any }
  ];

  describe("setSalesOrderList", () => {
    it("should set sales order list", () => {
      const nextState = salesOrderReducer(
        initialState,
        setSalesOrderList(mockOrders as any)
      );
      expect(nextState.salesOrderList).toEqual(mockOrders);
    });

    it("should replace existing list", () => {
      const stateWithOrders = {
        salesOrderList: mockOrders as any,
        salesOrderDetail: null,
        salesOrderListMeta: null
      };
      const newOrders = [{ orderId: "order-3", documentNumber: "SO-003" }];
      const nextState = salesOrderReducer(
        stateWithOrders,
        setSalesOrderList(newOrders as any)
      );
      expect(nextState.salesOrderList).toEqual(newOrders);
    });
  });

  describe("setSalesOrderDetail", () => {
    it("should set sales order detail", () => {
      const nextState = salesOrderReducer(
        initialState,
        setSalesOrderDetail(mockOrder as any)
      );
      expect(nextState.salesOrderDetail).toEqual(mockOrder);
    });

    it("should set detail to null", () => {
      const stateWithDetail = {
        salesOrderList: [] as any,
        salesOrderDetail: mockOrder as any,
        salesOrderListMeta: null
      };
      const nextState = salesOrderReducer(
        stateWithDetail,
        setSalesOrderDetail(null)
      );
      expect(nextState.salesOrderDetail).toBeNull();
    });
  });

  describe("resetSalesOrderDetail", () => {
    it("should reset sales order detail to null", () => {
      const stateWithDetail = {
        salesOrderList: [] as any,
        salesOrderDetail: mockOrder as any,
        salesOrderListMeta: null
      };
      const nextState = salesOrderReducer(
        stateWithDetail,
        resetSalesOrderDetail()
      );
      expect(nextState.salesOrderDetail).toBeNull();
    });
  });

  describe("clearSalesOrderList", () => {
    it("should clear sales order list", () => {
      const stateWithOrders = {
        salesOrderList: mockOrders as any,
        salesOrderDetail: null,
        salesOrderListMeta: {
          totalCount: 2,
          totalPages: 1,
          page: 0,
          pageSize: 50
        }
      };
      const nextState = salesOrderReducer(
        stateWithOrders,
        clearSalesOrderList()
      );
      expect(nextState.salesOrderList).toEqual([]);
      expect(nextState.salesOrderListMeta).toBeNull();
    });
  });

  describe("updateSalesOrderInList", () => {
    it("should update existing order in list", () => {
      const stateWithOrders = {
        salesOrderList: mockOrders as any,
        salesOrderDetail: null,
        salesOrderListMeta: null
      };
      const updatedOrder = {
        orderId: "order-1",
        documentNumber: "SO-001",
        status: "COMPLETED" as any
      };
      const nextState = salesOrderReducer(
        stateWithOrders,
        updateSalesOrderInList(updatedOrder as any)
      );
      expect(nextState.salesOrderList[0].status).toBe("COMPLETED");
    });

    it("should not modify list if order not found", () => {
      const stateWithOrders = {
        salesOrderList: mockOrders as any,
        salesOrderDetail: null,
        salesOrderListMeta: null
      };
      const updatedOrder = { orderId: "nonexistent", documentNumber: "SO-999" };
      const nextState = salesOrderReducer(
        stateWithOrders,
        updateSalesOrderInList(updatedOrder as any)
      );
      expect(nextState.salesOrderList).toEqual(mockOrders);
    });
  });
});
