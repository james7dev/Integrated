// --- Order Queries ---

export const listOrdersQuery = `
  query ListOrders($input: ListOrdersInput) {
    listOrders(input: $input) {
      code
      totalCount
      totalPages
      page
      pageSize
      orders {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const listOrdersByStoreQuery = `
  query ListOrdersByStore($input: ListOrdersInput) {
    listOrdersByStore(input: $input) {
      code
      totalCount
      totalPages
      page
      pageSize
      orders {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const getOrderQuery = `
  query GetOrder($orderId: String!) {
    getOrder(orderId: $orderId) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const getOrderByPayloadQuery = `
  query GetOrderByPayload($input: GetOrderInput!) {
    getOrderByPayload(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

// --- Order Mutations ---

export const createOrderMutation = `
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

// Returns GetOrderResponse → { code, order }
export const addOrderItemMutation = `
  mutation AddOrderItem($input: AddOrderItemInput!) {
    addOrderItem(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

// Returns GetOrderResponse → { code, order }
export const updateOrderItemMutation = `
  mutation UpdateOrderItem($input: UpdateOrderItemInput!) {
    updateOrderItem(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

// Returns GetOrderResponse → { code, order }
export const removeOrderItemMutation = `
  mutation RemoveOrderItem($input: RemoveOrderItemInput!) {
    removeOrderItem(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const scanOrderItemMutation = `
  mutation ScanOrderItem($input: ScanOrderItemInput!) {
    scanOrderItem(input: $input) {
      code
      scan {
        type
        sellingMode
        orderLine {
          orderLineId
          productName
          variationName
          quantity
          unitPrice
          subtotal
          productItemId
        }
        subtotalAmount
        taxAmount
        totalAmount
        productItemId
        productName
        variationName
        unit
        remainingQuantity
        measureType
      }
    }
  }
`;

export const confirmOrderItemMutation = `
  mutation ConfirmOrderItem($input: ConfirmOrderItemInput!) {
    confirmOrderItem(input: $input) {
      code
      scan {
        type
        sellingMode
        orderLine {
          orderLineId
          productName
          variationName
          quantity
          unitPrice
          subtotal
          productItemId
        }
        subtotalAmount
        taxAmount
        totalAmount
        productItemId
        productName
        variationName
        unit
        remainingQuantity
        measureType
      }
    }
  }
`;

export const cancelOrderMutation = `
  mutation CancelOrder($input: CancelOrderInput!) {
    cancelOrder(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const acceptOfferMutation = `
  mutation AcceptOffer($input: AcceptOfferInput!) {
    acceptOffer(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

/** Sales order status changes (e.g. DRAFT → OFFER_ACCEPTED via `updateOrderStatus`). */
export const updateOrderStatusMutation = `
  mutation UpdateSalesOrderStatus($input: UpdateOrderStatusInput!) {
    updateOrderStatus(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const completeOrderMutation = `
  mutation CompleteOrder($input: CompleteOrderInput!) {
    completeOrder(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;

export const updateOrderCustomerMutation = `
  mutation UpdateOrderCustomer($input: UpdateOrderCustomerInput!) {
    updateOrderCustomer(input: $input) {
      code
      order {
        orderId
        orderNumber
        companyId
        storeId
        status
        subtotalAmount
        taxAmount
        totalAmount
        customerId
        items {
          itemId
          quantity
          unitPrice
          lineTotal
          variationName
          detail {
            productItemId
            productName
            variationName
            unit
          }
        }
        createdAt
        updatedAt
        reservationExpiresAt
        updatedBy
      }
    }
  }
`;
