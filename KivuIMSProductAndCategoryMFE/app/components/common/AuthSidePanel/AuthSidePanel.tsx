import { Box, Typography } from "@mui/material";
import { ImsLogo } from "../../../assets";
import React from "react";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";
import { motion } from "framer-motion";
import AnimatedContainer from "../AnimatedContainer";

const AuthSidePanel = () => {
  const { t } = useKivunovaTranslation();

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",

        background: "linear-gradient(to bottom, #6f49c9, #f3f4f6)",
        color: "white",

        // 🔑 layout role (do NOT center the column itself)
        display: "flex",
        flexDirection: "column",

        position: "relative",
        p: { md: 4 }
      }}
      data-testid="auth-left-panel"
    >
      {/* Centered content */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center"
        }}
      >
        <AnimatedContainer hoverEffect>
          <Box sx={{ mb: 4 }}>
            <img
              src={ImsLogo}
              alt="Kivu IMS Logo"
              style={{
                width: "100%",
                maxWidth: 400,
                filter: "drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3))"
              }}
              data-testid="auth-logo"
            />
          </Box>
        </AnimatedContainer>
        <AnimatedContainer
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.8,
            delay: 0.3,
            ease: [0.25, 0.4, 0.25, 1]
          }}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
        >
          <Typography
            variant="h5"
            fontWeight={600}
            sx={{
              maxWidth: 520,
              px: 2,
              lineHeight: 1.8,
              letterSpacing: "0.02em",
              fontSize: { xs: "1.25rem", sm: "1.5rem", md: "1.2rem" }
            }}
            data-testid="auth-left-text"
          >
            {t(
              "auth-side-panel-intro-text",
              "Re-imagining inventory management experience with advance data analytics for optimum performance"
            )}
          </Typography>
        </AnimatedContainer>
      </Box>

      {/* Footer (desktop only) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.6 }}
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
            textAlign="center"
            data-testid="auth-left-footer"
          >
            © kivunova 2025
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
};

export default AuthSidePanel;
