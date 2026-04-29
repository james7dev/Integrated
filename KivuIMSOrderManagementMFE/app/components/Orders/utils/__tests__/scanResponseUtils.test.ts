import {
  resolvePostScanFlow,
  normalizeSellingMode
} from "../scanResponseUtils";
import { ScanType, SellingMode } from "../../enums/orderStatus";

describe("scanResponseUtils", () => {
  describe("normalizeSellingMode", () => {
    it("uppercases and trims", () => {
      expect(normalizeSellingMode("  unit_based  ")).toBe(
        SellingMode.UNIT_BASED
      );
    });
    it("handles null/undefined", () => {
      expect(normalizeSellingMode(undefined)).toBe("");
    });
  });

  describe("resolvePostScanFlow", () => {
    it("refetches on ITEM_ADDED regardless of sellingMode", () => {
      expect(
        resolvePostScanFlow({
          type: ScanType.ITEM_ADDED,
          sellingMode: SellingMode.UNIT_BASED
        })
      ).toEqual({ action: "refetch" });
    });

    it("opens quantity modal from type alone", () => {
      expect(
        resolvePostScanFlow({
          type: ScanType.QUANTITY_REQUIRED,
          sellingMode: ""
        })
      ).toEqual({ action: "quantity_modal" });
    });

    it("opens quantity modal from UNIT_BASED when type omitted", () => {
      expect(
        resolvePostScanFlow({
          sellingMode: SellingMode.UNIT_BASED
        })
      ).toEqual({ action: "quantity_modal" });
    });

    it("opens measurement modal from MEASURED when type omitted", () => {
      expect(
        resolvePostScanFlow({
          sellingMode: SellingMode.MEASURED
        })
      ).toEqual({ action: "measurement_modal" });
    });

    it("measurement wins over QUANTITY_REQUIRED when sellingMode is MEASURED", () => {
      expect(
        resolvePostScanFlow({
          type: ScanType.QUANTITY_REQUIRED,
          sellingMode: SellingMode.MEASURED
        })
      ).toEqual({ action: "measurement_modal" });
    });

    it("refetches for SINGLE_ITEM when no modal is required", () => {
      expect(
        resolvePostScanFlow({
          sellingMode: SellingMode.SINGLE_ITEM
        })
      ).toEqual({ action: "refetch" });
    });

    it("noop when type and mode give no instruction", () => {
      expect(resolvePostScanFlow({})).toEqual({ action: "noop" });
    });
  });
});
