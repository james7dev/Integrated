import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  useTheme,
  Button,
  Modal,
  IconButton
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import CloseIcon from "@mui/icons-material/Close";
import QrCodeIcon from "@mui/icons-material/QrCode";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { QRCodeSVG } from "qrcode.react";
import NoProductItemDetailFound from "./NoProductItemDetailFound";
import CommonLoader from "../common/CommonLoader/CommonLoader";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import useMediaQuery from "@mui/material/useMediaQuery";
import { getProductItemDetailFields } from "./utils/productUtils";
import {
  useGetProductItemDetail,
  useDeleteProductItem
} from "../../hooks/api/useProductItem";
import { useGetProductDetail } from "../../hooks/api/useProduct";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import EditProductItemModal from "./EditProductItemModal";
import { isProductItemReservedOrSold } from "./utils/productItemLifecycle";
import {
  PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";

const ProductItemDetail: React.FC = () => {
  const { itemId: id, productId: routeProductId } = useParams<{
    itemId: string;
    productId: string;
  }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));
  const [openQRModal, setOpenQRModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const { t } = useKivunovaTranslation();
  const deleteProductItem = useDeleteProductItem();

  const productItem = useSelector(
    (state: RootState) => state.productItems.productItemDetail
  );
  const productDetail = useSelector(
    (state: RootState) => state.products.productDetail
  );
  const getProductItemDetail = useGetProductItemDetail();
  const getProductDetail = useGetProductDetail();

  // Fetch product item detail on mount
  useEffect(() => {
    if (id) {
      getProductItemDetail.mutate({ id });
    }
  }, [id]);

  // Fetch parent product when productItem is loaded
  useEffect(() => {
    if (productItem?.productId) {
      getProductDetail.mutate({ id: productItem.productId });
    }
  }, [productItem?.productId]);

  const product =
    productDetail?.id === productItem?.productId ? productDetail : undefined;

  const itemLocked = isProductItemReservedOrSold(productItem?.state);

  const refreshItemDetail = () => {
    if (id) {
      getProductItemDetail.mutate({ id });
    }
  };

  const handleConfirmDelete = async () => {
    if (!productItem?.id) return;
    const ok = await deleteProductItem.mutateAsync({ id: productItem.id });
    if (ok) {
      const pid = routeProductId || productItem.productId;
      const path = PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL.replace(
        ":productId",
        pid
      );
      navigate(`/${PORTAL_PREFIX}/${path}`);
    }
    setOpenDeleteConfirm(false);
  };

  const isLoading =
    getProductItemDetail.isPending ||
    (!!productItem?.productId && getProductDetail.isPending);

  if (isLoading) {
    return (
      <CommonLoader
        loadingMessage={t(
          "product-item-detail-loading",
          "Fetching product item details..."
        )}
      />
    );
  }

  if (!productItem) {
    return <NoProductItemDetailFound />;
  }

  // Get fields array for display
  const fields = getProductItemDetailFields(productItem, product);

  return (
    <Box sx={{ color: "black" }}>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        flexDirection={matchMD ? "column" : "row"}
        alignItems="center"
        mb={3}
        flexWrap="wrap"
      >
        <Typography
          variant="h5"
          fontWeight="bold"
          textAlign={matchMD ? "center" : "left"}
        >
          {t("product-item-detail-title", "Product Item:")} {productItem.id}
        </Typography>

        <Box
          display="flex"
          justifyContent={matchMD ? "center" : "flex-end"}
          alignItems="center"
          width={matchMD ? "100%" : "auto"}
          gap={2}
          mt={{ xs: 2, md: 0 }}
          flexWrap="wrap"
        >
          <Button
            variant="outlined"
            startIcon={<EditOutlinedIcon />}
            onClick={() => setOpenEditModal(true)}
            disabled={itemLocked}
            sx={{
              textTransform: "none",
              borderColor: BRAND_COLOR,
              color: BRAND_COLOR,
              "&:hover": {
                borderColor: BRAND_HOVER,
                backgroundColor: BRAND_HOVER,
                color: "white"
              }
            }}
          >
            {t("edit", "Edit")}
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteOutlineOutlinedIcon />}
            onClick={() => setOpenDeleteConfirm(true)}
            disabled={itemLocked}
            sx={{ textTransform: "none" }}
          >
            {t("delete", "Delete")}
          </Button>
          <Button
            variant="contained"
            startIcon={<QrCodeIcon />}
            onClick={() => setOpenQRModal(true)}
            sx={{
              backgroundColor: BRAND_COLOR,
              "&:hover": {
                backgroundColor: BRAND_HOVER,
                opacity: 0.8
              },
              textTransform: "none"
            }}
          >
            {t("product-item-detail-view-qr-code", "View QR Code")}
          </Button>
          <Box
            component="button"
            onClick={() => navigate(-1)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              color: BRAND_COLOR,
              "&:hover": {
                opacity: 0.8
              },
              textTransform: "none",
              fontSize: "14px",
              fontWeight: 500
            }}
          >
            <ArrowBackOutlinedIcon fontSize="small" />
            {t("product-item-detail-back", "Back")}
          </Box>
        </Box>
      </Box>

      {itemLocked && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t(
            "product-item-locked-hint",
            "This item is reserved or sold and cannot be edited or deleted."
          )}
        </Typography>
      )}

      {/* Detail Card */}
      <Paper
        elevation={1}
        sx={{
          p: 2,
          borderRadius: 2,
          overflow: "hidden"
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr"
          }}
        >
          {fields.map(([label, value], index) => (
            <Box
              key={label}
              sx={{
                width: "100%",
                padding: "12px 16px",
                display: "flex",
                borderBottom:
                  index === fields.length - 1 ? "none" : "1px solid #e0e0e0"
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  borderRight: "0.5px solid #e0e0e0",
                  p: 1.5,
                  bgcolor: "white"
                }}
              >
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="text.secondary"
                >
                  {label}:
                </Typography>
              </Box>
              <Box
                sx={{
                  flex: 2,
                  p: 1.5,
                  bgcolor: "white"
                }}
              >
                <Typography variant="body2">{value ?? "-"}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* QR Code Modal */}
      <Modal
        open={openQRModal}
        onClose={() => setOpenQRModal(false)}
        aria-labelledby="qr-code-modal-title"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
            width: matchMD ? "90%" : 400,
            display: "flex",
            flexDirection: "column",
            alignItems: "center"
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              mb: 3
            }}
          >
            <Typography id="qr-code-modal-title" variant="h6" fontWeight="bold">
              {t("product-item-detail-qr-code-modal-title", "QR Code")}
            </Typography>
            <IconButton
              onClick={() => setOpenQRModal(false)}
              size="small"
              sx={{
                "&:hover": {
                  backgroundColor: "action.hover"
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <QRCodeSVG value={productItem.id} size={matchMD ? 200 : 250} />
          <Typography
            variant="body1"
            sx={{
              mt: 3,
              fontWeight: 600,
              textAlign: "center",
              color: "text.primary"
            }}
          >
            {productItem.id}
          </Typography>
          {product?.name && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, textAlign: "center" }}
            >
              {product.name}
            </Typography>
          )}
        </Box>
      </Modal>

      {productItem && !itemLocked && (
        <EditProductItemModal
          open={openEditModal}
          onClose={() => setOpenEditModal(false)}
          item={productItem}
          onSaved={refreshItemDetail}
        />
      )}

      <Modal
        open={openDeleteConfirm}
        onClose={() => setOpenDeleteConfirm(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            borderRadius: 2,
            p: 4,
            maxWidth: 400,
            width: "90%",
            boxShadow: 24,
            textAlign: "center",
            color: "black"
          }}
        >
          <Typography variant="h6" mb={1}>
            {t(
              "delete-product-item-confirm-title",
              "Remove this product item from inventory?"
            )}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {t(
              "delete-product-item-confirm-subtitle",
              "This cannot be undone. Reserved or sold items cannot be deleted."
            )}
          </Typography>
          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="outlined"
              onClick={() => setOpenDeleteConfirm(false)}
              disabled={deleteProductItem.isPending}
              sx={{ textTransform: "none" }}
            >
              {t("cancel", "Cancel")}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleConfirmDelete}
              disabled={deleteProductItem.isPending}
              sx={{ textTransform: "none" }}
            >
              {t("delete", "Delete")}
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default ProductItemDetail;
