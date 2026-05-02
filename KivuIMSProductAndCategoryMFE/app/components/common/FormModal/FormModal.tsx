import React from "react";
import { Box, IconButton, Modal, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

export interface FormModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ReactNode;
  /** Optional actions in header (e.g. Print button), shown before close button */
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Max width in px or breakpoint key */
  maxWidth?: number | "xs" | "sm" | "md" | "lg" | "xl";
  /** Additional sx for Box (e.g. print styles) */
  BoxSx?: object;
  /** Optional data-testid for E2E (e.g. add-product-modal) */
  dataTestId?: string;
}

/** Shared field styling for form inputs inside FormModal */
export const formFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    backgroundColor: "grey.50",
    "&:hover": { backgroundColor: "grey.100" },
    "&.Mui-focused": { backgroundColor: "background.paper" }
  }
};

/** Shared section title styling */
export const formSectionTitleSx = {
  fontSize: "0.75rem",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase" as const,
  color: "text.secondary",
  mb: 1.5,
  display: "block"
};

/** Shared scrollbar styles for modal content - matches app.css */
export const formModalScrollbarSx = {
  "&::-webkit-scrollbar": {
    width: "8px"
  },
  "&::-webkit-scrollbar-track": {
    backgroundColor: "#f1f1f1",
    borderRadius: "10px"
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "#888",
    borderRadius: "10px",
    "&:hover": {
      backgroundColor: "#555"
    }
  }
};

const FormModal: React.FC<FormModalProps> = ({
  open,
  onClose,
  title,
  icon,
  headerActions,
  children,
  footer,
  maxWidth,
  BoxSx = {},
  dataTestId
}) => {
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));

  const maxWidthValue =
    typeof maxWidth === "number"
      ? maxWidth
      : maxWidth && maxWidth in theme.breakpoints.values
        ? theme.breakpoints.values[
            maxWidth as keyof typeof theme.breakpoints.values
          ]
        : 600;

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        className="modal-styles"
        {...(dataTestId && { "data-testid": dataTestId })}
        sx={{
          maxWidth: maxWidthValue,
          /**
           * `.modal-styles` adds padding on all sides; footer already uses vertical padding,
           * so keeping default modal bottom padding stacks ~48px under the buttons vs ~16px
           * above the divider — strip outer bottom padding when a footer is shown.
           */
          ...(footer ? { pb: 0 } : {}),
          ...BoxSx
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: matchMD ? 2 : 3,
            pb: 2,
            borderBottom: "1px solid",
            borderColor: "divider",
            flexShrink: 0
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {icon}
            <Typography
              variant={matchMD ? "h6" : "h5"}
              fontWeight="bold"
              color="textPrimary"
            >
              {title}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {headerActions}
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Scrollable Content Area */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            p: matchMD ? 2 : 3,
            pt: 2,
            display: "flex",
            flexDirection: "column",
            ...formModalScrollbarSx
          }}
        >
          {children}
        </Box>

        {/* Fixed Action Buttons */}
        {footer && (
          <Box
            sx={{
              display: "flex",
              flexDirection: matchMD ? "column" : "row",
              gap: matchMD ? 1 : 2,
              px: matchMD ? 2 : 3,
              pt: 3,
              pb: 2,
              borderTop: "1px solid",
              borderColor: "divider",
              flexShrink: 0,
              backgroundColor: "background.paper"
            }}
          >
            {footer}
          </Box>
        )}
      </Box>
    </Modal>
  );
};

export default FormModal;
