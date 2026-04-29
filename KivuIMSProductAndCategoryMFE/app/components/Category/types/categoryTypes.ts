import { CATEGORY_STATUS } from "../enums/categoryEnums";
import { UserRole, AccountStatus } from "../enums/categoryEnums";

export interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string | null;
  path?: string;
  depth: number;
  status: CATEGORY_STATUS;
  companyId: string;
  createdBy: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt?: string;
  /** Number of products in this category; may come from API or be computed client-side. */
  productCount?: number;
}

export interface CategoryFormData {
  name: string;
  description?: string;
  parentId?: string | null;
  status?: CATEGORY_STATUS;
}

export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export interface GetCategoryListRequest {
  parentId?: string;
  status?: CATEGORY_STATUS;
}

export interface GetCategoryDetailRequest {
  id: string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  parentId?: string;
  companyId?: string;
}

export interface UpdateCategoryRequest {
  id: string;
  name?: string;
  description?: string;
  parentId?: string;
  status?: CATEGORY_STATUS;
}

// Response types
export interface GetCategoryListResponse {
  listCategories: {
    code: string;
    categories: Category[];
  };
}

export interface GetCategoryDetailResponse {
  getCategoryDetail: {
    code: string;
    product: Category;
  };
}

export interface CreateCategoryResponse {
  createCategory: {
    code: string;
    id: string;
  };
}

export interface UpdateCategoryResponse {
  updateCategory: {
    code: string;
    id: string;
  };
}

////USER - PROFILE

export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage: string;
  role: UserRole;
  accountStatus: AccountStatus;
  companyId?: string;
}

export interface GetProfileResponse {
  getProfile: {
    code: string;
    user: ProfileData;
  };
}
