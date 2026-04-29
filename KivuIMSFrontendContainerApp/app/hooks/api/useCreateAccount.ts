import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import {
  AlertBannerContext,
  API_RESPONSE_CODE,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  captureSentryException,
  sendSentryLog,
  SENTRY_LOG_LEVEL
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { registrationQuery } from "../../Graphql/querries/registrationQuery";
import {
  RegisterRequest,
  RegisterResponse
} from "../../Graphql/types/register";

const useCreateAccount = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<RegisterResponse, Error, RegisterRequest>({
    mutationKey: ["register"],

    mutationFn: (input) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Started creating account",
        undefined,
        undefined,
        undefined,
        { action: "create-account" }
      );

      return fetchGraphQL(registrationQuery, { input }, setAlert);
    },

    onSuccess: (response) => {
      const { code } = response.register;

      //Logically broken success response
      if (code !== API_RESPONSE_CODE.OK) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Create account failed: unexpected response code",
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
        "Account created successfully",
        undefined,
        undefined,
        undefined
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.REGISTRATION_SUCCESS
      });
    },

    onError: (error) => {
      captureSentryException(
        "Registration failed",
        error,
        undefined,
        undefined
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: error.message
          ? (error.message as ALERT_BANNER_CODE)
          : ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

export default useCreateAccount;
