export interface Plan {
  planId: string; // PK (immutable)
  name: string; // Display name (renameable)
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlanFormData {
  name: string;
  description?: string;
  isActive: boolean;
}

export interface CreatePlanResponse {
  createPlan: {
    code: string;
    plan: Plan;
  };
}

export interface GetPlanListResponse {
  getPlanList: {
    code: string;
    planList: Plan[];
  };
}

export interface GetPlanDetailResponse {
  getPlanDetail: {
    code: string;
    plan: Plan;
  };
}

export interface UpdatePlanResponse {
  updatePlan: {
    code: string;
    plan: Plan;
  };
}
