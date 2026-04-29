import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  AlertBannerContext,
  API_RESPONSE_CODE,
  captureSentryException,
  HandledGraphQLMutationError,
  sendSentryLog,
  SENTRY_LOG_LEVEL,
  SUPPLIER_CREATE_MODAL_CONFLICT_CODES
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  createSupplierQuery,
  updateSupplierQuery,
  addStoreSupplierQuery,
  removeStoreSupplierQuery,
  searchSuppliersQuery,
  deleteSupplierQuery,
  getSupplierListQuery
} from "../../Graphql/querries/supplierQuery";
import {
  setSupplierList,
  addSupplier,
  updateSupplier,
  deleteSupplier
} from "../../store/slices/supplierSlice";
import { Supplier } from "../../components/Suppliers/types/supplier";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { RootState } from "../../store/store";
import {
  SearchSuppliersInput,
  SearchSuppliersResponse,
  CreateSupplierInput,
  CreateSupplierResponse,
  UpdateSupplierInput,
  UpdateSupplierResponse,
  AddStoreSupplierInput,
  AddStoreSupplierResponse,
  RemoveStoreSupplierInput,
  RemoveStoreSupplierResponse,
  DeleteSupplierInput,
  DeleteSupplierResponse
} from "../../components/Suppliers/types/supplier";

/**
 * useGetSupplierList
 * Get all suppliers for a company
 */
export const useGetSupplierList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Supplier[], Error, { storeId?: string | null } | void>({
    mutationKey: ["supplierList", userDetails?.companyId],

    mutationFn: async (vars) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching supplier list",
        userId,
        companyId,
        storeId
      );

      const filterSid =
        vars &&
        typeof vars === "object" &&
        vars.storeId != null &&
        String(vars.storeId).trim() !== ""
          ? String(vars.storeId).trim()
          : undefined;

      const response: {
        listAllSuppliers: { code?: string | null; suppliers: Supplier[] };
      } = await fetchGraphQL(
        getSupplierListQuery,
        filterSid != null ? { storeId: filterSid } : {},
        setAlert
      );

      const listResult = response?.listAllSuppliers;

      if (!listResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Get supplier list failed: missing listAllSuppliers",
          userId,
          companyId,
          storeId
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw new Error("Get supplier list failed: missing listAllSuppliers");
      }

      const { suppliers } = listResult;

      if (suppliers == null) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Get supplier list failed: missing suppliers on listAllSuppliers",
          userId,
          companyId,
          storeId
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw new Error(
          "Get supplier list failed: missing suppliers on listAllSuppliers"
        );
      }

      dispatch(setSupplierList(suppliers));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier list fetched successfully",
        userId,
        companyId,
        storeId,
        { supplierCount: suppliers.length }
      );

      return suppliers;
    },

    onError: (error) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to fetch supplier list",
        error,
        userId,
        companyId,
        storeId
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useSearchSuppliers
 * Search and fetch list of suppliers
 */
export const useSearchSuppliers = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Supplier[], Error, SearchSuppliersInput | undefined>({
    mutationKey: ["searchSuppliers"],

    mutationFn: async (mutationInput) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started searching suppliers",
        userId,
        companyId,
        storeId,
        { searchTerm: mutationInput?.name as string }
      );

      const response: { searchSuppliers: SearchSuppliersResponse } =
        await fetchGraphQL(
          searchSuppliersQuery,
          { input: mutationInput || {} },
          setAlert
        );

      const searchResult = response?.searchSuppliers;

      // ❌ Unexpected response shape
      if (!searchResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Search suppliers failed: missing searchSuppliers",
          userId,
          companyId,
          storeId
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw new Error("Search suppliers failed: missing searchSuppliers");
      }

      const { suppliers } = searchResult;

      // ❌ Logically broken success response
      if (!suppliers) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "API returned response but suppliers data missing",
          userId,
          companyId,
          storeId
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        throw new Error("API returned response but suppliers data missing");
      }

      // ✅ Success
      dispatch(setSupplierList(suppliers));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Suppliers searched successfully",
        userId,
        companyId,
        storeId,
        { supplierCount: suppliers.length }
      );

      return suppliers;
    },

    onError: (error) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to search suppliers",
        error,
        userId,
        companyId,
        storeId
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useCreateSupplier
 * Create a new supplier
 */
export const useCreateSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<
    { createSupplier: CreateSupplierResponse },
    Error,
    CreateSupplierInput
  >({
    mutationKey: ["createSupplier"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started creating supplier",
        userId,
        companyId,
        storeId,
        { action: "create-supplier", supplierName: input.name }
      );

      const response: { createSupplier?: CreateSupplierResponse } =
        await fetchGraphQL(createSupplierQuery, { input }, setAlert);
      const createResult = response?.createSupplier;

      if (!createResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Create supplier failed: missing createSupplier",
          userId,
          companyId,
          storeId
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw new HandledGraphQLMutationError(
          "Create supplier: missing createSupplier payload"
        );
      }

      if (createResult.code !== API_RESPONSE_CODE.OK) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "Supplier creation rejected by API",
          userId,
          companyId,
          storeId,
          { apiCode: String(createResult.code) }
        );
        if (!SUPPLIER_CREATE_MODAL_CONFLICT_CODES.has(createResult.code)) {
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: createResult.code as unknown as ALERT_BANNER_CODE
          });
        }
        throw new HandledGraphQLMutationError(
          `Supplier creation rejected by API: ${createResult.code}`,
          createResult.code
        );
      }

      const s = createResult.supplier;
      if (!s?.id) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Create supplier failed: missing supplier after OK",
          userId,
          companyId,
          storeId
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw new HandledGraphQLMutationError(
          "API returned OK but supplier data missing after createSupplier"
        );
      }

      return response as { createSupplier: CreateSupplierResponse };
    },

    onSuccess: (response) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;
      const s = response.createSupplier!.supplier!;

      const newSupplier: Supplier = {
        id: s.id,
        name: s.name,
        email: s.email || undefined,
        phone: s.phone || undefined,
        address: s.address || undefined,
        status: s.status
      };

      dispatch(addSupplier(newSupplier));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier created successfully",
        userId,
        companyId,
        storeId,
        { supplierId: newSupplier.id }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.OK
      });
    },

    onError: (error) => {
      if (error instanceof HandledGraphQLMutationError) {
        return;
      }

      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to create supplier",
        error,
        userId,
        companyId,
        storeId
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useUpdateSupplier
 * Update existing supplier information
 */
export const useUpdateSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<
    { updateSupplier: UpdateSupplierResponse },
    Error,
    UpdateSupplierInput
  >({
    mutationKey: ["updateSupplier"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started updating supplier",
        userId,
        companyId,
        storeId,
        { action: "update-supplier", supplierId: input.supplierId }
      );

      return fetchGraphQL(updateSupplierQuery, { input }, setAlert);
    },

    onSuccess: (response, input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;
      const updateResult = response?.updateSupplier;

      if (!updateResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Update supplier failed: missing updateSupplier",
          userId,
          companyId,
          storeId,
          { supplierId: input.supplierId }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      const s = updateResult.supplier;
      if (!s?.id) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Update supplier failed: missing supplier in response",
          userId,
          companyId,
          storeId,
          { supplierId: input.supplierId, code: updateResult.code }
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      const updatedSupplier: Supplier = {
        id: s.id,
        name: s.name,
        email: s.email || undefined,
        phone: s.phone || undefined,
        address: s.address || undefined,
        status: s.status
      };

      // ✅ Success
      dispatch(updateSupplier(updatedSupplier));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier updated successfully",
        userId,
        companyId,
        storeId,
        { supplierId: input.supplierId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.OK
      });
    },

    onError: (error, input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to update supplier",
        error,
        userId,
        companyId,
        storeId,
        { supplierId: input?.supplierId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useDeleteSupplier
 * Delete a supplier (soft delete by changing status)
 */
export const useDeleteSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<
    { deleteSupplier: DeleteSupplierResponse },
    Error,
    string // Changed from DeleteSupplierInput to string for easier usage
  >({
    mutationKey: ["deleteSupplier"],

    mutationFn: async (supplierId: string) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started deleting supplier",
        userId,
        companyId,
        storeId,
        { action: "delete-supplier", supplierId }
      );

      const input: DeleteSupplierInput = { supplierId };
      return fetchGraphQL(deleteSupplierQuery, { input }, setAlert);
    },

    onSuccess: (response, supplierId) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;
      const deleteResult = response?.deleteSupplier;

      // ❌ Unexpected response shape
      if (!deleteResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Delete supplier failed: missing deleteSupplier",
          userId,
          companyId,
          storeId,
          { supplierId }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      // ✅ Success
      dispatch(deleteSupplier(supplierId));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier deleted successfully",
        userId,
        companyId,
        storeId,
        { supplierId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.OK
      });
    },

    onError: (error, supplierId) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to delete supplier",
        error,
        userId,
        companyId,
        storeId,
        { supplierId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useAddStoreSupplier
 * Add supplier to store
 */
export const useAddStoreSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<
    { addStoreSupplier: AddStoreSupplierResponse },
    Error,
    AddStoreSupplierInput
  >({
    mutationKey: ["addStoreSupplier"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started adding supplier to store",
        userId,
        companyId,
        storeId,
        {
          action: "add-store-supplier",
          supplierId: input.supplierId,
          targetStoreId: input.storeId
        }
      );

      return fetchGraphQL(addStoreSupplierQuery, { input }, setAlert);
    },

    onSuccess: (response, input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;
      const addResult = response?.addStoreSupplier;

      // ❌ Unexpected response shape
      if (!addResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Add store supplier failed: missing addStoreSupplier",
          userId,
          companyId,
          storeId,
          { supplierId: input.supplierId, targetStoreId: input.storeId }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      // ✅ Success
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier added to store successfully",
        userId,
        companyId,
        storeId,
        { supplierId: input.supplierId, targetStoreId: input.storeId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.OK
      });
    },

    onError: (error, input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to add supplier to store",
        error,
        userId,
        companyId,
        storeId,
        { supplierId: input?.supplierId, targetStoreId: input?.storeId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useRemoveStoreSupplier
 * Remove supplier from store
 */
export const useRemoveStoreSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<
    { removeStoreSupplier: RemoveStoreSupplierResponse },
    Error,
    RemoveStoreSupplierInput
  >({
    mutationKey: ["removeStoreSupplier"],

    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started removing supplier from store",
        userId,
        companyId,
        storeId,
        {
          action: "remove-store-supplier",
          supplierId: input.supplierId,
          targetStoreId: input.storeId
        }
      );

      return fetchGraphQL(removeStoreSupplierQuery, { input }, setAlert);
    },

    onSuccess: (response, input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;
      const removeResult = response?.removeStoreSupplier;

      // ❌ Unexpected response shape
      if (!removeResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Remove store supplier failed: missing removeStoreSupplier",
          userId,
          companyId,
          storeId,
          { supplierId: input.supplierId, targetStoreId: input.storeId }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier removed from store successfully",
        userId,
        companyId,
        storeId,
        { supplierId: input.supplierId, targetStoreId: input.storeId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.OK
      });
    },

    onError: (error, input) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      captureSentryException(
        "Failed to remove supplier from store",
        error,
        userId,
        companyId,
        storeId,
        { supplierId: input?.supplierId, targetStoreId: input?.storeId }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};
