import React from "react";
import { Box, Link as MuiLink } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useResponsive } from "./useResponsive";
import { BRAND_COLOR, BRAND_HOVER } from "@kivunova/kivufrontendcommon";

type PageActionBarAlign = "start" | "center" | "end";

export interface PageActionBarProps {
  children: React.ReactNode;
  align?: PageActionBarAlign;
  modalFooter?: boolean;
  inline?: boolean;
  fullWidth?: boolean;
  sx?: React.ComponentProps<typeof Box>["sx"];
}

export interface BackLinkProps {
  to: string;
  label?: string;
  always?: boolean;
}

export const BackLink: React.FC<BackLinkProps> = ({
  to,
  label = "Back",
  always = false,
}) => (
  <MuiLink
    component={RouterLink}
    to={to}
    underline="none"
    aria-label={label}
    sx={{
      display: always
        ? "inline-flex"
        : { xs: "inline-flex", md: "none" },
      alignSelf: "flex-start",
      alignItems: "center",
      gap: 0.4,
      color: BRAND_COLOR,
      fontWeight: 500,
      fontSize: "0.8125rem",
      lineHeight: 1.2,
      py: 0.25,
      transition: "opacity 0.15s ease, color 0.15s ease",
      opacity: 0.9,
      "&:hover": {
        color: BRAND_HOVER,
        opacity: 1,
      },
    }}
  >
    <ArrowBackIcon sx={{ fontSize: 15, flexShrink: 0 }} />
    {label}
  </MuiLink>
);

const PageActionBar: React.FC<PageActionBarProps> & {
  BackLink: typeof BackLink;
} = ({
  children,
  align = "end",
  modalFooter = false,
  inline = false,
  fullWidth = false,
  sx,
}) => {
  const { isMobile, isTouch } = useResponsive();
  const minH = isTouch ? 44 : 36;

  if (inline) {
    return (
      <Box
        sx={{
          display: "inline-flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          alignItems: "center",
          gap: 0.5,
          "& > *": { minHeight: minH, minWidth: minH },
          ...sx,
        }}
      >
        {children}
      </Box>
    );
  }

  if (modalFooter) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row-reverse",
          gap: isMobile ? 1 : 1.5,
          width: "100%",
          pt: 2.5,
          mt: 1,
          borderTop: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
          "& > *": {
            width: isMobile ? "100% !important" : "auto",
            minHeight: minH,
            flexShrink: 0,
          },
          ...sx,
        }}
      >
        {children}
      </Box>
    );
  }

  const justifyMap: Record<PageActionBarAlign, string> = {
    start:  "flex-start",
    center: "center",
    end:    "flex-end",
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        flexWrap: isMobile ? "nowrap" : "wrap",
        gap: 1,
        justifyContent: isMobile ? "flex-start" : justifyMap[align],
        alignItems: isMobile ? "stretch" : "center",
        width: isMobile || fullWidth ? "100%" : "auto",
        maxWidth: isMobile ? 360 : "none",
        "& > *": {
          width: isMobile ? "100% !important" : "auto",
          minHeight: minH,
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

PageActionBar.BackLink = BackLink;

export default PageActionBar;
