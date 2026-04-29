import React from "react";
import { Box, Typography, Modal, Button } from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import { Supplier } from "./types/supplier";
import { useDeleteSupplier } from "../../hooks/api/useSupplier";
import { LoadingButton } from "@mui/lab";

interface DeleteSupplierModalProps {
  open: boolean;
  onClose: () => void;
  supplier: Supplier;
}

const modalStyle = {
  position: "absolute" as const,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  borderRadius: 2,
  p: 4,
  maxWidth: 400,
  minWidth: 250,
  boxShadow: 24,
  textAlign: "center"
};

const DeleteSupplierModal: React.FC<DeleteSupplierModalProps> = ({
  open,
  onClose,
  supplier
}) => {
  const { t } = useKivunovaTranslation();
  const deleteSupplier = useDeleteSupplier();

  const handleDelete = async () => {
    try {
      await deleteSupplier.mutateAsync(supplier.id);
      onClose();
    } catch (err) {
      console.error("❌ Failed to delete supplier:", err);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle} color="black">
        <WarningAmberRoundedIcon color="warning" sx={{ fontSize: 48, mb: 2 }} />

        <Typography variant="h6" mb={1} fontSize={18} fontWeight={600}>
          {t("delete-supplier", "Delete Supplier")}
        </Typography>

        <Typography variant="body2" color="text.secondary" mb={3}>
          {t("delete-supplier-confirmation", "Are you sure you want to delete")}{" "}
          <strong>{supplier.name}</strong>?{" "}
          {t("delete-supplier-warning", "This action cannot be undone.")}
        </Typography>

        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              backgroundColor: "white",
              color: BRAND_COLOR,
              border: `1px solid ${BRAND_COLOR}`,
              "&:hover": {
                backgroundColor: BRAND_HOVER,
                color: "white"
              },
              textTransform: "none",
              borderRadius: 2
            }}
          >
            {t("no", "No")}
          </Button>

          <LoadingButton
            onClick={handleDelete}
            variant="contained"
            color="error"
            sx={{
              textTransform: "none",
              borderRadius: 2,
              "&:hover": { opacity: 0.9 }
            }}
            loading={deleteSupplier.isPending}
          >
            {deleteSupplier.isPending
              ? t("deleting", "Deleting...")
              : t("yes-delete", "Yes, Delete")}
          </LoadingButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default DeleteSupplierModal;
