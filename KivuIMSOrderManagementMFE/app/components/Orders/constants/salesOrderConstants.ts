import { SalesOrderFormData } from "../types/salesOrder";

export const DefaultSalesOrderFormValues: SalesOrderFormData = {
  customerId: "",
  expectedDeliveryDate: "",
  terms: "",
  tax: undefined,
  shippingCost: undefined,
  currency: "USD",
  notes: "",
  lineItems: []
};
