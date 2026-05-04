import { Box, Typography } from "@mui/material";
import { ImsLogo } from "../../../assets";
import React, { useContext } from "react";
import { useNavigate } from "react-router";
import {
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import { PAGE_ROUTE_DOWNLOAD_APPS } from "../../../constants/publicRoutes";
import { isEmbeddedShellActive } from "../../../Utils/embeddedShellSession";
import { motion } from "framer-motion";
import { copyrightText } from "../responsive";
import AnimatedContainer from "../AnimatedContainer";
import {
  authBackgroundContainerSx,
  authOrb1Sx,
  authOrb2Sx
} from "./authBackgroundStyles";

const AuthSidePanel = () => {
  const navigate = useNavigate();
  const { language, defaultLang } = useContext(KivuI18nContext);
  const { t } = useKivunovaTranslation();

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        p: { md: 4 },
        ...authBackgroundContainerSx
      }}
      data-testid="auth-left-panel"
    >
      {/* Orbs – same as Membership homepage (135deg gradient, float animation) */}
      <Box sx={authOrb1Sx} />
      <Box sx={authOrb2Sx} />

      {/* Centered content */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          position: "relative",
          zIndex: 1
        }}
      >
        <AnimatedContainer
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <Box sx={{ mb: 4 }}>
            <img
              src={ImsLogo}
              alt="Kivu IMS Logo"
              style={{
                width: "100%",
                maxWidth: 400,
                filter: "drop-shadow(0 8px 24px rgba(0, 0, 0, 0.2))"
              }}
              data-testid="auth-logo"
            />
          </Box>
        </AnimatedContainer>
        <AnimatedContainer
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.8,
            delay: 0.25,
            ease: [0.25, 0.46, 0.45, 0.94]
          }}
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
        >
          <Typography
            variant="h5"
            fontWeight={400}
            sx={{
              maxWidth: 520,
              px: 2,
              lineHeight: 1.7,
              letterSpacing: "0.02em",
              fontSize: { xs: "1.25rem", sm: "1.5rem", md: "1.2rem" },
              color: "rgba(255, 255, 255, 0.95)",
              textShadow: "0 2px 10px rgba(0,0,0,0.2)"
            }}
            data-testid="auth-left-text"
          >
            {t(
              "auth-side-panel-intro-text",
              "Re-imagining inventory management experience with advance data analytics for optimum performance"
            )}
          </Typography>
        </AnimatedContainer>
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
              mt: 3,
              display: "block",
              color: "rgba(255,255,255,0.9)",
              textDecoration: "underline",
              cursor: "pointer",
              background: "none",
              border: "none",
              font: "inherit",
              fontSize: { xs: "0.95rem", sm: "1rem" },
              textAlign: "center",
              maxWidth: 520,
              px: 2
            }}
            data-testid="auth-download-apps-link"
          >
            {t(
              "welcome-download-apps-link",
              "Download apps for Windows, Mac, iPhone & Android"
            )}
          </Typography>
        )}
      </Box>

      {/* Footer (desktop only) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        style={{ position: "relative", zIndex: 1 }}
      >
        <Box
          sx={{
            display: { xs: "none", sm: "none", md: "flex" },
            justifyContent: "center",
            pb: 2
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "rgba(255, 255, 255, 0.85)"
            }}
            data-testid="auth-left-footer"
          >
            {copyrightText("kivunova", 2024)}
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
};

export default AuthSidePanel;
