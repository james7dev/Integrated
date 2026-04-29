/* eslint-disable @typescript-eslint/no-explicit-any */

import invoiceReducer, {
  setInvoiceList,
  setInvoiceDetail,
  resetInvoiceDetail,
  setInvoicePaymentList,
  setInvoicePaymentDetail,
  resetInvoicePaymentDetail,
  InvoiceState
} from "../invoiceSlice";

describe("invoiceSlice", () => {
  const initialState: InvoiceState = {
    invoiceList: [],
    invoiceDetail: null,
    invoicePaymentList: [],
    invoicePaymentDetail: null
  };

  const mockInvoice = {
    id: "inv-1",
    invoiceNumber: "INV-001"
  };

  const mockInvoices = [
    { id: "inv-1", invoiceNumber: "INV-001" },
    { id: "inv-2", invoiceNumber: "INV-002" }
  ];

  const mockPayment = {
    id: "pay-1",
    amount: 100
  };

  const mockPayments = [
    { id: "pay-1", amount: 100 },
    { id: "pay-2", amount: 200 }
  ];

  describe("setInvoiceList", () => {
    it("should set invoice list", () => {
      const nextState = invoiceReducer(
        initialState,
        setInvoiceList(mockInvoices as any)
      );
      expect(nextState.invoiceList).toEqual(mockInvoices);
    });
  });

  describe("setInvoiceDetail", () => {
    it("should set invoice detail", () => {
      const nextState = invoiceReducer(
        initialState,
        setInvoiceDetail(mockInvoice as any)
      );
      expect(nextState.invoiceDetail).toEqual(mockInvoice);
    });

    it("should set detail to null", () => {
      const stateWithDetail = {
        ...initialState,
        invoiceDetail: mockInvoice as any
      };
      const nextState = invoiceReducer(stateWithDetail, setInvoiceDetail(null));
      expect(nextState.invoiceDetail).toBeNull();
    });
  });

  describe("resetInvoiceDetail", () => {
    it("should reset invoice detail to null", () => {
      const stateWithDetail = {
        ...initialState,
        invoiceDetail: mockInvoice as any
      };
      const nextState = invoiceReducer(stateWithDetail, resetInvoiceDetail());
      expect(nextState.invoiceDetail).toBeNull();
    });
  });

  describe("setInvoicePaymentList", () => {
    it("should set invoice payment list", () => {
      const nextState = invoiceReducer(
        initialState,
        setInvoicePaymentList(mockPayments as any)
      );
      expect(nextState.invoicePaymentList).toEqual(mockPayments);
    });
  });

  describe("setInvoicePaymentDetail", () => {
    it("should set invoice payment detail", () => {
      const nextState = invoiceReducer(
        initialState,
        setInvoicePaymentDetail(mockPayment as any)
      );
      expect(nextState.invoicePaymentDetail).toEqual(mockPayment);
    });

    it("should set payment detail to null", () => {
      const stateWithPayment = {
        ...initialState,
        invoicePaymentDetail: mockPayment as any
      };
      const nextState = invoiceReducer(
        stateWithPayment,
        setInvoicePaymentDetail(null)
      );
      expect(nextState.invoicePaymentDetail).toBeNull();
    });
  });

  describe("resetInvoicePaymentDetail", () => {
    it("should reset invoice payment detail to null", () => {
      const stateWithPayment = {
        ...initialState,
        invoicePaymentDetail: mockPayment as any
      };
      const nextState = invoiceReducer(
        stateWithPayment,
        resetInvoicePaymentDetail()
      );
      expect(nextState.invoicePaymentDetail).toBeNull();
    });
  });
});
