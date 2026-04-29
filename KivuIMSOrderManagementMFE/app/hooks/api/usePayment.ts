import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import {
  AlertBannerContext,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { useDispatch } from "react-redux";
import {
  setPaymentList,
  setPaymentDetail,
  addPayment
} from "../../store/slices/paymentSlice";
import { addReceipt } from "../../store/slices/receiptSlice";
import {
  listInvoicePaymentsByStoreQuery,
  getInvoicePaymentByIdQuery,
  recordPaymentMutation
} from "../../Graphql/querries/invoiceQuery";
import { Payment } from "../../components/Payment/types/payment";
import {
  OrderPayment,
  ListOrderPaymentsByStoreResponse,
  GetOrderPaymentByIdResponse,
  RecordPaymentInput,
  RecordPaymentResponse
} from "../../components/Invoice/types/invoice";
import { store } from "../../store/store";
import { FALLBACK_CURRENCY_CODE } from "../../constants/currency";
import {
  PaymentMethod,
  toOmsPaymentMethod
} from "../../components/Payment/enums/paymentMethod";
import { OrderStatus } from "../../components/Orders/enums/orderStatus";

function normalizePaymentMethod(method: string): PaymentMethod {
  if (method === "MOBILE_MONEY") return PaymentMethod.MOMO;
  if (method === "BANK_TRANSFER") return PaymentMethod.BANK_DEPOSIT;
  if ((Object.values(PaymentMethod) as string[]).includes(method)) {
    return method as PaymentMethod;
  }
  return PaymentMethod.CASH;
}

function companyCurrencyOrRwf(): string {
  return store.getState().company?.currencyCode ?? FALLBACK_CURRENCY_CODE;
}

/** Maps proxy `OrderPayment` to UI `Payment` (Redux payment slice). */
export function mapOrderPaymentToPayment(o: OrderPayment): Payment {
  return {
    id: o.paymentId,
    paymentNumber: o.paymentNumber ?? o.paymentId,
    documentNumber: o.invoiceNumber,
    invoiceId: o.invoiceId,
    amount: o.amount,
    paymentMethod: normalizePaymentMethod(o.paymentMethod),
    paymentDate: o.paymentDate,
    transactionReference: o.reference ?? undefined,
    currency: companyCurrencyOrRwf(),
    companyId: "",
    status: OrderStatus.COMPLETED,
    createdAt: o.createdAt,
    updatedAt: o.createdAt,
    createdBy: ""
  };
}

/**
 * useGetPaymentList
 * Fetch invoice payments for the current store (proxy: listInvoicePaymentsByStore).
 */
export const useGetPaymentList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation({
    mutationKey: ["listInvoicePaymentsByStore"],
    mutationFn: async () => {
      const response = await fetchGraphQL<
        ListOrderPaymentsByStoreResponse,
        Record<string, never>
      >(listInvoicePaymentsByStoreQuery, {}, setAlert);

      const { payments, code } = response.listInvoicePaymentsByStore;

      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        return [] as Payment[];
      }

      if (!payments) {
        return [] as Payment[];
      }

      return payments.map(mapOrderPaymentToPayment);
    },
    onSuccess: (list: Payment[]) => {
      dispatch(setPaymentList(list));
    }
  });
};

/**
 * useGetPaymentDetail
 * Get invoice payment by id (proxy: getInvoicePaymentById).
 */
export const useGetPaymentDetail = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation({
    mutationKey: ["getInvoicePaymentById"],
    mutationFn: async (input: { paymentId: string }) => {
      const response = await fetchGraphQL<
        GetOrderPaymentByIdResponse,
        { input: { paymentId: string } }
      >(getInvoicePaymentByIdQuery, { input }, setAlert);

      const { payment, code } = response.getInvoicePaymentById;

      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        return null;
      }

      if (!payment) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return null;
      }

      return mapOrderPaymentToPayment(payment);
    },
    onSuccess: (payment: Payment | null) => {
      if (payment) dispatch(setPaymentDetail(payment));
    }
  });
};

/**
 * useCreatePayment
 * Records a payment against an invoice (proxy: recordPayment).
 */
export const useCreatePayment = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation({
    mutationKey: ["recordPayment"],
    mutationFn: async (input: RecordPaymentInput) => {
      const apiInput = {
        invoiceId: input.invoiceId,
        amount: input.amount,
        paymentDate: input.paymentDate,
        reference: input.reference,
        paymentMethod: toOmsPaymentMethod(input.paymentMethod)
      };

      const response = await fetchGraphQL<
        RecordPaymentResponse,
        { input: typeof apiInput }
      >(recordPaymentMutation, { input: apiInput }, setAlert);

      const { code, invoice, receipt } = response.recordPayment;

      if (code !== API_RESPONSE_CODE.OK || !invoice?.payments?.length) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        return null;
      }

      if (receipt) {
        dispatch(addReceipt(receipt));
      }
      const last = invoice.payments[invoice.payments.length - 1];
      return mapOrderPaymentToPayment(last);
    },
    onSuccess: (payment: Payment | null) => {
      if (payment) dispatch(addPayment(payment));
    }
  });
};
