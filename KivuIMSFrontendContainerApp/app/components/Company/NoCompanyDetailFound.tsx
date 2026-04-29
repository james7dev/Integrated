import React from "react";
import { Box, Typography } from "@mui/material";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";

const NoCompanyDetailFound: React.FC = () => {
  const { t } = useKivunovaTranslation();

  return (
    <Box
      sx={{
        p: 5,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        height: "70vh",
        color: "black"
      }}
    >
      <Typography color="textPrimary" variant="h5" fontWeight="bold" mb={2}>
        {t("company-not-found-title", "Company not found")}
      </Typography>
      <Typography color="text.secondary" mb={3}>
        {t(
          "company-not-found-description",
          "The company you're looking for doesn't exist or has been removed. Please contact admin."
        )}
      </Typography>
    </Box>
  );
};

export default NoCompanyDetailFound;
