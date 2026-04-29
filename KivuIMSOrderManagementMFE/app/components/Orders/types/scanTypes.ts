/**
 * Scan response types for POS barcode flow.
 * Backend returns ITEM_ADDED, QUANTITY_REQUIRED, or MEASUREMENT_REQUIRED.
 */
export type ScanResultType =
  | "ITEM_ADDED"
  | "QUANTITY_REQUIRED"
  | "MEASUREMENT_REQUIRED";
