import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  createSupplierMutation,
  getSupplierListQuery
} from "../../Graphql/querries/supplierQuery";
import { addSupplier, setSupplierList } from "../../store/slices/supplierSlice";
import type { CreateSupplierInput, Supplier } from "../../types/supplier";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE,
  captureSentryException,
  HandledGraphQLMutationError,
  sendSentryLog,
  SENTRY_LOG_LEVEL,
  SUPPLIER_CREATE_MODAL_CONFLICT_CODES
} from "@kivunova/kivufrontendcommon";
import { RootState } from "../../store/store";

/**
 * Fetch suppliers for the add-product flow. Pass `storeId` for company admin
 * after a store is selected; omit or pass JWT store via backend for store roles.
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
      const jwtStoreId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching supplier list",
        userId,
        companyId,
        jwtStoreId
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
          jwtStoreId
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
          jwtStoreId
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
        jwtStoreId,
        { supplierCount: suppliers.length }
      );

      return suppliers;
    },

    onError: (error) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const jwtStoreId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.ERROR,
        "Failed to fetch supplier list",
        userId,
        companyId,
        jwtStoreId
      );

      captureSentryException(
        "Failed to fetch supplier list",
        error,
        userId,
        companyId,
        jwtStoreId
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

type CreateSupplierGraphQL = {
  createSupplier?: {
    code: string;
    supplier: {
      id: string;
      storeId?: string;
      name: string;
      email?: string;
      phone?: string;
      status?: string;
    } | null;
  };
};

export const useCreateSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Supplier, Error, CreateSupplierInput>({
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

      try {
        const response: CreateSupplierGraphQL = await fetchGraphQL(
          createSupplierMutation,
          { input },
          setAlert
        );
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
        if (!s?.id || !s.name) {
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

        return {
          id: s.id,
          storeId: s.storeId,
          name: s.name,
          email: s.email,
          phone: s.phone,
          status: s.status
        };
      } catch (error) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Create supplier failed: failed to create supplier",
          userId,
          companyId,
          storeId
        );

        captureSentryException(
          "Failed to create supplier",
          error,
          userId,
          companyId,
          storeId
        );

        if (error instanceof HandledGraphQLMutationError) {
          throw error;
        }

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw error;
      }
    },

    onSuccess: (supplier) => {
      dispatch(addSupplier(supplier));
    },

    onError: (error) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;
      sendSentryLog(
        SENTRY_LOG_LEVEL.ERROR,
        "Create supplier failed: Failed to create supplier",
        userId,
        companyId,
        storeId
      );

      captureSentryException(
        "Failed to create supplier",
        error,
        userId,
        companyId,
        storeId
      );

      if (error instanceof HandledGraphQLMutationError) {
        return;
      }

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};
