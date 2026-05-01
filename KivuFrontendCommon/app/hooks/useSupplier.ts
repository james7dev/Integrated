import { useContext } from "react";
import { AlertBannerContext } from "../context";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store/store";
import { useMutation } from "@tanstack/react-query";
import {
  sendSentryLog,
  SENTRY_LOG_LEVEL,
  captureSentryException
} from "../sentry";
import { fetchGraphQL, isGraphQLHandledAlertError } from "../graphql";
import { ALERT_BANNER_CODE, ALERT_BANNER_CODE_SEVERITY } from "../enums";
import { Supplier } from "../types/supplier";
import { setSupplierList } from "../store/slices/supplier";
import { getSupplierListQuery } from "../graphql/gueries/supplier";

export const useGetSupplierList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  return useMutation<Supplier[], Error, void>({
    mutationKey: ["supplierList", userDetails?.companyId],

    mutationFn: async () => {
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

      const response: {
        listAllSuppliers: { code?: string | null; suppliers: Supplier[] };
      } = await fetchGraphQL(getSupplierListQuery, {}, setAlert);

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

      return suppliers;
    },

    onSuccess: (suppliers) => {
      const userId = userDetails?.id;
      const companyId = userDetails?.companyId;
      const storeId = userDetails?.storeId;

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Supplier list fetched successfully",
        userId,
        companyId,
        storeId,
        { supplierCount: suppliers.length }
      );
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

      if (!isGraphQLHandledAlertError(error)) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
      }
    }
  });
};
