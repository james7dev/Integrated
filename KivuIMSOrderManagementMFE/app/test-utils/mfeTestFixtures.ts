/**
 * Test-only fixtures for Order Management MFE. Do not import from app/runtime code.
 */
import { Payment } from "../components/Payment/types/payment";
import { PaymentMethod } from "../components/Payment/enums/paymentMethod";
import { OrderStatus } from "../components/Orders/enums/orderStatus";
import { Receipt, ReceiptStatus } from "../components/Receipt/types/receipt";
import { Invoice, OrderPayment } from "../components/Invoice/types/invoice";
import { InvoiceStatus } from "../components/Invoice/enums/invoice";
import { PurchaseOrder } from "../components/Orders/types/purchaseOrder";

const paymentBase = (i: number): Payment => {
  const n = String(i + 1).padStart(3, "0");
  return {
    id: `PAY-${n}`,
    paymentNumber: `PAY-${n}`,
    documentNumber: `PAY-${n}`,
    invoiceId: `INV-${n}`,
    amount: 100 + i,
    paymentMethod: PaymentMethod.CASH,
    paymentDate: "2024-01-16T10:30:00Z",
    transactionReference: i === 0 ? "TXN-001234" : `TXN-${n}`,
    notes: i === 0 ? "Test payment note" : undefined,
    currency: "USD",
    companyId: "COMP-001",
    storeId: "STORE-001",
    status: OrderStatus.COMPLETED,
    createdAt: "2024-01-16T10:30:00Z",
    updatedAt: "2024-01-16T10:30:00Z",
    createdBy: "USER-001"
  };
};

/** Enough rows for PaymentList pagination / view-button tests (page size 10). */
export const TEST_PAYMENTS: Payment[] = Array.from({ length: 12 }, (_, i) =>
  paymentBase(i)
);

const invoicePayments: OrderPayment[] = [
  {
    paymentId: "PAY-001",
    invoiceId: "INV-002",
    invoiceNumber: "INV-002",
    amount: 275.0,
    paymentDate: "2024-01-22T10:00:00Z",
    reference: "TXN-REF-001",
    paymentMethod: "BANK_TRANSFER",
    createdAt: "2024-01-22T10:00:00Z"
  },
  {
    paymentId: "PAY-002",
    invoiceId: "INV-003",
    invoiceNumber: "INV-003",
    amount: 150.0,
    paymentDate: "2024-01-28T10:00:00Z",
    reference: null,
    paymentMethod: "CASH",
    createdAt: "2024-01-28T10:00:00Z"
  }
];

export const TEST_INVOICES: Invoice[] = [
  {
    invoiceId: "INV-001",
    invoiceNumber: "INV-001",
    orderId: "PO-001",
    orderNumber: "PO-001",
    companyId: "COMP-001",
    storeId: "STORE-001",
    customerId: "CUST-001",
    subtotalAmount: 250.0,
    taxAmount: 25.0,
    totalAmount: 285.0,
    paidAmount: 0,
    remainingAmount: 285.0,
    status: InvoiceStatus.UNPAID,
    issueDate: "2024-01-15",
    createdAt: "2024-01-15T10:00:00Z",
    payments: []
  },
  {
    invoiceId: "INV-002",
    invoiceNumber: "INV-002",
    orderId: "SO-001",
    orderNumber: "SO-001",
    companyId: "COMP-001",
    storeId: "STORE-001",
    customerId: "CUST-001",
    subtotalAmount: 250.0,
    taxAmount: 25.0,
    totalAmount: 275.0,
    paidAmount: 275.0,
    remainingAmount: 0,
    status: InvoiceStatus.PAID,
    issueDate: "2024-01-20",
    createdAt: "2024-01-20T10:00:00Z",
    payments: [invoicePayments[0]]
  },
  {
    invoiceId: "INV-003",
    invoiceNumber: "INV-003",
    orderId: "PO-002",
    orderNumber: "PO-002",
    companyId: "COMP-001",
    storeId: "STORE-001",
    customerId: "CUST-002",
    subtotalAmount: 300.0,
    taxAmount: 30.0,
    totalAmount: 330.0,
    paidAmount: 150.0,
    remainingAmount: 180.0,
    status: InvoiceStatus.PARTIAL_PAID,
    issueDate: "2024-01-25",
    createdAt: "2024-01-25T10:00:00Z",
    payments: [invoicePayments[1]]
  }
];

export const TEST_RECEIPTS: Receipt[] = [
  {
    receiptId: "RCP-001",
    paymentId: "PAY-001",
    invoiceId: "INV-001",
    invoiceNumber: "INV-2024-001",
    orderId: "ORD-001",
    orderNumber: "ORD-001",
    amount: 285,
    paymentDate: "2024-01-15T00:00:00Z",
    reference: "",
    paymentMethod: "CASH",
    createdAt: "2024-01-16T00:00:00Z",
    status: ReceiptStatus.ACTIVE
  },
  {
    receiptId: "RCP-002",
    paymentId: "PAY-002",
    invoiceId: "INV-002",
    invoiceNumber: "INV-2024-002",
    orderId: "ORD-002",
    orderNumber: "ORD-002",
    amount: 275,
    paymentDate: "2024-01-20T00:00:00Z",
    reference: "",
    paymentMethod: "BANK_DEPOSIT",
    createdAt: "2024-01-20T00:00:00Z",
    status: ReceiptStatus.ACTIVE
  },
  {
    receiptId: "RCP-003",
    paymentId: "PAY-003",
    invoiceId: "INV-003",
    invoiceNumber: "INV-2024-003",
    orderId: "ORD-003",
    orderNumber: "ORD-003",
    amount: 150,
    paymentDate: "2024-01-26T00:00:00Z",
    reference: "",
    paymentMethod: "MOMO",
    createdAt: "2024-01-26T00:00:00Z",
    status: ReceiptStatus.ACTIVE
  },
  {
    receiptId: "RCP-004",
    paymentId: "PAY-004",
    invoiceId: "INV-003",
    invoiceNumber: "INV-2024-003",
    orderId: "ORD-003",
    orderNumber: "ORD-003",
    amount: 180,
    paymentDate: "2024-02-05T00:00:00Z",
    reference: "",
    paymentMethod: "MOMO",
    createdAt: "2024-02-05T00:00:00Z",
    status: ReceiptStatus.ACTIVE
  },
  {
    receiptId: "RCP-005",
    paymentId: "PAY-005",
    invoiceId: "INV-004",
    invoiceNumber: "INV-2024-004",
    orderId: "ORD-004",
    orderNumber: "ORD-004",
    amount: 1250,
    paymentDate: "2024-02-10T00:00:00Z",
    reference: "",
    paymentMethod: "BANK_DEPOSIT",
    createdAt: "2024-02-10T00:00:00Z",
    status: ReceiptStatus.ACTIVE
  },
  {
    receiptId: "RCP-006",
    paymentId: "PAY-006",
    invoiceId: "INV-005",
    invoiceNumber: "INV-2024-005",
    orderId: "ORD-005",
    orderNumber: "ORD-005",
    amount: 450,
    paymentDate: "2024-02-15T00:00:00Z",
    reference: "",
    paymentMethod: "MOMO",
    createdAt: "2024-02-15T00:00:00Z",
    status: ReceiptStatus.ACTIVE
  }
];

const poLineItemsDetail: PurchaseOrder["lineItems"] = [
  {
    id: "LI-001",
    productId: "PROD-001",
    productName: "BoomHigh Vape Cartridge",
    itemEntries: [],
    quantity: 50,
    unitPrice: 15.0,
    totalPrice: 750.0,
    unit: "UNIT"
  }
];

const addr = {
  street: "123 Supplier St",
  city: "New York",
  state: "NY",
  zipCode: "10001",
  country: "USA"
};

const storeAddr = {
  street: "456 Store Ave",
  city: "New York",
  state: "NY",
  zipCode: "10002",
  country: "USA"
};

export const TEST_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: "PO-001",
    documentNumber: "PO-001",
    companyId: "COMP-001",
    storeId: "STORE-001",
    status: OrderStatus.DRAFT,
    supplierId: "SUP-001",
    supplierName: "ABC Suppliers Inc.",
    supplierAddress: addr,
    expectedDeliveryDate: "2025-01-15",
    deliveryAddress: storeAddr,
    terms: "Net 30",
    lineItems: poLineItemsDetail,
    subtotal: 1000.0,
    tax: 90.0,
    shippingCost: 50.0,
    totalAmount: 1140.0,
    currency: "USD",
    isOpen: true,
    totalReservedItems: 0,
    totalSoldItems: 0,
    createdAt: "2025-01-05T10:00:00Z",
    updatedAt: "2025-01-05T10:00:00Z",
    createdBy: "user@example.com"
  },
  {
    id: "PO-002",
    documentNumber: "PO-002",
    companyId: "COMP-001",
    storeId: "STORE-001",
    status: OrderStatus.PENDING_PAYMENT,
    supplierId: "SUP-002",
    supplierName: "XYZ Trading Co.",
    supplierAddress: addr,
    expectedDeliveryDate: "2025-01-20",
    deliveryAddress: storeAddr,
    terms: "Net 15",
    lineItems: [],
    subtotal: 0,
    totalAmount: 0,
    currency: "USD",
    createdAt: "2025-01-08T14:30:00Z",
    updatedAt: "2025-01-08T14:30:00Z",
    createdBy: "user@example.com"
  },
  {
    id: "PO-003",
    documentNumber: "PO-003",
    companyId: "COMP-001",
    storeId: "STORE-001",
    status: OrderStatus.PAID,
    supplierId: "SUP-003",
    supplierName: "Global Supplies Ltd.",
    supplierAddress: addr,
    expectedDeliveryDate: "2025-01-25",
    deliveryAddress: storeAddr,
    terms: "Net 30",
    lineItems: [],
    subtotal: 0,
    totalAmount: 0,
    currency: "USD",
    createdAt: "2025-01-10T09:15:00Z",
    updatedAt: "2025-01-11T16:45:00Z",
    createdBy: "manager@example.com"
  },
  {
    id: "PO-004",
    documentNumber: "PO-004",
    companyId: "COMP-001",
    storeId: "STORE-001",
    status: OrderStatus.COMPLETED,
    supplierId: "SUP-001",
    supplierName: "ABC Suppliers Inc.",
    supplierAddress: addr,
    expectedDeliveryDate: "2024-12-20",
    deliveryAddress: storeAddr,
    terms: "Net 30",
    lineItems: [],
    subtotal: 0,
    totalAmount: 0,
    currency: "USD",
    createdAt: "2024-12-15T11:20:00Z",
    updatedAt: "2024-12-20T10:00:00Z",
    createdBy: "user@example.com"
  },
  {
    id: "PO-005",
    documentNumber: "PO-005",
    companyId: "COMP-001",
    storeId: "STORE-001",
    status: OrderStatus.CANCELLED,
    supplierId: "SUP-002",
    supplierName: "XYZ Trading Co.",
    supplierAddress: addr,
    expectedDeliveryDate: "2025-01-18",
    deliveryAddress: storeAddr,
    terms: "Net 15",
    lineItems: [],
    subtotal: 0,
    totalAmount: 0,
    currency: "USD",
    createdAt: "2025-01-12T08:00:00Z",
    updatedAt: "2025-01-13T15:30:00Z",
    createdBy: "user@example.com",
    notes: "Cancelled"
  }
];
