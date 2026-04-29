import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import {
  AlertBannerContext,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  captureSentryException,
  API_RESPONSE_CODE,
  sendSentryLog,
  SENTRY_LOG_LEVEL
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { forgotPasswordQuery } from "../../Graphql/querries/forgotPasswordQuery";
import {
  ForgotPasswordRequest,
  ForgotPasswordResponse
} from "../../Graphql/types/forgotPassword";

const useForgotPassword = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<ForgotPasswordResponse, Error, ForgotPasswordRequest>({
    mutationKey: ["forgot-password"],

    mutationFn: (input) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started forgot password request",
        undefined,
        undefined,
        undefined,
        { action: "forgot-password" }
      );

      return fetchGraphQL<
        ForgotPasswordResponse,
        { input: ForgotPasswordRequest }
      >(forgotPasswordQuery, { input }, setAlert);
    },

    onSuccess: (response) => {
      const { code } = response.forgotPassword;

      //Logically broken success response
      if (code !== API_RESPONSE_CODE.OK) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Forgot password failed: unexpected response code",
          undefined,
          undefined,
          undefined,
          { code }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        return;
      }

      //Success
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Forgot password request completed successfully",
        undefined,
        undefined,
        undefined
      );
    },

    onError: (error) => {
      captureSentryException("Forgot password request failed", error);

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: error.message
          ? (error.message as ALERT_BANNER_CODE)
          : ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

export default useForgotPassword;
