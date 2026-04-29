import React, { useState } from "react";
import { Box, Typography, Button } from "@mui/material";
import AddPlanModal from "./AddPlanModal";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";

interface NoPlanFoundProps {
  onAddClick?: () => void;
}

const NoPlanFound: React.FC<NoPlanFoundProps> = ({ onAddClick }) => {
  const { t } = useKivunovaTranslation();
  const [openAddModal, setOpenAddModal] = useState(false);

  const handleAddClick = () => {
    if (onAddClick) {
      onAddClick();
    } else {
      setOpenAddModal(true);
    }
  };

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
      }}
    >
      <Typography variant="h5" fontWeight="bold" mb={2}>
        {t("no-plan-found-title", "No plans found")}
      </Typography>
      <Typography color="text.secondary" mb={3}>
        {t(
          "no-plan-found-description-line1",
          "It looks like there are no subscription plans configured yet.",
        )}
        <br />
        {t(
          "no-plan-found-description-line2",
          "Click below to create your first plan.",
        )}
      </Typography>

      <Button
        variant="contained"
        onClick={handleAddClick}
        sx={{
          backgroundColor: BRAND_COLOR,
          flex: 1,
          "&:hover": {
            backgroundColor: BRAND_HOVER,
            opacity: 0.8,
          },
          textDecoration: "none",
        }}
      >
        {t("no-plan-found-create-button", "Create New Plan")}
      </Button>

      <AddPlanModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
      />
    </Box>
  );
};

export default NoPlanFound;
