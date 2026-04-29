import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";

import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  getCompanyDetailsQuery,
  updateCompanyQuery
} from "../../Graphql/querries/companyQuery";
import {
  GetCompanyResponse,
  UpdateCompanyInput,
  UpdateCompanyResponse
} from "../../components/Profile/types/profileTypes";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  sendSentryLog,
  captureSentryException,
  SENTRY_LOG_LEVEL
} from "@kivunova/kivufrontendcommon";
import { setCompanyData } from "../../store/slices/profileSlice";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";

import { RootState } from "../../store/store";

/**
 * useGetCompany
 * Fetch company info
 *//**
 * useGetCompany
 * Fetch company info
 */
export const useGetCompany = () => {
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const companyData = useSelector(
    (state: RootState) => state.profile.companyData
  );
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<GetCompanyResponse, Error>({
    mutationKey: ["company"],

    mutationFn: async () => {
      // Extract IDs from state
      const companyId = companyData?.id;
      const userId = userDetails?.id;
      const storeId = userDetails?.storeId; // Adjust property name based on your actual state structure

      // LOG: start
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started fetching company details",
        userId,
        companyId,
        storeId
      );

      try {
        return await fetchGraphQL(
          getCompanyDetailsQuery,
          { input: {} },
          setAlert
        );
      } catch (error) {
        // LOG: unexpected error
        captureSentryException(
          "Failed to fetch company details",
          error,
          userId,
          companyId,
          storeId
        );
        throw error;
      }
    }
  });
};

/**
 * useUpdateCompany
 * Update existing company information
 */
export const useUpdateCompany = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<UpdateCompanyResponse, Error, UpdateCompanyInput>({
    mutationKey: ["updateCompany"],

    mutationFn: async (input) => {
      // LOG: action start
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started updating company details",
        undefined,
        input.companyId,
        undefined,
        { action: "update-company" }
      );

      return fetchGraphQL(updateCompanyQuery, { input }, setAlert);
    },

    onSuccess: (response, input) => {
      const updateResult = response?.updateCompany;

      // ❌ Unexpected response shape
      if (!updateResult) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Update company failed: missing updateCompany"
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      // ⚠️ Expected API/business failure
      if (updateResult.code !== API_RESPONSE_CODE.OK) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "Company update rejected by API",
          undefined,
          input.companyId,
          undefined,
          { apiCode: String(updateResult.code) }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      const updatedCompany = updateResult.company;

      // ❌ Logically broken success response
      if (!updatedCompany) {
        captureSentryException(
          "API returned OK but company data missing",
          new Error("API returned OK but company data missing"),
          undefined,
          input.companyId
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      // ✅ Success
      dispatch(setCompanyData(updatedCompany));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Company updated successfully",
        undefined,
        input.companyId
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.COMPANY_UPDATED_SUCCESSFULLY
      });
    },

    onError: (error, input) => {
      // ❌ Unexpected runtime/network error
      captureSentryException(
        "Failed to update company",
        error,
        undefined,
        input?.companyId
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useGetCompanyDetails
 * Fetch and store company details
 */
export const useGetCompanyDetails = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<GetCompanyResponse, Error>({
    mutationKey: ["company-details"],

    mutationFn: async () => {
      sendSentryLog(SENTRY_LOG_LEVEL.INFO, "Started fetching company details");
      return fetchGraphQL(getCompanyDetailsQuery, { input: {} }, setAlert);
    },

    onSuccess: (response) => {
      const { company, code } = response.getCompanyDetails;

      if (!company || code !== API_RESPONSE_CODE.OK) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "Failed to fetch company details",
          undefined,
          undefined,
          undefined,
          {
            code: code
          }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        return;
      }

      dispatch(setCompanyData(company));

      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Company details loaded successfully",
        undefined,
        company.id
      );
    }
  });
};
