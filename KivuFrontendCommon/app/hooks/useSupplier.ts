import { useContext } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSelector, useDispatch } from "react-redux";
import { AlertBannerContext } from "../context";
import { RootState } from "../store/store";
import {
  sendSentryLog,
  SENTRY_LOG_LEVEL,
  captureSentryException
} from "../sentry";
import { buildSentryContext } from "../utils/buildSentryContext";
import { fetchGraphQL, isGraphQLHandledAlertError } from "../graphql";
import { ALERT_BANNER_CODE, ALERT_BANNER_CODE_SEVERITY } from "../enums";
import { Supplier } from "../types/supplier";
import { setSupplierList } from "../store/slices/supplier";
import { getSupplierListQuery } from "../graphql/gueries/supplier";

interface UserDetails {
  id: string;
  companyId: string;
  storeId?: string;
}

interface UserState {
  userDetails: UserDetails | null;
}

export const useGetSupplierList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector(
    (state: RootState) =>
      (state as unknown as { user: UserState }).user.userDetails
  );

  return useMutation<Supplier[], Error, void>({
    mutationKey: ["supplierList", userDetails?.companyId],
    mutationFn: async () => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching supplier list",
        buildSentryContext(
          "supplier",
          "get-supplier-list",
          userId,
          companyId,
          storeId
        )
      );

      const response = await fetchGraphQL<
        { listAllSuppliers: { code?: string | null; suppliers: Supplier[] } },
        unknown
      >(getSupplierListQuery, {}, setAlert);
      const listResult = response?.listAllSuppliers;
      if (!listResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Get supplier list failed: missing listAllSuppliers",
          buildSentryContext(
            "supplier",
            "get-supplier-list",
            userId,
            companyId,
            storeId
          )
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
          "Get supplier list failed: missing suppliers",
          buildSentryContext(
            "supplier",
            "get-supplier-list",
            userId,
            companyId,
            storeId
          )
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw new Error("Get supplier list failed: missing suppliers");
      }
      dispatch(setSupplierList(suppliers));
      return suppliers;
    },
    onSuccess: (suppliers) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier list fetched successfully",
        buildSentryContext(
          "supplier",
          "get-supplier-list",
          userDetails?.id,
          userDetails?.companyId,
          userDetails?.storeId,
          { supplierCount: suppliers.length }
        )
      );
    },
    onError: (error) => {
      captureSentryException(
        "Failed to fetch supplier list",
        error,
        buildSentryContext(
          "supplier",
          "get-supplier-list",
          userDetails?.id,
          userDetails?.companyId,
          userDetails?.storeId
        )
      );
      if (!isGraphQLHandledAlertError(error)) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
      }
    }
  });
};
