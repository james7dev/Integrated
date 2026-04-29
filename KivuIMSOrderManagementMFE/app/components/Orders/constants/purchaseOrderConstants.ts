import { PurchaseOrderFormData } from "../types/purchaseOrder";

export const DefaultPurchaseOrderFormValues: PurchaseOrderFormData = {
  supplierId: "",
  expectedDeliveryDate: "",
  terms: "",
  tax: undefined,
  shippingCost: undefined,
  currency: "USD",
  notes: "",
  lineItems: []
};
