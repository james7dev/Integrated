// GraphQL queries and mutations for Sales Orders
// TODO: Implement actual queries when backend API is available

export const getSalesOrderListQuery = `
  query GetSalesOrderList($input: GetSalesOrderListInput!) {
    getSalesOrderList(input: $input) {
      code
      message
      salesOrderList {
        id
        documentNumber
        customerId
        customerName
        status
        totalAmount
        currency
        expectedDeliveryDate
        createdAt
        updatedAt
      }
    }
  }
`;

export const getSalesOrderDetailQuery = `
  query GetSalesOrderDetail($input: GetSalesOrderDetailInput!) {
    getSalesOrderDetail(input: $input) {
      code
      message
      salesOrder {
        id
        documentNumber
        customerId
        customerName
        customerAddress
        status
        isOpen
        totalReservedItems
        totalSoldItems
        reservationExpiresAt
        lineItems {
          id
          productId
          productName
          quantity
          unitPrice
          totalPrice
          unit
          itemEntries {
            id
            productItemId
            quantity
            status
            scannedAt
            reservedAt
            soldAt
            voidedAt
          }
        }
        subtotal
        tax
        shippingCost
        totalAmount
        currency
        expectedDeliveryDate
        deliveryAddress
        terms
        sourceDocumentId
        linkedDocuments {
          documentId
          documentType
          relationship
        }
        createdAt
        updatedAt
        notes
      }
    }
  }
`;

export const createSalesOrderMutation = `
  mutation CreateSalesOrder($input: CreateSalesOrderInput!) {
    createSalesOrder(input: $input) {
      code
      message
      salesOrder {
        id
        documentNumber
        status
        createdAt
      }
    }
  }
`;

export const updateSalesOrderMutation = `
  mutation UpdateSalesOrder($input: UpdateSalesOrderInput!) {
    updateSalesOrder(input: $input) {
      code
      message
      salesOrder {
        id
        documentNumber
        status
        updatedAt
      }
    }
  }
`;
