// GraphQL queries and mutations for Invoices
// TODO: Implement actual queries when backend API is available

export const getInvoiceListQuery = `
  query GetInvoiceList($input: GetInvoiceListInput!) {
    getInvoiceList(input: $input) {
      code
      message
      invoiceList {
        id
        invoiceNumber
        orderId
        orderType
        customerName
        totalAmount
        amountPaid
        amountDue
        paymentStatus
        issueDate
        dueDate
        createdAt
      }
    }
  }
`;

export const getInvoiceDetailQuery = `
  query GetInvoiceDetail($input: GetInvoiceDetailInput!) {
    getInvoiceDetail(input: $input) {
      code
      message
      invoice {
        id
        invoiceNumber
        orderId
        orderType
        customerId
        customerName
        customerAddress
        billingAddress
        issueDate
        dueDate
        lineItems {
          id
          productId
          productName
          quantity
          unitPrice
          totalPrice
        }
        subtotal
        tax
        shippingCost
        totalAmount
        amountPaid
        amountDue
        currency
        paymentStatus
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

export const createInvoiceFromOrderMutation = `
  mutation CreateInvoiceFromOrder($input: CreateInvoiceFromOrderInput!) {
    createInvoiceFromOrder(input: $input) {
      code
      message
      invoice {
        id
        invoiceNumber
        orderId
        orderType
        totalAmount
        paymentStatus
        createdAt
      }
    }
  }
`;
