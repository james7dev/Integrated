import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  createCategoryQuery,
  getCategoryListQuery,
  updateCategoryQuery,
  deleteCategoryQuery,
  getProfileQuery
} from "../../Graphql/querries/categoryQuery";
import { setCategoryList } from "../../store/slices/categorySlice";
import {
  CreateCategoryResponse,
  GetCategoryListResponse,
  UpdateCategoryResponse,
  DeleteCategoryResponse
} from "../../Graphql/types/category";
import { CategoryFormData } from "../../components/Category/types/categoryTypes";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE,
  sendSentryLog,
  captureSentryException,
  SENTRY_LOG_LEVEL
} from "@kivunova/kivufrontendcommon";
import { store } from "../../store/store";
import type { RootState } from "../../store/store";
import { setUserDetails, type UserDetails } from "../../store/slices/userSlice";
import {
  Category,
  GetCategoryListRequest,
  UpdateCategoryRequest,
  GetProfileResponse
} from "../../components/Category/types/categoryTypes";
import type { Product } from "../../components/Products/types/products";

/**
 * Enriches categories with productCount from the product list when the API
 * does not return it. Counts products whose category (or productCategory) matches each category id.
 */
function enrichCategoriesWithProductCount(
  categories: Category[],
  productList: Product[]
): Category[] {
  const countByCategoryId = new Map<string, number>();
  for (const p of productList) {
    const cid = p.category ?? p.productCategory;
    if (cid) {
      countByCategoryId.set(cid, (countByCategoryId.get(cid) ?? 0) + 1);
    }
  }
  return categories.map((c) => ({
    ...c,
    productCount: c.productCount ?? countByCategoryId.get(c.id) ?? 0
  }));
}

/**
 * useGetCategoryList
 * Fetch list of categories
 */
export const useGetCategoryList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Category[], Error, GetCategoryListRequest>({
    mutationKey: ["getCategoryList"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      // LOG: start
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching category list",
        userId,
        companyId,
        undefined,
        { filters: input }
      );

      try {
        const response: GetCategoryListResponse = await fetchGraphQL(
          getCategoryListQuery,
          { input },
          setAlert
        );

        const { categories, code } = response.listCategories;

        // ⚠️ Expected API/business failure
        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch category list",
            userId,
            companyId,
            undefined,
            { apiCode: String(code) }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
          throw new Error(`Failed to fetch category list: ${code}`);
        }

        // ❌ Logically broken success response
        if (!categories) {
          captureSentryException(
            "API returned OK but categories array missing",
            new Error("API returned OK but categories array missing"),
            userId,
            companyId,
            undefined
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          throw new Error("API returned OK but categories array missing");
        }

        // ✅ Success — enrich with productCount from product list if API did not provide it
        const productList = store.getState().products?.productList ?? [];
        const enriched = enrichCategoriesWithProductCount(
          categories,
          productList
        );
        dispatch(setCategoryList(enriched));

        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Category list fetched successfully",
          userId,
          companyId,
          undefined,
          { categoryCount: enriched.length }
        );

        return enriched;
      } catch (error) {
        // ❌ Unexpected runtime/network error
        captureSentryException(
          "Failed to fetch category list",
          error,
          userId,
          companyId,
          undefined
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw error;
      }
    }
  });
};

/**
 * useCreateCategory
 * Create a new category
 */
export const useCreateCategory = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const queryClient = useQueryClient();

  return useMutation<string | null, Error, CategoryFormData>({
    mutationKey: ["createCategory"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      // LOG: start
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started creating category",
        userId,
        companyId,
        undefined,
        { action: "create-category", categoryName: input.name }
      );

      try {
        // Omit parentId when empty so backend treats parent as optional (no "parentId cannot be null")
        const cleanedInput: {
          name: string;
          description?: string;
          parentId?: string;
        } = {
          name: input.name
        };
        if (
          input.description != null &&
          String(input.description).trim() !== ""
        ) {
          cleanedInput.description = String(input.description).trim();
        }
        if (input.parentId != null && String(input.parentId).trim() !== "") {
          cleanedInput.parentId = String(input.parentId).trim();
        }

        const response: CreateCategoryResponse = await fetchGraphQL(
          createCategoryQuery,
          { input: cleanedInput },
          setAlert
        );

        const createResult = response?.createCategory;

        // ❌ Unexpected response shape
        if (!createResult) {
          captureSentryException(
            "Create category failed: missing createCategory",
            new Error("Create category failed: missing createCategory"),
            userId,
            companyId,
            undefined
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return null;
        }

        // ⚠️ Expected API/business failure
        if (createResult.code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Category creation rejected by API",
            userId,
            companyId,
            undefined,
            { apiCode: String(createResult.code) }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: createResult.code as unknown as ALERT_BANNER_CODE
          });
          return null;
        }

        const categoryId = createResult.id;

        // ❌ Logically broken success response
        if (!categoryId) {
          captureSentryException(
            "API returned OK but category ID missing",
            new Error("API returned OK but category ID missing"),
            userId,
            companyId,
            undefined
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return null;
        }

        // ✅ Success
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Category created successfully",
          userId,
          companyId,
          undefined,
          { categoryId }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: ALERT_BANNER_CODE.OK
        });

        return categoryId;
      } catch (error) {
        // ❌ Unexpected runtime/network error
        captureSentryException(
          "Failed to create category",
          error,
          userId,
          companyId,
          undefined
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw error;
      }
    },

    onSuccess: () => {
      // Invalidate the category list query to trigger a refetch
      // React Query will handle the refetch and error states
      queryClient.invalidateQueries({ queryKey: ["getCategoryList"] });
    }
  });
};

/**
 * useUpdateCategory
 * Update an existing category
 */
export const useUpdateCategory = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const queryClient = useQueryClient();

  return useMutation<string | null, Error, UpdateCategoryRequest>({
    mutationKey: ["updateCategory"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      // LOG: start
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started updating category",
        userId,
        companyId,
        undefined,
        { action: "update-category", categoryId: input.id }
      );

      try {
        const response: UpdateCategoryResponse = await fetchGraphQL(
          updateCategoryQuery,
          { input },
          setAlert
        );

        const updateResult = response?.updateCategory;

        // ❌ Unexpected response shape
        if (!updateResult) {
          captureSentryException(
            "Update category failed: missing updateCategory",
            new Error("Update category failed: missing updateCategory"),
            userId,
            companyId,
            undefined,
            { categoryId: input.id }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return null;
        }

        // ⚠️ Expected API/business failure
        if (updateResult.code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Category update rejected by API",
            userId,
            companyId,
            undefined,
            { apiCode: String(updateResult.code), categoryId: input.id }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: updateResult.code as unknown as ALERT_BANNER_CODE
          });
          return null;
        }

        const categoryId = updateResult.id;

        // ❌ Logically broken success response
        if (!categoryId) {
          captureSentryException(
            "API returned OK but category ID missing",
            new Error("API returned OK but category ID missing"),
            userId,
            companyId,
            undefined,
            { categoryId: input.id }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return null;
        }

        // ✅ Success
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Category updated successfully",
          userId,
          companyId,
          undefined,
          { categoryId }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: ALERT_BANNER_CODE.OK
        });

        return categoryId;
      } catch (error) {
        // ❌ Unexpected runtime/network error
        captureSentryException(
          "Failed to update category",
          error,
          userId,
          companyId,
          undefined,
          { categoryId: input.id }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw error;
      }
    },

    onSuccess: () => {
      // Invalidate the category list query to trigger a refetch
      // React Query will handle the refetch and error states
      queryClient.invalidateQueries({ queryKey: ["getCategoryList"] });
    }
  });
};

/**
 * useDeleteCategory
 * Delete an existing category
 */

export const useDeleteCategory = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const queryClient = useQueryClient();

  return useMutation<boolean, Error, { id: string }>({
    mutationKey: ["deleteCategory"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started deleting category",
        userId,
        companyId,
        undefined,
        { action: "delete-category", categoryId: input.id }
      );

      try {
        const response: DeleteCategoryResponse = await fetchGraphQL(
          deleteCategoryQuery,
          { input },
          setAlert
        );

        const deleteResult = response?.deleteCategory;

        // ❌ Unexpected response shape
        if (deleteResult === undefined || deleteResult === null) {
          captureSentryException(
            "Delete category failed: missing deleteCategory",
            new Error("Delete category failed: missing deleteCategory"),
            userId,
            companyId,
            undefined,
            { categoryId: input.id }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          return false;
        }

        // ⚠️ Expected API/business failure
        if (deleteResult.code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Category deletion rejected by API",
            userId,
            companyId,
            undefined,
            { apiCode: String(deleteResult.code), categoryId: input.id }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: deleteResult.code as unknown as ALERT_BANNER_CODE
          });
          return false;
        }

        // ✅ Success
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Category deleted successfully",
          userId,
          companyId,
          undefined,
          { categoryId: input.id }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: ALERT_BANNER_CODE.OK
        });

        return true;
      } catch (error) {
        // ❌ Unexpected runtime/network error
        captureSentryException(
          "Failed to delete category",
          error,
          userId,
          companyId,
          undefined,
          { categoryId: input.id }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw error;
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getCategoryList"] });
    }
  });
};

/**
 * useGetProfile
 * PROFILE - USER
 */
export const useGetProfile = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<GetProfileResponse, Error>({
    mutationKey: ["profile"],
    mutationFn: () => fetchGraphQL(getProfileQuery, { input: {} }, setAlert),
    onSuccess: (response) => {
      if (!response.getProfile) {
        setAlert({
          code: ALERT_BANNER_CODE.INTERNAL_ERROR,
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR
        });
        return;
      }

      if (response.getProfile.code === API_RESPONSE_CODE.OK) {
        dispatch(setUserDetails(response.getProfile.user as UserDetails));
      } else {
        setAlert({
          code:
            (response.getProfile.code as ALERT_BANNER_CODE) ||
            ALERT_BANNER_CODE.INTERNAL_ERROR,
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR
        });
      }
    }
  });
};
