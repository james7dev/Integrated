/**
 * GraphQL queries and mutations for Receipts
 */

export const getReceiptListQuery = `
  query GetReceiptList($input: GetReceiptListInput!) {
    getReceiptList(input: $input) {
      code
      message
      receiptList {
        id
        receiptNumber
        documentNumber
        paymentId
        invoiceId
        amount
        paymentMethod
        issuedDate
        currency
        companyId
        storeId
        status
        createdAt
        updatedAt
        createdBy
      }
    }
  }
`;

export const getReceiptDetailQuery = `
  query GetReceiptDetail($input: GetReceiptDetailInput!) {
    getReceiptDetail(input: $input) {
      code
      message
      receipt {
        id
        receiptNumber
        documentNumber
        paymentId
        invoiceId
        amount
        paymentMethod
        issuedDate
        currency
        companyId
        storeId
        status
        createdAt
        updatedAt
        createdBy
      }
    }
  }
`;

export const createReceiptMutation = `
  mutation CreateReceipt($input: CreateReceiptInput!) {
    createReceipt(input: $input) {
      code
      message
      receipt {
        id
        receiptNumber
        documentNumber
        paymentId
        invoiceId
        amount
        paymentMethod
        issuedDate
        currency
        companyId
        storeId
        status
        createdAt
        updatedAt
        createdBy
      }
    }
  }
`;
