import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  AlertBannerContext,
  CUSTOMER_CREATE_MODAL_CONFLICT_CODES,
  HandledGraphQLMutationError
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  createCustomerMutation,
  listCustomersQuery
} from "../../Graphql/querries/customerQuery";
import { setCustomerList } from "../../store/slices/customerSlice";
import {
  CreateCustomerInput,
  CreateCustomerResponse,
  Customer
} from "../../Graphql/types/customer";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  sendSentryLog,
  captureSentryException
} from "@kivunova/kivufrontendcommon";
import { SENTRY_LOG_LEVEL } from "@kivunova/kivufrontendcommon";
import { RootState } from "../../store/store";
import { ListCustomersResponse } from "../../Graphql/types/customer";

export type UseGetCustomerListOptions = {
  /**
   * When true, the query is disabled until `storeId` is non-empty and
   * `storeId` is sent to the API (store-level list). When false/omitted,
   * uses company-wide / JWT-scoped listing (existing behaviour).
   */
  scopedToStore?: boolean;
  storeId?: string | null;
};

export const useGetCustomerList = (
  companyId?: string,
  options?: UseGetCustomerListOptions
) => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  const scoped = Boolean(options?.scopedToStore);
  const trimmedStoreScope = String(options?.storeId ?? "").trim();

  const queryKey = scoped
    ? (["customerList", companyId, trimmedStoreScope || null] as const)
    : (["customerList", companyId] as const);

  const enabled = !!companyId && (!scoped || !!trimmedStoreScope);

  return useQuery<Customer[], Error>({
    queryKey: [...queryKey],
    queryFn: async () => {
      const userId = userDetails?.id;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching customer list",
        userId,
        companyId,
        storeId
      );

      try {
        const listInput: { companyId: string; storeId?: string } = {
          companyId: companyId!
        };
        if (scoped && trimmedStoreScope) {
          listInput.storeId = trimmedStoreScope;
        }

        const response: ListCustomersResponse = await fetchGraphQL(
          listCustomersQuery,
          { input: listInput },
          setAlert
        );

        const { customers, code } = response.listCustomers;

        /**
         * 🟡 Business warning: CUSTOMER_TIN_EXISTS
         * - Data is valid
         * - UI should warn user
         * - Still continue normally
         */
        if (code === API_RESPONSE_CODE.CUSTOMER_TIN_EXISTS) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Customer TIN already exists",
            userId,
            companyId,
            storeId
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.WARNING,
            code: ALERT_BANNER_CODE.CUSTOMER_TIN_EXISTS
          });

          if (customers?.length) {
            dispatch(setCustomerList(customers));
            return customers;
          }

          return [];
        }

        // 🔴 Expected API/business failure
        if (code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Failed to fetch customer list",
            userId,
            companyId,
            storeId,
            { apiCode: String(code) }
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });

          return [];
        }

        // ❌ Logically broken success response
        if (!customers) {
          captureSentryException(
            "API returned OK but customers data missing",
            new Error("API returned OK but customers data missing"),
            userId,
            companyId,
            storeId
          );

          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });

          return [];
        }

        // ✅ Success
        dispatch(setCustomerList(customers));

        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Customer list fetched successfully",
          userId,
          companyId,
          storeId,
          { customerCount: customers.length }
        );

        return customers;
      } catch (error) {
        captureSentryException(
          "Failed to fetch customer list",
          error,
          userId,
          companyId,
          storeId
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        return [];
      }
    },
    enabled
  });
};

export const useCreateCustomer = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const queryClient = useQueryClient();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<CreateCustomerResponse, Error, CreateCustomerInput>({
    mutationKey: ["createCustomer"],
    mutationFn: async (input) => {
      const userId = userDetails?.id;
      const storeId = userDetails?.storeId;
      const companyId = userDetails?.companyId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started creating customer",
        userId,
        companyId,
        storeId,
        { action: "create-customer" }
      );

      try {
        const response: CreateCustomerResponse = await fetchGraphQL(
          createCustomerMutation,
          { input },
          setAlert
        );
        const createResult = response?.createCustomer;

        if (!createResult) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.ERROR,
            "Create customer failed: missing createCustomer",
            userId,
            companyId,
            storeId
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          throw new HandledGraphQLMutationError(
            "Create customer: missing createCustomer payload"
          );
        }

        if (createResult.code !== API_RESPONSE_CODE.OK) {
          sendSentryLog(
            SENTRY_LOG_LEVEL.WARNING,
            "Customer creation rejected by API",
            userId,
            companyId,
            storeId,
            { apiCode: String(createResult.code) }
          );
          if (!CUSTOMER_CREATE_MODAL_CONFLICT_CODES.has(createResult.code)) {
            setAlert({
              severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
              code: createResult.code as unknown as ALERT_BANNER_CODE
            });
          }
          throw new HandledGraphQLMutationError(
            `Customer creation rejected by API: ${createResult.code}`,
            createResult.code
          );
        }

        if (!createResult.customer?.id) {
          const err = new HandledGraphQLMutationError(
            "API returned OK but customer data missing after createCustomer"
          );
          captureSentryException(
            "API returned OK but customer data missing after createCustomer",
            err,
            userId,
            companyId,
            storeId
          );
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
          throw err;
        }

        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Customer created successfully",
          userId,
          companyId,
          storeId,
          { customerId: createResult.customer.id }
        );

        return response;
      } catch (error) {
        if (error instanceof HandledGraphQLMutationError) {
          throw error;
        }
        captureSentryException(
          "Failed to create customer",
          error,
          userId,
          companyId,
          storeId
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw error;
      }
    },
    onSuccess: async (response, variables) => {
      const customer = response.createCustomer!.customer!;
      const companyIdForCache = customer.companyId ?? variables.companyId;
      const storeTrim = variables.storeId?.trim();
      const cacheKey = storeTrim
        ? (["customerList", companyIdForCache, storeTrim] as const)
        : (["customerList", companyIdForCache] as const);
      queryClient.setQueryData<Customer[]>([...cacheKey], (prev) => {
        if (!prev) {
          return [customer];
        }
        if (prev.some((c) => c.id === customer.id)) {
          return prev;
        }
        return [...prev, customer];
      });
      await queryClient.invalidateQueries({ queryKey: ["customerList"] });
    }
  });
};
