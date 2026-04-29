import React, { useContext, useEffect, useState } from "react";
import { Box } from "@mui/material";
import AuthSidePanel from "../common/AuthSidePanel/AuthSidePanel";
import AuthRightSidePanel from "../common/AuthSidePanel/AuthRightSidePanel";
import { AUTH_STATUS } from "../../context/enums/authEnums";
import OtpVerification from "../common/OtpVerification/OtpVerification";
import AuthContext from "../../context/authContext";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import LoginForm from "./LoginForm";
import LoginChangePassword from "./LoginChangePassword";
import { useVerifyEmailOtp } from "../../hooks/api/useVerifyOTP";
import {
  API_RESPONSE_CODE,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { sendSentryLog } from "@kivunova/kivufrontendcommon";
import { SENTRY_LOG_LEVEL } from "@kivunova/kivufrontendcommon";
import useAuthorize, {
  SUPER_ADMIN_NOT_ALLOWED_ERROR
} from "../../hooks/api/useAuthorize";
import { KivuI18nContext, localizedPath } from "@kivunova/kivufrontendcommon";
import {
  PAGE_PORTAL_DASHBOARD,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import { useLocation, useNavigate } from "react-router-dom";
import { MembershipStatus } from "../../types/membership";

const Login: React.FC = () => {
  const location = useLocation();
  const [loginInfo, setLoginInfo] = useState<string | undefined>();
  const { authContextInfo, updateAuthContextInfo } = useContext(AuthContext);
  const { setAlert } = useContext(AlertBannerContext);
  const verifyEmailOtpMutation = useVerifyEmailOtp();
  const useAuthorizeMutation = useAuthorize();
  const { language, defaultLang } = useContext(KivuI18nContext);
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const redirectPath = queryParams.get("redirectPath");

  const backToLogin = () => {
    updateAuthContextInfo({
      ...authContextInfo,
      auth: { status: AUTH_STATUS.UNAUTHENTICATED }
    });
  };

  const redirectFromLoginSuccess = () => {
    const redirectUrl =
      redirectPath ||
      localizedPath(
        `${PORTAL_PREFIX}/${PAGE_PORTAL_DASHBOARD}`,
        language,
        defaultLang
      );
    navigate(redirectUrl, { replace: true });
  };

  const handleSubmitOtp = async (otp: string) => {
    if (!loginInfo) return;
    try {
      await verifyEmailOtpMutation.mutateAsync(
        { email: loginInfo, otp },
        {
          onSuccess: (response) => {
            const { code } = response.verifyEmailOtp;

            if (code === API_RESPONSE_CODE.OK) {
              if (
                authContextInfo.auth.status ===
                AUTH_STATUS.EMAIL_VERIFICATION_AND_PASSWORD_CHANGE_REQUIRED
              ) {
                updateAuthContextInfo({
                  ...authContextInfo,
                  auth: { status: AUTH_STATUS.CHANGE_PASSWORD_REQUIRED }
                });
              } else {
                backToLogin();
              }
            } else {
              sendSentryLog(
                SENTRY_LOG_LEVEL.WARNING,
                "Unable to login",
                undefined,
                undefined,
                undefined,
                { code: String(code) }
              );
              setAlert({
                severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
                code: code as ALERT_BANNER_CODE
              });
            }
          },
          onError: (error: Error) => {
            sendSentryLog(
              SENTRY_LOG_LEVEL.ERROR,
              "Failed to login",
              undefined,
              undefined,
              undefined,
              { error: error?.message || "Unknown error" }
            );
            setAlert({
              severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
              code: error?.message
                ? (error.message as ALERT_BANNER_CODE)
                : ALERT_BANNER_CODE.INTERNAL_ERROR
            });
          }
        }
      );
      /* eslint-disable @typescript-eslint/no-explicit-any */
    } catch (error: any) {
      sendSentryLog(
        SENTRY_LOG_LEVEL.ERROR,
        "Failed to login",
        undefined,
        undefined,
        undefined,
        { error }
      );
      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  };

  useEffect(() => {
    // ✅ Only run when status transitions to AUTHENTICATED (i.e. after useLogin
    // sets it). At this point the server has already set the auth cookie in the
    // login response, so authorize will succeed.
    if (authContextInfo.auth.status !== AUTH_STATUS.AUTHENTICATED) {
      return;
    }

    (async () => {
      try {
        const { authorize } = await useAuthorizeMutation.mutateAsync();
        const { membership } = authorize;

        updateAuthContextInfo({
          ...authContextInfo,
          auth: {
            authorized: true,
            status: AUTH_STATUS.AUTHENTICATED
          },
          membership: membership ?? MembershipStatus.NONE
        });

        redirectFromLoginSuccess();
      } catch (e) {
        console.error("Failed to authorize after login", e);
        updateAuthContextInfo({
          ...authContextInfo,
          auth: { status: AUTH_STATUS.UNAUTHENTICATED }
        });
        if (e instanceof Error && e.message !== SUPER_ADMIN_NOT_ALLOWED_ERROR) {
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
        }
      }
    })();
    // ✅ Only re-run when auth status changes — not on every render
  }, [authContextInfo.auth.status]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: {
          xs: "column",
          sm: "column",
          md: "row"
        },
        width: "100%",
        minHeight: "100vh",
        height: "100vh"
      }}
    >
      {/* Left side */}
      <Box
        sx={{
          display: { xs: "none", sm: "none", md: "flex" },
          width: { md: "50%" },
          minHeight: { md: "100vh" },
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        <AuthSidePanel />
      </Box>

      {/* Right side */}
      <AuthRightSidePanel>
        {(authContextInfo.auth.status === AUTH_STATUS.VERIFY_EMAIL_REQUIRED ||
          authContextInfo.auth.status ===
            AUTH_STATUS.EMAIL_VERIFICATION_AND_PASSWORD_CHANGE_REQUIRED) &&
          loginInfo && (
            <OtpVerification
              otpType="email"
              onBackToLogin={backToLogin}
              handleSubmitOtp={handleSubmitOtp}
            />
          )}
        {authContextInfo.auth.status === AUTH_STATUS.UNAUTHENTICATED && (
          <LoginForm setLoginInfo={setLoginInfo} />
        )}
        {authContextInfo.auth.status ===
          AUTH_STATUS.CHANGE_PASSWORD_REQUIRED && (
          <LoginChangePassword onChangeSuccess={backToLogin} />
        )}
      </AuthRightSidePanel>
    </Box>
  );
};

export default Login;
