import { FeatureCode } from "../enums/featureEnums";

export interface FeatureDisplay {
  featureCode: FeatureCode;
  name: string;
  description?: string;
}

export const FEATURE_DISPLAY_MAP: Record<FeatureCode, FeatureDisplay> = {
  [FeatureCode.PRODUCT_MANAGEMENT]: {
    featureCode: FeatureCode.PRODUCT_MANAGEMENT,
    name: "Product Management",
    description: "Create and manage your product catalog",
  },
  [FeatureCode.ITEM_LEVEL_TRACKING]: {
    featureCode: FeatureCode.ITEM_LEVEL_TRACKING,
    name: "Item Level Tracking",
    description: "Track individual items with unique identifiers",
  },
  [FeatureCode.QR_SCANNING]: {
    featureCode: FeatureCode.QR_SCANNING,
    name: "QR Code Scanning",
    description: "Scan QR codes for quick item lookup",
  },
  [FeatureCode.REPORTING]: {
    featureCode: FeatureCode.REPORTING,
    name: "Basic Reporting",
    description: "Generate sales and inventory reports",
  },
  [FeatureCode.ADVANCED_ANALYTICS]: {
    featureCode: FeatureCode.ADVANCED_ANALYTICS,
    name: "Advanced Analytics",
    description: "Deep insights with advanced analytics dashboard",
  },
  [FeatureCode.MULTI_STORE]: {
    featureCode: FeatureCode.MULTI_STORE,
    name: "Multi-Store Support",
    description: "Manage multiple store locations",
  },
};

export const getFeatureDisplay = (featureCode: FeatureCode): FeatureDisplay => {
  return (
    FEATURE_DISPLAY_MAP[featureCode] || {
      featureCode,
      name: featureCode.replace(/_/g, " "),
    }
  );
};
