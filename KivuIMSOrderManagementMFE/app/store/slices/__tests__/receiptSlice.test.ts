/* eslint-disable @typescript-eslint/no-explicit-any */
import receiptReducer, {
  setReceiptList,
  setReceiptDetail,
  addReceipt,
  resetReceiptDetail,
  ReceiptState
} from "../receiptSlice";

describe("receiptSlice", () => {
  const initialState: ReceiptState = {
    receiptList: [],
    receiptDetail: null
  };

  const mockReceipt = {
    id: "receipt-1",
    receiptNumber: "RCP-001"
  };

  const mockReceipts = [
    { id: "receipt-1", receiptNumber: "RCP-001" },
    { id: "receipt-2", receiptNumber: "RCP-002" }
  ];

  describe("setReceiptList", () => {
    it("should set receipt list", () => {
      const nextState = receiptReducer(
        initialState,
        setReceiptList(mockReceipts as any)
      );
      expect(nextState.receiptList).toEqual(mockReceipts);
    });
  });

  describe("setReceiptDetail", () => {
    it("should set receipt detail", () => {
      const nextState = receiptReducer(
        initialState,
        setReceiptDetail(mockReceipt as any)
      );
      expect(nextState.receiptDetail).toEqual(mockReceipt);
    });

    it("should set detail to null", () => {
      const stateWithDetail = {
        receiptList: [] as any,
        receiptDetail: mockReceipt as any
      };
      const nextState = receiptReducer(stateWithDetail, setReceiptDetail(null));
      expect(nextState.receiptDetail).toBeNull();
    });
  });

  describe("addReceipt", () => {
    it("should add a new receipt to the list", () => {
      const receipt = {
        receiptId: "RCP-001",
        paymentId: "PAY-001",
        invoiceId: "INV-001",
        invoiceNumber: "INV-001",
        orderId: "ORD-001",
        orderNumber: "ORD-001",
        amount: 100,
        paymentDate: "2024-01-01",
        reference: null,
        paymentMethod: "CASH",
        createdAt: "2024-01-01",
        status: "ACTIVE"
      };
      const nextState = receiptReducer(
        initialState,
        addReceipt(receipt as any)
      );
      expect(nextState.receiptList).toHaveLength(1);
      expect(nextState.receiptList[0].receiptId).toBe("RCP-001");
    });

    it("should not add duplicate receipt", () => {
      const receipt = {
        receiptId: "RCP-001",
        paymentId: "PAY-001",
        invoiceId: "INV-001",
        invoiceNumber: "INV-001",
        orderId: "ORD-001",
        orderNumber: "ORD-001",
        amount: 100,
        paymentDate: "2024-01-01",
        reference: null,
        paymentMethod: "CASH",
        createdAt: "2024-01-01",
        status: "ACTIVE"
      };
      const withOne = receiptReducer(initialState, addReceipt(receipt as any));
      const withDuplicate = receiptReducer(withOne, addReceipt(receipt as any));
      expect(withDuplicate.receiptList).toHaveLength(1);
    });
  });

  describe("resetReceiptDetail", () => {
    it("should reset receipt detail to null", () => {
      const stateWithDetail = {
        receiptList: [] as any,
        receiptDetail: mockReceipt as any
      };
      const nextState = receiptReducer(stateWithDetail, resetReceiptDetail());
      expect(nextState.receiptDetail).toBeNull();
    });
  });
});
