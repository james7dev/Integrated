import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { resetPasswordQuery } from "../../Graphql/querries/resetPasswordQuery";
import {
  ResetPasswordRequest,
  ResetPasswordResponse
} from "../../Graphql/types/resetPassword";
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

const useResetPassword = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<ResetPasswordResponse, Error, ResetPasswordRequest>({
    mutationKey: ["reset-password"],
    mutationFn: (input) => {
      sendSentryLog(SENTRY_LOG_LEVEL.INFO, "Resetting password");
      return fetchGraphQL(resetPasswordQuery, { input }, setAlert);
    },
    onSuccess: (response) => {
      const { code } = response.resetPassword;

      if (code === API_RESPONSE_CODE.OK) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Password reset successfully",
          undefined,
          undefined,
          undefined,
          {
            code: String(code)
          }
        );
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: ALERT_BANNER_CODE.PASWORD_RESET_SUCCESSFULLY
        });
      } else {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Password reset failed",
          undefined,
          undefined,
          undefined,
          {
            code: String(code)
          }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as ALERT_BANNER_CODE
        });
      }
    },
    onError: (error) => {
      captureSentryException(
        "Password reset failed",
        error,
        undefined,
        undefined,
        undefined,
        {
          hook: "useResetPassword"
        }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: error?.message
          ? (error.message as ALERT_BANNER_CODE)
          : ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      });
    }
  });
};

export default useResetPassword;
