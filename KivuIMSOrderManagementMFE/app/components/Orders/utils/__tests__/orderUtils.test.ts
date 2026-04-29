import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getStatusColor,
  getOrderStatusColor,
  getOrderStatusTextColor,
  getPaymentStatusColor,
  calculateOrderTotal,
  generateDocumentNumber,
  canEditOrder,
  canCancelOrder,
  canCompleteOrder,
  getLinkedInvoice,
  canIssueInvoice,
  canRecordPayment,
  orderItemLineLabel
} from "../orderUtils";
import { OrderStatus } from "../../enums/orderStatus";
import type { Order, OrderItem } from "../../types/salesOrder";
import { PaymentStatus } from "../../../Payment/enums/paymentStatus";
import { InvoiceStatus } from "../../../Invoice/enums/invoice";
import { InvoiceDetail } from "../../../Invoice/types/invoice";
import { OrderLineItem } from "../../types/common";

const mockOrderWithValidItems: Order = {
  orderId: "order-123",
  orderNumber: "ORD-001",
  companyId: "company-1",
  storeId: "store-1",
  status: OrderStatus.OFFER_ACCEPTED,
  subtotalAmount: 100,
  taxAmount: 10,
  totalAmount: 110,
  customerId: null,
  items: [
    {
      itemId: "item-1",
      quantity: 1,
      unitPrice: 100,
      lineTotal: 100,
      detail: null
    }
  ],
  createdAt: "2024-01-01",
  updatedAt: "2024-01-01"
};

describe("orderUtils", () => {
  // ─── formatCurrency ──────────────────────────────────────────────────────────

  describe("formatCurrency", () => {
    it("formats amount with default USD currency", () => {
      expect(formatCurrency(1000)).toBe("$1,000.00");
    });

    it("formats amount with custom currency", () => {
      expect(formatCurrency(1000, "EUR")).toContain("1,000");
    });

    it("formats zero amount", () => {
      expect(formatCurrency(0)).toBe("$0.00");
    });

    it("formats negative amount", () => {
      expect(formatCurrency(-500)).toBe("-$500.00");
    });

    it("formats large amount", () => {
      expect(formatCurrency(1000000)).toBe("$1,000,000.00");
    });
  });

  // ─── formatDate ──────────────────────────────────────────────────────────────

  describe("formatDate", () => {
    it("formats valid date string", () => {
      const input = "2024-01-15T12:00:00";
      expect(formatDate(input)).toBe(new Date(input).toLocaleDateString());
    });

    it("formats ISO date string", () => {
      const result = formatDate("2024-12-25T10:30:00Z");
      expect(result).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/);
    });
  });

  // ─── formatDateTime ──────────────────────────────────────────────────────────

  describe("formatDateTime", () => {
    it("formats date and time string", () => {
      const result = formatDateTime("2024-01-15T10:30:00");
      expect(result).toMatch(/\d{1,2}\/\d{1,2}\/\d{4}/);
    });
  });

  // ─── getStatusColor ──────────────────────────────────────────────────────────

  describe("getStatusColor", () => {
    it("returns default for DRAFT status", () => {
      expect(getStatusColor(OrderStatus.DRAFT)).toBe("default");
    });

    it("returns info for OFFER_SUGGESTED status", () => {
      expect(getStatusColor(OrderStatus.OFFER_SUGGESTED)).toBe("info");
    });

    it("returns success for OFFER_ACCEPTED status", () => {
      expect(getStatusColor(OrderStatus.OFFER_ACCEPTED)).toBe("success");
    });

    it("returns warning for PENDING_PAYMENT status", () => {
      expect(getStatusColor(OrderStatus.PENDING_PAYMENT)).toBe("warning");
    });

    it("returns success for PAID status", () => {
      expect(getStatusColor(OrderStatus.PAID)).toBe("success");
    });

    it("returns success for COMPLETED status", () => {
      expect(getStatusColor(OrderStatus.COMPLETED)).toBe("success");
    });

    it("returns error for CANCELLED status", () => {
      expect(getStatusColor(OrderStatus.CANCELLED)).toBe("error");
    });

    it("returns default for unknown status", () => {
      expect(getStatusColor("UNKNOWN" as OrderStatus)).toBe("default");
    });
  });

  // ─── getOrderStatusColor ─────────────────────────────────────────────────────

  describe("getOrderStatusColor", () => {
    it("returns default for undefined status", () => {
      expect(getOrderStatusColor(undefined)).toBe("default");
    });

    it("returns success for COMPLETED status", () => {
      expect(getOrderStatusColor(OrderStatus.COMPLETED)).toBe("success");
    });

    it("returns success for OFFER_ACCEPTED status", () => {
      expect(getOrderStatusColor(OrderStatus.OFFER_ACCEPTED)).toBe("success");
    });

    it("returns success for PAID status", () => {
      expect(getOrderStatusColor(OrderStatus.PAID)).toBe("success");
    });

    it("returns error for CANCELLED status", () => {
      expect(getOrderStatusColor(OrderStatus.CANCELLED)).toBe("error");
    });

    it("returns warning for DRAFT status", () => {
      expect(getOrderStatusColor(OrderStatus.DRAFT)).toBe("warning");
    });

    it("returns warning for OFFER_SUGGESTED status", () => {
      expect(getOrderStatusColor(OrderStatus.OFFER_SUGGESTED)).toBe("warning");
    });

    it("returns warning for PENDING_PAYMENT status", () => {
      expect(getOrderStatusColor(OrderStatus.PENDING_PAYMENT)).toBe("warning");
    });

    it("returns default for unknown status", () => {
      expect(getOrderStatusColor("UNKNOWN" as OrderStatus)).toBe("default");
    });
  });

  // ─── getOrderStatusTextColor ─────────────────────────────────────────────────

  describe("getOrderStatusTextColor", () => {
    it("returns gray for DRAFT status", () => {
      expect(getOrderStatusTextColor(OrderStatus.DRAFT)).toBe("gray");
    });

    it("returns blue for OFFER_SUGGESTED status", () => {
      expect(getOrderStatusTextColor(OrderStatus.OFFER_SUGGESTED)).toBe("blue");
    });

    it("returns green for OFFER_ACCEPTED status", () => {
      expect(getOrderStatusTextColor(OrderStatus.OFFER_ACCEPTED)).toBe("green");
    });

    it("returns orange for PENDING_PAYMENT status", () => {
      expect(getOrderStatusTextColor(OrderStatus.PENDING_PAYMENT)).toBe(
        "orange"
      );
    });

    it("returns green for PAID status", () => {
      expect(getOrderStatusTextColor(OrderStatus.PAID)).toBe("green");
    });

    it("returns darkgreen for COMPLETED status", () => {
      expect(getOrderStatusTextColor(OrderStatus.COMPLETED)).toBe("darkgreen");
    });

    it("returns red for CANCELLED status", () => {
      expect(getOrderStatusTextColor(OrderStatus.CANCELLED)).toBe("red");
    });

    it("returns gray for unknown status", () => {
      expect(getOrderStatusTextColor("UNKNOWN" as OrderStatus)).toBe("gray");
    });
  });

  // ─── getPaymentStatusColor ───────────────────────────────────────────────────

  describe("getPaymentStatusColor", () => {
    it("returns success for PAID status", () => {
      expect(getPaymentStatusColor(PaymentStatus.PAID)).toBe("success");
    });

    it("returns warning for PARTIAL status", () => {
      expect(getPaymentStatusColor(PaymentStatus.PARTIAL)).toBe("warning");
    });

    it("returns error for UNPAID status", () => {
      expect(getPaymentStatusColor(PaymentStatus.UNPAID)).toBe("error");
    });

    it("returns default for unknown status", () => {
      expect(getPaymentStatusColor("UNKNOWN")).toBe("default");
    });
  });

  // ─── calculateOrderTotal ─────────────────────────────────────────────────────

  describe("calculateOrderTotal", () => {
    const mockLineItems: OrderLineItem[] = [
      {
        id: "1",
        productId: "p1",
        productName: "Product 1",
        itemEntries: [],
        totalPrice: 100,
        quantity: 1,
        unitPrice: 100
      },
      {
        id: "2",
        productId: "p2",
        productName: "Product 2",
        itemEntries: [],
        totalPrice: 200,
        quantity: 2,
        unitPrice: 100
      },
      {
        id: "3",
        productId: "p3",
        productName: "Product 3",
        itemEntries: [],
        totalPrice: 50,
        quantity: 1,
        unitPrice: 50
      }
    ];

    it("calculates subtotal without tax or shipping", () => {
      expect(calculateOrderTotal(mockLineItems)).toBe(350);
    });

    it("calculates total with tax", () => {
      expect(calculateOrderTotal(mockLineItems, 35)).toBe(385);
    });

    it("calculates total with shipping cost", () => {
      expect(calculateOrderTotal(mockLineItems, undefined, 25)).toBe(375);
    });

    it("calculates total with tax and shipping", () => {
      expect(calculateOrderTotal(mockLineItems, 35, 25)).toBe(410);
    });

    it("handles empty line items", () => {
      expect(calculateOrderTotal([])).toBe(0);
    });

    it("handles zero tax and shipping", () => {
      expect(calculateOrderTotal(mockLineItems, 0, 0)).toBe(350);
    });
  });

  // ─── generateDocumentNumber ──────────────────────────────────────────────────

  describe("generateDocumentNumber", () => {
    it("generates document number with padding", () => {
      expect(generateDocumentNumber("PO", 1)).toBe("PO-001");
    });

    it("generates document number with larger sequence", () => {
      expect(generateDocumentNumber("SO", 42)).toBe("SO-042");
    });

    it("generates document number with large sequence", () => {
      expect(generateDocumentNumber("INV", 1000)).toBe("INV-1000");
    });

    it("generates document number with zero sequence", () => {
      expect(generateDocumentNumber("PO", 0)).toBe("PO-000");
    });
  });

  // ─── canEditOrder ────────────────────────────────────────────────────────────

  describe("canEditOrder", () => {
    it("returns true for DRAFT status", () => {
      expect(canEditOrder(OrderStatus.DRAFT)).toBe(true);
    });

    it("returns true for OFFER_SUGGESTED status", () => {
      expect(canEditOrder(OrderStatus.OFFER_SUGGESTED)).toBe(true);
    });

    it("returns false for OFFER_ACCEPTED status", () => {
      expect(canEditOrder(OrderStatus.OFFER_ACCEPTED)).toBe(false);
    });

    it("returns false for PENDING_PAYMENT status", () => {
      expect(canEditOrder(OrderStatus.PENDING_PAYMENT)).toBe(false);
    });

    it("returns false for PAID status", () => {
      expect(canEditOrder(OrderStatus.PAID)).toBe(false);
    });

    it("returns false for COMPLETED status", () => {
      expect(canEditOrder(OrderStatus.COMPLETED)).toBe(false);
    });

    it("returns false for CANCELLED status", () => {
      expect(canEditOrder(OrderStatus.CANCELLED)).toBe(false);
    });
  });

  // ─── canCancelOrder ──────────────────────────────────────────────────────────

  describe("canCancelOrder", () => {
    it("returns true for DRAFT status", () => {
      expect(canCancelOrder(OrderStatus.DRAFT)).toBe(true);
    });

    it("returns true for OFFER_SUGGESTED status", () => {
      expect(canCancelOrder(OrderStatus.OFFER_SUGGESTED)).toBe(true);
    });

    it("returns true for PENDING_PAYMENT status", () => {
      expect(canCancelOrder(OrderStatus.PENDING_PAYMENT)).toBe(true);
    });

    it("returns true for OFFER_ACCEPTED status", () => {
      expect(canCancelOrder(OrderStatus.OFFER_ACCEPTED)).toBe(true);
    });

    it("returns true for PAID status (cancel hidden only after COMPLETED)", () => {
      expect(canCancelOrder(OrderStatus.PAID)).toBe(true);
    });

    it("returns false for COMPLETED status", () => {
      expect(canCancelOrder(OrderStatus.COMPLETED)).toBe(false);
    });

    it("returns false for CANCELLED status", () => {
      expect(canCancelOrder(OrderStatus.CANCELLED)).toBe(false);
    });
  });

  // ─── canCompleteOrder ────────────────────────────────────────────────────────

  describe("canCompleteOrder", () => {
    it("returns false for DRAFT status", () => {
      expect(canCompleteOrder(OrderStatus.DRAFT)).toBe(false);
    });

    it("returns false for OFFER_SUGGESTED status", () => {
      expect(canCompleteOrder(OrderStatus.OFFER_SUGGESTED)).toBe(false);
    });

    it("returns false for OFFER_ACCEPTED status", () => {
      expect(canCompleteOrder(OrderStatus.OFFER_ACCEPTED)).toBe(false);
    });

    it("returns false for PENDING_PAYMENT status", () => {
      expect(canCompleteOrder(OrderStatus.PENDING_PAYMENT)).toBe(false);
    });

    it("returns true for PAID status", () => {
      expect(canCompleteOrder(OrderStatus.PAID)).toBe(true);
    });

    it("returns false for COMPLETED status", () => {
      expect(canCompleteOrder(OrderStatus.COMPLETED)).toBe(false);
    });

    it("returns false for CANCELLED status", () => {
      expect(canCompleteOrder(OrderStatus.CANCELLED)).toBe(false);
    });
  });

  // ─── getLinkedInvoice ────────────────────────────────────────────────────────

  describe("getLinkedInvoice", () => {
    const mockInvoice = {
      invoiceId: "inv-1",
      orderId: "order-1",
      invoiceNumber: "INV-001",
      status: InvoiceStatus.UNPAID
    } as InvoiceDetail;

    it("returns the invoice when orderId matches", () => {
      expect(getLinkedInvoice(mockInvoice, "order-1")).toBe(mockInvoice);
    });

    it("returns null when orderId does not match", () => {
      expect(getLinkedInvoice(mockInvoice, "order-2")).toBeNull();
    });

    it("returns null when invoiceDetail is null", () => {
      expect(getLinkedInvoice(null, "order-1")).toBeNull();
    });

    it("returns null when invoiceDetail is undefined", () => {
      expect(getLinkedInvoice(undefined, "order-1")).toBeNull();
    });

    it("returns null when orderId is undefined", () => {
      expect(getLinkedInvoice(mockInvoice, undefined)).toBeNull();
    });
  });

  // ─── canIssueInvoice ─────────────────────────────────────────────────────────

  describe("canIssueInvoice", () => {
    it("returns true when no linked invoice and status is OFFER_ACCEPTED", () => {
      expect(
        canIssueInvoice(
          null,
          OrderStatus.OFFER_ACCEPTED,
          mockOrderWithValidItems
        )
      ).toBe(true);
    });

    it("returns false when no linked invoice and status is PENDING_PAYMENT", () => {
      expect(
        canIssueInvoice(
          null,
          OrderStatus.PENDING_PAYMENT,
          mockOrderWithValidItems
        )
      ).toBe(false);
    });

    it("returns false when no linked invoice and status is COMPLETED", () => {
      expect(
        canIssueInvoice(null, OrderStatus.COMPLETED, mockOrderWithValidItems)
      ).toBe(false);
    });

    it("returns false when a linked invoice exists", () => {
      const mockInvoice = { invoiceId: "inv-1" } as InvoiceDetail;
      expect(
        canIssueInvoice(
          mockInvoice,
          OrderStatus.OFFER_ACCEPTED,
          mockOrderWithValidItems
        )
      ).toBe(false);
    });

    it("returns false when status is DRAFT", () => {
      expect(
        canIssueInvoice(null, OrderStatus.DRAFT, mockOrderWithValidItems)
      ).toBe(false);
    });

    it("returns false when status is OFFER_SUGGESTED", () => {
      expect(
        canIssueInvoice(
          null,
          OrderStatus.OFFER_SUGGESTED,
          mockOrderWithValidItems
        )
      ).toBe(false);
    });

    it("returns false when status is PAID", () => {
      expect(
        canIssueInvoice(null, OrderStatus.PAID, mockOrderWithValidItems)
      ).toBe(false);
    });

    it("returns false when status is CANCELLED", () => {
      expect(
        canIssueInvoice(null, OrderStatus.CANCELLED, mockOrderWithValidItems)
      ).toBe(false);
    });

    it("returns false when status is undefined", () => {
      expect(canIssueInvoice(null, undefined, mockOrderWithValidItems)).toBe(
        false
      );
    });
  });

  // ─── canRecordPayment ────────────────────────────────────────────────────────

  describe("canRecordPayment", () => {
    it("returns true when invoice status is UNPAID", () => {
      const mockInvoice = {
        invoiceId: "inv-1",
        status: InvoiceStatus.UNPAID
      } as InvoiceDetail;
      expect(canRecordPayment(mockInvoice)).toBe(true);
    });

    it("returns true when invoice status is PARTIAL_PAID", () => {
      const mockInvoice = {
        invoiceId: "inv-1",
        status: InvoiceStatus.PARTIAL_PAID
      } as InvoiceDetail;
      expect(canRecordPayment(mockInvoice)).toBe(true);
    });

    it("returns false when invoice status is PAID", () => {
      const mockInvoice = {
        invoiceId: "inv-1",
        status: InvoiceStatus.PAID
      } as InvoiceDetail;
      expect(canRecordPayment(mockInvoice)).toBe(false);
    });

    it("returns false when linkedInvoice is null", () => {
      expect(canRecordPayment(null)).toBe(false);
    });

    it("returns false when linkedInvoice is undefined", () => {
      expect(canRecordPayment(undefined)).toBe(false);
    });
  });

  describe("orderItemLineLabel", () => {
    const base: OrderItem = {
      itemId: "PITEM-1",
      quantity: 1,
      unitPrice: 10,
      lineTotal: 10,
      detail: null
    };

    it("prefers top-level variationName", () => {
      expect(orderItemLineLabel({ ...base, variationName: "Large" })).toBe(
        "Large"
      );
    });

    it("uses detail.variationName when top-level missing", () => {
      expect(
        orderItemLineLabel({
          ...base,
          detail: {
            productItemId: "PITEM-1",
            productName: null,
            variationName: "Blue",
            unit: null
          }
        })
      ).toBe("Blue");
    });

    it("uses detail.productName when no variation", () => {
      expect(
        orderItemLineLabel({
          ...base,
          detail: {
            productItemId: "PITEM-1",
            productName: "Shoe",
            variationName: null,
            unit: null
          }
        })
      ).toBe("Shoe");
    });

    it("uses fetched product name when order payload has no label", () => {
      expect(orderItemLineLabel(base, "From inventory")).toBe("From inventory");
    });

    it("falls back to itemId", () => {
      expect(orderItemLineLabel(base)).toBe("PITEM-1");
    });
  });
});
