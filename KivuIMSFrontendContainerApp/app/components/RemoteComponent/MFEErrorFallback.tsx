import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";
import AppButton from "../common/AppButton";

interface MFEErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

const MFEErrorFallback: React.FC<MFEErrorFallbackProps> = ({
  error,
  resetErrorBoundary
}) => {
  const { t } = useKivunovaTranslation();

  // Check if it's a network/loading error
  const isNetworkError =
    error.message.includes("Failed to fetch") ||
    error.message.includes("Loading script failed") ||
    error.message.includes("Unexpected token") ||
    error.message.includes("MIME type");

  const errorMessage = isNetworkError
    ? t(
        "mfe-error-network",
        "Unable to load the module. Please check your connection and try again."
      )
    : t(
        "mfe-error-generic",
        "An error occurred while loading this module. Please try refreshing the page."
      );

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      width="100%"
      minHeight="60vh"
      p={3}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          maxWidth: 500,
          textAlign: "center",
          borderRadius: 2
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 64, color: "error.main", mb: 2 }} />
        <Typography variant="h5" gutterBottom fontWeight="bold">
          {t("mfe-error-title", "Module Loading Error")}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {errorMessage}
        </Typography>
        <AppButton
          variant="primary"
          startIcon={<RefreshIcon />}
          onClick={resetErrorBoundary}
          sx={{ mt: 2 }}
        >
          {t("mfe-error-retry", "Retry")}
        </AppButton>
        {process.env.NODE_ENV === "development" && (
          <Box sx={{ mt: 3, p: 2, bgcolor: "grey.100", borderRadius: 1 }}>
            <Typography
              variant="caption"
              display="block"
              color="text.secondary"
            >
              <strong>
                {t("mfe-error-dev-details", "Development Error Details")}:
              </strong>
            </Typography>
            <Typography
              variant="caption"
              component="pre"
              sx={{
                mt: 1,
                textAlign: "left",
                fontSize: "0.75rem",
                overflow: "auto",
                maxHeight: 150
              }}
            >
              {error.message}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default MFEErrorFallback;
