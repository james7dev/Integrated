// API response types for Plans (match proxy GraphQL schema)

export interface Plan {
  planId: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ListPlansInput {
  activeOnly?: boolean;
}

export interface ListPlansResponse {
  listPlans: {
    code: string;
    planList: Plan[];
  };
}

export interface GetPlanInput {
  planId: string;
}

export interface GetPlanResponse {
  getPlan: {
    code: string;
    plan: Plan | null;
  };
}

export interface PlanPricingItem {
  planPricingId: string;
  planId: string;
  planName: string;
  billingCycleId: string;
  billingCycleCode: string;
  priceAmount: number;
  priceCurrency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetPlanPricingInput {
  planId: string;
}

export interface GetPlanPricingResponse {
  getPlanPricing: {
    code: string;
    planPricingList: PlanPricingItem[];
  };
}

export interface CreatePlanInput {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface CreatePlanResponse {
  createPlan: {
    code: string;
    plan: Plan | null;
  };
}

export interface UpdatePlanInput {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdatePlanResponse {
  updatePlan: {
    code: string;
    plan: Plan | null;
  };
}
