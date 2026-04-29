import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch } from "react-redux";
import {
  AlertBannerContext,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { getCompanyBasicInfoQuery } from "../../Graphql/querries/companyQuery";
import { setCompanyBasicInfo } from "../../store/slices/companySlice";

interface GetCompanyBasicInfoResponse {
  getCompanyBasicInfo: {
    code: string;
    company: { name: string; currencyCode: string } | null;
  };
}

/**
 * Loads company basic info (currency, name) for the current session.
 * Uses getCompanyBasicInfo — available to all authenticated users (not admin-only).
 */
export const useGetCompanyDetails = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation({
    mutationKey: ["getCompanyBasicInfo"],
    mutationFn: async () => {
      const response = await fetchGraphQL<
        GetCompanyBasicInfoResponse,
        Record<string, never>
      >(getCompanyBasicInfoQuery, {}, setAlert);

      const { code, company } = response.getCompanyBasicInfo;

      if (code !== API_RESPONSE_CODE.OK || !company?.currencyCode) {
        if (code !== API_RESPONSE_CODE.OK) {
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: code as unknown as ALERT_BANNER_CODE
          });
        }
        return null;
      }

      return {
        currencyCode: company.currencyCode,
        name: company.name ?? ""
      };
    },
    onSuccess: (payload: { currencyCode: string; name: string } | null) => {
      if (payload) {
        dispatch(
          setCompanyBasicInfo({
            currencyCode: payload.currencyCode,
            name: payload.name
          })
        );
      }
    }
  });
};
