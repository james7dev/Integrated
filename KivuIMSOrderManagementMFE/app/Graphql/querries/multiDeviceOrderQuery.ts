// GraphQL queries and mutations for Multi-Device Flow & Reservation System
// TODO: Implement actual queries when backend API is available

// Note: QR codes are generated client-side from orderId
// QR code contains URL: /orders/{orderType}/{orderId}
// No mutation needed - QR code generation is client-side using a QR code library

export const openOrderViaQRCodeQuery = `
  query OpenOrderViaQRCode($input: OpenOrderViaQRCodeInput!) {
    openOrderViaQRCode(input: $input) {
      code
      message
      order {
        id
        documentNumber
        status
        isOpen
        totalReservedItems
        lineItems {
          id
          productId
          productName
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
            scannedAt
          }
        }
      }
    }
  }
`;

/**
 * Order scan / confirm: use `app/Graphql/querries/salesOrderQuery.ts`
 * (`scanOrderItem`, `confirmOrderItem`) — matches proxy `ScanOrderItemInput` (orderId + productItemId).
 */

export const voidItemFromOrderMutation = `
  mutation VoidItemFromOrder($input: VoidItemFromOrderInput!) {
    voidItemFromOrder(input: $input) {
      code
      message
      order {
        id
        totalReservedItems
        lineItems {
          id
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
            voidedAt
          }
        }
      }
      itemUpdate {
        itemId
        previousStatus
        newStatus
        remainingQuantity
      }
    }
  }
`;

export const completeOrderMutation = `
  mutation CompleteOrder($input: CompleteOrderInput!) {
    completeOrder(input: $input) {
      code
      message
      order {
        id
        status
        totalSoldItems
        lineItems {
          id
          itemEntries {
            id
            productItemId
            quantity
            status
            soldAt
          }
        }
      }
      inventoryUpdates {
        itemId
        previousStatus
        newStatus
      }
    }
  }
`;

export const cancelOrderMutation = `
  mutation CancelOrder($input: CancelOrderInput!) {
    cancelOrder(input: $input) {
      code
      message
      order {
        id
        status
      }
      inventoryUpdates {
        itemId
        previousStatus
        newStatus
      }
    }
  }
`;

export const subscribeToOrderUpdatesSubscription = `
  subscription SubscribeToOrderUpdates($orderId: String!) {
    orderUpdates(orderId: $orderId) {
      orderId
      updateType
      order {
        id
        status
        lineItems {
          id
          quantity
          itemEntries {
            id
            productItemId
            quantity
            status
          }
        }
        totalReservedItems
      }
      timestamp
    }
  }
`;
