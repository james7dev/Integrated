import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE,
  sendSentryLog,
  captureSentryException,
  SENTRY_LOG_LEVEL,
  AlertBannerContext
} from "@kivunova/kivufrontendcommon";
import { RootState } from "../../store/store";
import {
  setReceiptList,
  setReceiptDetail
} from "../../store/slices/receiptSlice";
import {
  getReceiptByIdQuery,
  getReceiptByPaymentQuery,
  listReceiptsByInvoiceQuery,
  listReceiptsByOrderQuery,
  listReceiptsByStoreQuery,
  listReceiptsByCompanyQuery
} from "../../Graphql/querries/receiptQuery";

import {
  Receipt,
  GetReceiptResponse,
  ListReceiptsResponse,
  GetReceiptByIdInput,
  GetReceiptByPaymentInput,
  ListReceiptsByInvoiceInput,
  ListReceiptsByOrderInput
} from "../../components/Receipt/types/receipt";

// ─── Get Receipt ───────────────────────────────────────────────────────────────

/**
 * useGetReceiptById
 * Fetch a single receipt by its receiptId
 */
export const useGetReceiptById = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Receipt | null, Error, GetReceiptByIdInput>({
    mutationKey: ["getReceiptById"],
    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching receipt by id",
        userId,
        companyId,
        undefined,
        { receiptId: input.receiptId }
      );

      try {
        const response: GetReceiptResponse = await fetchGraphQL(
          getReceiptByIdQuery,
          { input },
          setAlert
        );
        const { receipt, code } = response.getReceiptById;

        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch receipt by id",
            userId,
            companyId,
            undefined,
            { apiCode: String(code), receiptId: input.receiptId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
          return null;
        }

        if (!receipt) {
          captureSentryException(
            "API returned OK but receipt object missing",
            new Error("API returned OK but receipt object missing"),
            userId,
            companyId,
            undefined,
            { receiptId: input.receiptId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return null;
        }

        dispatch(setReceiptDetail(receipt));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Receipt fetched by id successfully",
          userId,
          companyId,
          undefined,
          { receiptId: receipt.receiptId }
        );
        return receipt;
      } catch (error) {
        captureSentryException(
          "Failed to fetch receipt by id",
          error,
          userId,
          companyId,
          undefined,
          { receiptId: input.receiptId }
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return null;
      }
    }
  });
};

/**
 * useGetReceiptByPayment
 * Fetch the receipt generated for a specific payment
 */
export const useGetReceiptByPayment = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Receipt | null, Error, GetReceiptByPaymentInput>({
    mutationKey: ["getReceiptByPayment"],
    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching receipt by payment",
        userId,
        companyId,
        undefined,
        { paymentId: input.paymentId }
      );

      try {
        const response: GetReceiptResponse = await fetchGraphQL(
          getReceiptByPaymentQuery,
          { input },
          setAlert
        );
        const { receipt, code } = response.getReceiptByPayment;

        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch receipt by payment",
            userId,
            companyId,
            undefined,
            { apiCode: String(code), paymentId: input.paymentId }
          );
          // NOT_FOUND is expected when no receipt exists for this payment yet.
          if (code !== API_RESPONSE_CODE.NOT_FOUND) {
            setAlert({
              severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
              code: code as unknown as ALERT_BANNER_CODE
            });
          }
          return null;
        }

        if (!receipt) {
          captureSentryException(
            "API returned OK but receipt object missing",
            new Error("API returned OK but receipt object missing"),
            userId,
            companyId,
            undefined,
            { paymentId: input.paymentId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return null;
        }

        dispatch(setReceiptDetail(receipt));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Receipt fetched by payment successfully",
          userId,
          companyId,
          undefined,
          { receiptId: receipt.receiptId, paymentId: input.paymentId }
        );
        return receipt;
      } catch (error) {
        captureSentryException(
          "Failed to fetch receipt by payment",
          error,
          userId,
          companyId,
          undefined,
          { paymentId: input.paymentId }
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return null;
      }
    }
  });
};

// ─── List Receipts ─────────────────────────────────────────────────────────────

/**
 * useListReceiptsByInvoice
 * Fetch all receipts associated with a specific invoice
 */
export const useListReceiptsByInvoice = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Receipt[], Error, ListReceiptsByInvoiceInput>({
    mutationKey: ["listReceiptsByInvoice"],
    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching receipts by invoice",
        userId,
        companyId,
        undefined,
        { invoiceId: input.invoiceId }
      );

      try {
        const response: ListReceiptsResponse = await fetchGraphQL(
          listReceiptsByInvoiceQuery,
          { input },
          setAlert
        );
        const { receipts, code } = response.listReceiptsByInvoice;

        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch receipts by invoice",
            userId,
            companyId,
            undefined,
            { apiCode: String(code), invoiceId: input.invoiceId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
          return [];
        }

        if (!receipts) {
          captureSentryException(
            "API returned OK but receipts array missing",
            new Error("API returned OK but receipts array missing"),
            userId,
            companyId,
            undefined,
            { invoiceId: input.invoiceId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return [];
        }

        dispatch(setReceiptList(receipts));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Receipts by invoice fetched successfully",
          userId,
          companyId,
          undefined,
          { invoiceId: input.invoiceId, receiptCount: receipts.length }
        );
        return receipts;
      } catch (error) {
        captureSentryException(
          "Failed to fetch receipts by invoice",
          error,
          userId,
          companyId,
          undefined,
          { invoiceId: input.invoiceId }
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return [];
      }
    }
  });
};

/**
 * useListReceiptsByOrder
 * Fetch all receipts associated with a specific order
 */
export const useListReceiptsByOrder = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Receipt[], Error, ListReceiptsByOrderInput>({
    mutationKey: ["listReceiptsByOrder"],
    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching receipts by order",
        userId,
        companyId,
        undefined,
        { orderId: input.orderId }
      );

      try {
        const response: ListReceiptsResponse = await fetchGraphQL(
          listReceiptsByOrderQuery,
          { input },
          setAlert
        );
        const { receipts, code } = response.listReceiptsByOrder;

        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch receipts by order",
            userId,
            companyId,
            undefined,
            { apiCode: String(code), orderId: input.orderId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
          return [];
        }

        if (!receipts) {
          captureSentryException(
            "API returned OK but receipts array missing",
            new Error("API returned OK but receipts array missing"),
            userId,
            companyId,
            undefined,
            { orderId: input.orderId }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return [];
        }

        dispatch(setReceiptList(receipts));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Receipts by order fetched successfully",
          userId,
          companyId,
          undefined,
          { orderId: input.orderId, receiptCount: receipts.length }
        );
        return receipts;
      } catch (error) {
        captureSentryException(
          "Failed to fetch receipts by order",
          error,
          userId,
          companyId,
          undefined,
          { orderId: input.orderId }
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return [];
      }
    }
  });
};

/**
 * useListReceiptsByStore
 * Fetch all receipts scoped to the current store
 */
export const useListReceiptsByStore = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Receipt[], Error, void>({
    mutationKey: ["listReceiptsByStore"],
    mutationFn: async () => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching store receipts",
        userId,
        companyId,
        storeId,
        { action: "list-receipts-by-store" }
      );

      try {
        const response: ListReceiptsResponse = await fetchGraphQL(
          listReceiptsByStoreQuery,
          {},
          setAlert
        );
        const { receipts, code } = response.listReceiptsByStore;

        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch store receipts",
            userId,
            companyId,
            storeId,
            { apiCode: String(code) }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
          return [];
        }

        if (!receipts) {
          captureSentryException(
            "API returned OK but store receipts array missing",
            new Error("API returned OK but store receipts array missing"),
            userId,
            companyId,
            storeId
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return [];
        }

        dispatch(setReceiptList(receipts));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Store receipts fetched successfully",
          userId,
          companyId,
          storeId,
          { receiptCount: receipts.length }
        );
        return receipts;
      } catch (error) {
        captureSentryException(
          "Failed to fetch store receipts",
          error,
          userId,
          companyId,
          storeId
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return [];
      }
    }
  });
};

/**
 * useListReceiptsByCompany
 * Fetch all receipts across the entire company
 */
export const useListReceiptsByCompany = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Receipt[], Error, void>({
    mutationKey: ["listReceiptsByCompany"],
    mutationFn: async () => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching company receipts",
        userId,
        companyId,
        undefined,
        { action: "list-receipts-by-company" }
      );

      try {
        const response: ListReceiptsResponse = await fetchGraphQL(
          listReceiptsByCompanyQuery,
          {},
          setAlert
        );
        const { receipts, code } = response.listReceiptsByCompany;

        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch company receipts",
            userId,
            companyId,
            undefined,
            { apiCode: String(code) }
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
          return [];
        }

        if (!receipts) {
          captureSentryException(
            "API returned OK but company receipts array missing",
            new Error("API returned OK but company receipts array missing"),
            userId,
            companyId,
            undefined
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return [];
        }

        dispatch(setReceiptList(receipts));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Company receipts fetched successfully",
          userId,
          companyId,
          undefined,
          { receiptCount: receipts.length }
        );
        return receipts;
      } catch (error) {
        captureSentryException(
          "Failed to fetch company receipts",
          error,
          userId,
          companyId,
          undefined
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return [];
      }
    }
  });
};
