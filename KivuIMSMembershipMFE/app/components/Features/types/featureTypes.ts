import { FeatureCode } from "../enums/featureEnums";

export interface PlanFeature {
  planId: string; // FK → Plan.planId
  featureCode: FeatureCode;
}

export interface Feature {
  featureCode: FeatureCode;
  name: string;
  description?: string;
}

export interface GetPlanFeaturesResponse {
  getPlanFeatures: {
    code: string;
    features: FeatureCode[];
  };
}
