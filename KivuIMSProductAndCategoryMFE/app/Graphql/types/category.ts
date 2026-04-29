import { Category } from "../../components/Category/types/categoryTypes";

export interface GetCategoryListResponse {
  listCategories: {
    code: string;
    categories: Category[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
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

export interface DeleteCategoryResponse {
  deleteCategory: {
    code: string;
  };
}
