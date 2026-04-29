import React, { useContext } from "react";
import { useNavigate } from "react-router";
import { Box, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import {
  PAGE_PORTAL_DASHBOARD,
  PAGE_ROUTE_LOGIN,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import { PAGE_ROUTE_DOWNLOAD_APPS } from "../constants/publicRoutes";
import { isEmbeddedShellActive } from "../Utils/embeddedShellSession";
import { ImsLogo } from "../assets";
import AuthContext from "../context/authContext";
import AppButton from "./common/AppButton";
import { AUTH_STATUS } from "../context/enums/authEnums";
import AnimatedContainer from "./common/AnimatedContainer";
import {
  authBackgroundContainerSx,
  authOrb1Sx,
  authOrb2Sx
} from "./common/AuthSidePanel/authBackgroundStyles";

const Welcome = () => {
  const navigate = useNavigate();
  const { language, defaultLang } = useContext(KivuI18nContext);
  const { authContextInfo } = useContext(AuthContext);
  const { t } = useKivunovaTranslation();

  const handleGetStarted = () => {
    const path =
      authContextInfo.auth.status === AUTH_STATUS.AUTHENTICATED
        ? `${PORTAL_PREFIX}${PAGE_PORTAL_DASHBOARD}`
        : PAGE_ROUTE_LOGIN;
    navigate(localizedPath(path, language, defaultLang));
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        px: { xs: 2, sm: 3 },
        ...authBackgroundContainerSx
      }}
    >
      {/* Orbs – same as Membership homepage */}
      <Box sx={authOrb1Sx} />
      <Box sx={authOrb2Sx} />

      {/* Content above orbs */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          flex: 1,
          width: "100%"
        }}
      >
        <AnimatedContainer hoverEffect>
          <Box
            component="img"
            src={ImsLogo}
            alt="Kivu IMS Logo"
            sx={{
              width: { xs: 280, sm: 340, md: 400 },
              height: "auto",
              mb: 4,
              filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.12))"
            }}
          />
        </AnimatedContainer>

        <AnimatedContainer
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.6,
            delay: 0.25,
            ease: [0.25, 0.46, 0.45, 0.94]
          }}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
        >
          <Typography
            variant="h4"
            fontWeight={700}
            gutterBottom
            sx={{
              color: "white",
              textShadow: "0 1px 2px rgba(0,0,0,0.1)",
              letterSpacing: "-0.02em"
            }}
          >
            {t("welcome-to-ims-heading-text", "Welcome to Kivunova IMS")}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              mb: 5,
              color: "rgba(255,255,255,0.95)",
              maxWidth: 420,
              mx: "auto",
              lineHeight: 1.6
            }}
          >
            {t(
              "welcome-to-ims-intro-text",
              "A simplified inventory management to drive business growth and strategically scale operations"
            )}
          </Typography>
          <AppButton
            variant="primary"
            size="large"
            onClick={handleGetStarted}
            endIcon={<ArrowForwardIcon />}
            data-testid="login-link"
            sx={{
              backgroundColor: "white",
              color: "primary.main",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.95)",
                color: "primary.main"
              },
              px: 4,
              py: 1.5
            }}
          >
            {t("get-started-button", "Get Started")}
          </AppButton>
          {!isEmbeddedShellActive() && (
            <Typography
              component="button"
              type="button"
              onClick={() =>
                navigate(
                  localizedPath(PAGE_ROUTE_DOWNLOAD_APPS, language, defaultLang)
                )
              }
              sx={{
                mt: 2,
                display: "block",
                mx: "auto",
                color: "rgba(255,255,255,0.9)",
                textDecoration: "underline",
                cursor: "pointer",
                background: "none",
                border: "none",
                font: "inherit",
                fontSize: "0.95rem"
              }}
            >
              {t(
                "welcome-download-apps-link",
                "Download apps for Windows, Mac, iPhone & Android"
              )}
            </Typography>
          )}
        </AnimatedContainer>
      </Box>
    </Box>
  );
};

export default Welcome;
