/* eslint-disable @typescript-eslint/no-explicit-any */

import paymentReducer, {
  setPaymentList,
  setPaymentDetail,
  resetPaymentDetail,
  addPayment,
  PaymentState
} from "../paymentSlice";

describe("paymentSlice", () => {
  const initialState: PaymentState = {
    paymentList: [],
    paymentDetail: undefined
  };

  const mockPayment = {
    id: "pay-1",
    amount: 100
  };

  const mockPayments = [
    { id: "pay-1", amount: 100 },
    { id: "pay-2", amount: 200 }
  ];

  describe("setPaymentList", () => {
    it("should set payment list", () => {
      const nextState = paymentReducer(
        initialState,
        setPaymentList(mockPayments as any)
      );
      expect(nextState.paymentList).toEqual(mockPayments);
    });
  });

  describe("setPaymentDetail", () => {
    it("should set payment detail", () => {
      const nextState = paymentReducer(
        initialState,
        setPaymentDetail(mockPayment as any)
      );
      expect(nextState.paymentDetail).toEqual(mockPayment);
    });
  });

  describe("resetPaymentDetail", () => {
    it("should reset payment detail to undefined", () => {
      const stateWithDetail = {
        paymentList: [] as any,
        paymentDetail: mockPayment as any
      };
      const nextState = paymentReducer(stateWithDetail, resetPaymentDetail());
      expect(nextState.paymentDetail).toBeUndefined();
    });
  });

  describe("addPayment", () => {
    it("should add payment to list", () => {
      const nextState = paymentReducer(
        initialState,
        addPayment(mockPayment as any)
      );
      expect(nextState.paymentList).toHaveLength(1);
      expect(nextState.paymentList[0]).toEqual(mockPayment);
    });

    it("should append to existing payments", () => {
      const stateWithPayments = {
        paymentList: mockPayments as any,
        paymentDetail: undefined
      };
      const newPayment = { id: "pay-3", amount: 300 };
      const nextState = paymentReducer(
        stateWithPayments,
        addPayment(newPayment as any)
      );
      expect(nextState.paymentList).toHaveLength(3);
    });
  });
});
