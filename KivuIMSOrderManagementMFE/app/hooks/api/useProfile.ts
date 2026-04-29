import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { useDispatch } from "react-redux";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  API_RESPONSE_CODE,
  AlertBannerContext,
  User
} from "@kivunova/kivufrontendcommon";

import { getProfileQuery } from "../../Graphql/querries/profileQuery";
import { setUserDetails } from "../../store/slices/userSlice";

export interface GetProfileResponse {
  getProfile: {
    code: string;
    user: User;
  };
}

// ─── useGetProfile ─────────────────────────────────────────────────────────────

export const useGetProfile = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<GetProfileResponse, Error>({
    mutationKey: ["profile"],
    mutationFn: () => fetchGraphQL(getProfileQuery, { input: {} }, setAlert),
    onSuccess: (response) => {
      if (response.getProfile.code === API_RESPONSE_CODE.OK) {
        dispatch(setUserDetails(response.getProfile.user as User));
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
