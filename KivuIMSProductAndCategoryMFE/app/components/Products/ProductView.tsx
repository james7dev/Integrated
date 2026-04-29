import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Tabs,
  Tab,
  Typography,
  useTheme,
  Tooltip
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { useParams } from "react-router-dom";
import EditProductModal from "./EditProductModal";
import DeleteProductModal from "./DeleteProductModal";
import { ProductTabsConfig } from "./constants/productTabsConfig";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  useGetProductDetail,
  useHasActiveProductItems
} from "../../hooks/api/useProduct";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import NoProductDetailFound from "./NoProductDetailFound";
import CommonLoader from "../common/CommonLoader/CommonLoader";

const ProductView: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const product = useSelector(
    (state: RootState) => state.products.productDetail
  );
  const { t } = useKivunovaTranslation();
  const getProductDetailMutation = useGetProductDetail();
  const { hasActive, loading: checkingItems } =
    useHasActiveProductItems(productId);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [tab, setTab] = useState(0);
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    (async () => {
      try {
        if (productId) {
          await getProductDetailMutation.mutateAsync({ id: productId });
        }
      } catch (error) {
        console.error("Failed to fetch product details", error);
      }
    })();
  }, [productId]);

  if (getProductDetailMutation.isPending) {
    return (
      <CommonLoader
        loadingMessage={t("loading-products", "Loading products...")}
      />
    );
  }

  if (!product) {
    return <NoProductDetailFound />;
  }

  const tabsConfig = ProductTabsConfig(product);

  return (
    <Box sx={{ color: "black", pt: 2 }}>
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
          {product.name}
        </Typography>

        <Box
          display="flex"
          justifyContent={matchMD ? "center" : "flex-end"}
          alignItems="center"
          width={matchMD ? "100%" : "auto"}
          gap={2}
          mt={{ xs: 2, md: 0 }}
        >
          <Button
            variant="text"
            startIcon={<EditOutlinedIcon />}
            onClick={() => setOpenEdit(true)}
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
            {t("edit", "Edit")}
          </Button>

          {/* Delete: reserve space while checking so header/tabs don’t remount mid-interaction (E2E + layout stability) */}
          <Box data-testid="product-detail-delete-slot">
            {checkingItems ? (
              <Box sx={{ minWidth: 140, height: 36.5 }} aria-hidden />
            ) : (
              <Tooltip
                title={
                  hasActive
                    ? t(
                        "delete-product.has-active-items-tooltip",
                        "This product has active inventory items. Sell or remove all items before deleting."
                      )
                    : ""
                }
                arrow
              >
                {/* span needed so Tooltip works on a disabled button */}
                <span>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteOutlineOutlinedIcon />}
                    onClick={() => setOpenDelete(true)}
                    disabled={hasActive}
                    sx={{ textTransform: "none" }}
                  >
                    {t("delete", "Delete")}
                  </Button>
                </span>
              </Tooltip>
            )}
          </Box>
        </Box>
      </Box>

      {/* Tabs Header */}
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          mb: 3,
          "& .MuiTab-root": {
            textTransform: "none"
          },
          "& .MuiTabs-indicator": { backgroundColor: BRAND_COLOR }
        }}
        aria-label="Product tabs"
      >
        {tabsConfig.map(({ id, defaultLabel, ariaControls }) => (
          <Tab
            key={id}
            data-testid={id === 0 ? "product-tab-details" : "product-tab-items"}
            label={<Typography variant="body1">{defaultLabel}</Typography>}
            id={`product-tab-${id}`}
            aria-controls={ariaControls}
            sx={{
              textTransform: "none",
              color: "black",
              "&.Mui-selected": { color: BRAND_COLOR },
              "&:hover": { color: BRAND_HOVER }
            }}
          />
        ))}
      </Tabs>

      {/* Tab Panels */}
      {tabsConfig.map(
        ({ id, content }) =>
          tab === id && (
            <Box
              key={id}
              id={`product-tabpanel-${id}`}
              role="tabpanel"
              aria-labelledby={`product-tab-${id}`}
              sx={{ mt: 2 }}
            >
              {content}
            </Box>
          )
      )}

      {/* Modals */}
      <EditProductModal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        product={product}
      />
      {product && (
        <DeleteProductModal
          open={openDelete}
          onClose={() => setOpenDelete(false)}
          product={product}
        />
      )}
    </Box>
  );
};

export default ProductView;
