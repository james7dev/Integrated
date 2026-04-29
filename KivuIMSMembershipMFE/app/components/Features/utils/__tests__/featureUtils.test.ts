import { FeatureCode } from "../../enums/featureEnums";
import { getFeatureDisplay } from "../featureUtils";

describe("featureUtils", () => {
  describe("getFeatureDisplay", () => {
    it("returns correct display for PRODUCT_MANAGEMENT", () => {
      const display = getFeatureDisplay(FeatureCode.PRODUCT_MANAGEMENT);
      expect(display.name).toBe("Product Management");
      expect(display.description).toBe(
        "Create and manage your product catalog",
      );
      expect(display.featureCode).toBe(FeatureCode.PRODUCT_MANAGEMENT);
    });

    it("returns correct display for ITEM_LEVEL_TRACKING", () => {
      const display = getFeatureDisplay(FeatureCode.ITEM_LEVEL_TRACKING);
      expect(display.name).toBe("Item Level Tracking");
      expect(display.description).toBe(
        "Track individual items with unique identifiers",
      );
      expect(display.featureCode).toBe(FeatureCode.ITEM_LEVEL_TRACKING);
    });

    it("returns correct display for QR_SCANNING", () => {
      const display = getFeatureDisplay(FeatureCode.QR_SCANNING);
      expect(display.name).toBe("QR Code Scanning");
      expect(display.description).toBe("Scan QR codes for quick item lookup");
      expect(display.featureCode).toBe(FeatureCode.QR_SCANNING);
    });

    it("returns correct display for REPORTING", () => {
      const display = getFeatureDisplay(FeatureCode.REPORTING);
      expect(display.name).toBe("Basic Reporting");
      expect(display.description).toBe("Generate sales and inventory reports");
      expect(display.featureCode).toBe(FeatureCode.REPORTING);
    });

    it("returns correct display for ADVANCED_ANALYTICS", () => {
      const display = getFeatureDisplay(FeatureCode.ADVANCED_ANALYTICS);
      expect(display.name).toBe("Advanced Analytics");
      expect(display.description).toBe(
        "Deep insights with advanced analytics dashboard",
      );
      expect(display.featureCode).toBe(FeatureCode.ADVANCED_ANALYTICS);
    });

    it("returns correct display for MULTI_STORE", () => {
      const display = getFeatureDisplay(FeatureCode.MULTI_STORE);
      expect(display.name).toBe("Multi-Store Support");
      expect(display.description).toBe("Manage multiple store locations");
      expect(display.featureCode).toBe(FeatureCode.MULTI_STORE);
    });

    it("returns fallback display for unknown feature", () => {
      const unknownCode = "UNKNOWN_FEATURE" as FeatureCode;
      const display = getFeatureDisplay(unknownCode);
      expect(display.featureCode).toBe(unknownCode);
      expect(display.name).toBe("UNKNOWN FEATURE");
    });
  });
});
