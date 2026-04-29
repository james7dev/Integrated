import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE,
  sendSentryLog,
  captureSentryException,
  SENTRY_LOG_LEVEL,
  AlertBannerContext
} from "@kivunova/kivufrontendcommon";
import { RootState } from "../../store/store";
import { setStoreList } from "../../store/slices/storeSlice";
import { listStoresQuery } from "../../Graphql/querries/storeQuery";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface StoreAddress {
  country: string | null;
  province: string | null;
  district: string | null;
  sector: string | null;
  cell: string | null;
  village: string | null;
  streetAddress: string | null;
}

export interface Store {
  id: string;
  companyId: string;
  name: string;
  managerId: string | null;
  status: string;
  contactEmail: string | null;
  contactPhone: string | null;
  address: StoreAddress | null;
}

interface ListStoresInput {
  companyId: string;
}

interface ListStoresApiResponse {
  listStores: {
    code: string;
    stores: Store[];
  };
}

// ─── useListStores ─────────────────────────────────────────────────────────────

export const useListStores = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Store[], Error, ListStoresInput>({
    mutationKey: ["listStores"],
    mutationFn: async (input) => {
      const response = (await fetchGraphQL(
        listStoresQuery,
        { input: { companyId: input.companyId } },
        setAlert
      )) as ListStoresApiResponse;

      if (!response?.listStores) {
        throw new Error("Unexpected response shape — listStores missing");
      }

      const { code, stores } = response.listStores;

      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        return [];
      }

      return stores ?? [];
    },
    onSuccess: (stores, input) => {
      dispatch(setStoreList(stores));
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Store list fetched and dispatched",
        userDetails?.id,
        input.companyId,
        undefined,
        { storeCount: stores.length }
      );
    },
    onError: (error, input) => {
      captureSentryException(
        "Failed to fetch store list",
        error,
        userDetails?.id,
        input.companyId,
        undefined
      );
      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};
