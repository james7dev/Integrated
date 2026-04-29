import React from "react";
import { Box, Typography, Modal, Button } from "@mui/material";
import { LoadingButton } from "@mui/lab";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useNavigate } from "react-router-dom";
import { Product } from "./types/products";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation,
  PAGE_PORTAL_INVENTORY_PRODUCT,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import { useDeleteProduct } from "../../hooks/api/useProduct";

interface DeleteProductModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
}

const modalStyle = {
  position: "absolute" as const,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  borderRadius: 2,
  p: 4,
  maxWidth: 440,
  minWidth: 200,
  boxShadow: 24,
  textAlign: "center",
  color: "black"
};

const DeleteProductModal: React.FC<DeleteProductModalProps> = ({
  open,
  onClose,
  product
}) => {
  const { t } = useKivunovaTranslation();
  const navigate = useNavigate();
  const deleteProduct = useDeleteProduct();

  const busy = deleteProduct.isPending;

  const handleDelete = async () => {
    try {
      const ok = await deleteProduct.mutateAsync({ id: product.id });
      if (ok) {
        onClose();
        navigate(`/${PORTAL_PREFIX}/${PAGE_PORTAL_INVENTORY_PRODUCT}`);
      }
    } catch {
      // error already handled inside useDeleteProduct
    }
  };

  return (
    <Modal open={open} onClose={busy ? undefined : onClose}>
      <Box sx={modalStyle}>
        <WarningAmberRoundedIcon color="warning" sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h6" mb={1} fontSize={18}>
          {t(
            "delete-product.confirm-title",
            "Do you really want to delete this product?"
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {t(
            "delete-product.confirm-require-items-cleared",
            "Every product item must be sold or removed from inventory before you can delete the product."
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          {t(
            "delete-product.confirm-subtitle",
            "This action cannot be undone."
          )}
        </Typography>

        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            onClick={onClose}
            variant="outlined"
            disabled={busy}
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
          <LoadingButton
            onClick={handleDelete}
            variant="contained"
            color="error"
            loading={busy}
            sx={{ textTransform: "none" }}
          >
            {t("yes", "Yes")}
          </LoadingButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default DeleteProductModal;
