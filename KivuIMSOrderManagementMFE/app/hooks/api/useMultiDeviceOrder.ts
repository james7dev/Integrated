import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  openOrderViaQRCodeQuery,
  voidItemFromOrderMutation,
  completeOrderMutation,
  cancelOrderMutation
} from "../../Graphql/querries/multiDeviceOrderQuery";

/** Barcode scan + quantity confirm: same GraphQL as sales orders — see `salesOrderQuery.ts`. */
export {
  useScanOrderItem as useScanItemToOrder,
  useConfirmOrderItem as useConfirmItemToOrder
} from "./useSalesOrder";

// Note: QR code generation is done client-side using orderId
// No hook needed - use QR code library directly in OrderQRCodeDisplay component
// QR code URL format: /orders/{orderType}/{orderId}

/**
 * useOpenOrderViaQRCode
 * Open order by scanning its QR code
 */
export const useOpenOrderViaQRCode = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation({
    mutationKey: ["openOrderViaQRCode"],
    mutationFn: (input: { qrCodeData: string }) =>
      fetchGraphQL(openOrderViaQRCodeQuery, { input }, setAlert)
  });
};

/**
 * useVoidItemFromOrder
 * Void an item from an order (return to IN_STOCK)
 */
export const useVoidItemFromOrder = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation({
    mutationKey: ["voidItemFromOrder"],
    mutationFn: (input: { orderId: string; itemEntryId: string }) =>
      fetchGraphQL(voidItemFromOrderMutation, { input }, setAlert)
  });
};

/**
 * useCompleteOrder
 * Complete an order (mark all RESERVED items as SOLD)
 */
export const useCompleteOrder = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation({
    mutationKey: ["completeOrder"],
    mutationFn: (input: {
      orderId: string;
      orderType: "PURCHASE_ORDER" | "SALES_ORDER";
    }) => fetchGraphQL(completeOrderMutation, { input }, setAlert)
  });
};

/**
 * useCancelOrder
 * Cancel an order (return all RESERVED items to IN_STOCK)
 */
export const useCancelOrder = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation({
    mutationKey: ["cancelOrder"],
    mutationFn: (input: {
      orderId: string;
      orderType: "PURCHASE_ORDER" | "SALES_ORDER";
    }) => fetchGraphQL(cancelOrderMutation, { input }, setAlert)
  });
};

// TODO: Implement subscription hook for real-time updates
// export const useSubscribeToOrderUpdates = () => { ... }
