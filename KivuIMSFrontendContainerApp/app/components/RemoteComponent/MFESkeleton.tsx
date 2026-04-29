import React from "react";
import { CircularProgress, Typography, useTheme } from "@mui/material";
import { motion } from "framer-motion";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";
import { BRAND_COLOR } from "../common/constants/colors";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

const MotionDiv = motion.div;

const MFESkeleton: React.FC = () => {
  const { t } = useKivunovaTranslation();
  const theme = useTheme();
  const isLight = theme.palette.mode === "light";
  const backgroundGradient = `linear-gradient(165deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 50%, ${isLight ? "#f5f4f8" : theme.palette.background.default} 100%)`;

  const containerStyle = {
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    paddingLeft: 24,
    paddingRight: 24,
    boxSizing: "border-box" as const,
    background: backgroundGradient
  };

  return (
    <MotionDiv
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={containerStyle}
      data-testid="mfe-skeleton"
      aria-busy="true"
      role="progressbar"
      aria-label="Loading content"
    >
      <MotionDiv
        variants={itemVariants}
        animate={{
          scale: [1, 1.04, 1],
          opacity: [0.92, 1, 0.92]
        }}
        transition={{
          scale: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
          opacity: { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
        }}
      >
        <CircularProgress
          size={52}
          thickness={3.6}
          sx={{ color: BRAND_COLOR }}
        />
      </MotionDiv>

      <MotionDiv variants={itemVariants} style={{ textAlign: "center" }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "text.primary",
            m: 0
          }}
        >
          {t("mfe-skeleton-title", "Hang tight")}
        </Typography>
      </MotionDiv>

      <MotionDiv
        variants={itemVariants}
        style={{ textAlign: "center", maxWidth: 280 }}
      >
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            fontWeight: 500,
            lineHeight: 1.6,
            letterSpacing: "0.01em",
            m: 0
          }}
        >
          {t("mfe-skeleton-message", "We're loading your experience…")}
        </Typography>
      </MotionDiv>
    </MotionDiv>
  );
};

export default MFESkeleton;
