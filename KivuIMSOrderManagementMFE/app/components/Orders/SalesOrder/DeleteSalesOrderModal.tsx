import React from "react";
import { Box, Typography, Modal, Button } from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import type { DeleteSalesOrderModalProps } from "../interfaces/modals";
import { deleteModalStyle } from "../constants/modalConstants";

const DeleteSalesOrderModal: React.FC<DeleteSalesOrderModalProps> = ({
  open,
  onClose,
  salesOrder
}) => {
  const { t } = useKivunovaTranslation();

  const handleDelete = () => {
    console.log(`Deleting sales order: ${salesOrder.id}`);
    // TODO: implement API call when delete mutation is available
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={deleteModalStyle} color="black">
        <WarningAmberRoundedIcon color="warning" sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h6" mb={1} fontSize={18}>
          {t(
            "delete-sales-order-confirm",
            "Do you really want to delete this sales order?"
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {t("order", "Order")}: {salesOrder.documentNumber}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          {t("action-cannot-be-undone", "This action cannot be undone.")}
        </Typography>

        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              backgroundColor: "white",
              color: BRAND_COLOR,
              "&:hover": {
                backgroundColor: BRAND_HOVER,
                opacity: 0.8,
                color: "white"
              },
              textTransform: "none"
            }}
          >
            {t("no", "No")}
          </Button>
          <Button
            onClick={handleDelete}
            variant="contained"
            color="error"
            sx={{ textTransform: "none" }}
          >
            {t("yes", "Yes")}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default DeleteSalesOrderModal;
