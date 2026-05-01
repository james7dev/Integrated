import { useContext } from "react";
import { AlertBannerContext } from "../context";
import { useDispatch } from "react-redux";
import { fetchGraphQL } from "../graphql";
import { API_RESPONSE_CODE } from "../enums";
import { ALERT_BANNER_CODE, ALERT_BANNER_CODE_SEVERITY } from "../enums";
import { useMutation } from "@tanstack/react-query";
import {
  GetCompanyStoreRequest,
  GetCompanyStoreResponse
} from "../types/store";
import { getCompanyStoresQuery } from "../graphql/gueries/store";
import { setStoreList } from "../store/slices/storeSlice";

export const useGetCompanyStores = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<GetCompanyStoreResponse, Error, GetCompanyStoreRequest>({
    mutationKey: ["lstCompanyStore"],
    mutationFn: async (input): Promise<GetCompanyStoreResponse> => {
      const response: GetCompanyStoreResponse = await fetchGraphQL(
        getCompanyStoresQuery,
        { input },
        setAlert
      );

      const { code, stores } = response.listStores;

      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        throw new Error(`Get company stores failed with code: ${code}`);
      }

      dispatch(setStoreList(stores));
      return response;
    }
  });
};
