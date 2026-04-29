import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  useTheme,
  Button,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from "@mui/material";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import { Product } from "./types/products";
import { ProductItemFormData } from "./types/products";
import ProductItemRow from "./ProductItemRow";
import NoProductItemsFound from "./NoProductItemsFound";
import AddItemsInStockModal from "./AddItemsInStockModal";
import AddProductItemModal from "./AddProductItemModal";
import CommonLoader from "../common/CommonLoader/CommonLoader";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useNavigate } from "react-router-dom";
import {
  PAGE_PORTAL_INVENTORY_PRODUCT_ITEM,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import {
  useGetProductItemList,
  useCreateProductItem,
  isUserCompanyAdmin
} from "../../hooks/api/useProductItem";
import { ProductItemStatus } from "./enums/productItems";

interface ProductItemListProps {
  product: Product;
}

const ProductItemList: React.FC<ProductItemListProps> = ({ product }) => {
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));
  const { productItemList } = useSelector(
    (state: RootState) => state.productItems
  );
  const navigate = useNavigate();
  const { t } = useKivunovaTranslation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [openAddItemsModal, setOpenAddItemsModal] = useState(false);
  const [openAddItemModal, setOpenAddItemModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const {
    mutate: mutateProductItemList,
    mutateAsync: mutateProductItemListAsync,
    isPending: isProductItemListPending
  } = useGetProductItemList();
  const createProductItem = useCreateProductItem();
  const { productItemTotalElements: productItemTotalCount } = useSelector(
    (state: RootState) => state.productItems
  );
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  /** COMPANY_ADMIN: scope items to the catalog product’s store; others rely on token scope. */
  const itemListStoreId = useMemo(() => {
    if (!isUserCompanyAdmin(userDetails)) return undefined;
    const sid = product.storeId?.trim();
    return sid && sid.length > 0 ? sid : undefined;
  }, [userDetails, product.storeId]);

  // Debounce search to avoid excessive API calls; reset page with debounced value (not on initial mount)
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const isFirstSearchDebounce = useRef(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      if (!isFirstSearchDebounce.current) {
        setPage(1);
      }
      isFirstSearchDebounce.current = false;
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchItems = useCallback(() => {
    if (!product.id) return;
    mutateProductItemList({
      productId: product.id,
      nameSearch: debouncedSearch.trim() || undefined,
      status: statusFilter || undefined,
      page: page - 1,
      pageSize: itemsPerPage,
      storeId: itemListStoreId
    });
  }, [
    product.id,
    debouncedSearch,
    statusFilter,
    page,
    itemsPerPage,
    itemListStoreId,
    mutateProductItemList
  ]);

  const isFirstProductEffect = useRef(true);
  useEffect(() => {
    if (isFirstProductEffect.current) {
      isFirstProductEffect.current = false;
      return;
    }
    setPage(1);
  }, [product.id]);

  useEffect(() => {
    if (product.id) fetchItems();
  }, [product.id, statusFilter, page, debouncedSearch, fetchItems]);

  const itemsForProduct = useMemo(
    () => productItemList.filter((item) => item.productId === product.id),
    [productItemList, product.id]
  );
  const totalPages = Math.max(
    1,
    Math.ceil((productItemTotalCount ?? itemsForProduct.length) / itemsPerPage)
  );

  const handleView = (itemId: string) => {
    const route = PAGE_PORTAL_INVENTORY_PRODUCT_ITEM.replace(
      ":productId",
      product.id
    ).replace(":itemId", itemId);
    navigate(`/${PORTAL_PREFIX}/${route}`);
  };

  const handleAddItems = (itemId: string) => {
    setSelectedItemId(itemId);
    setOpenAddItemsModal(true);
  };

  const handleConfirmAddItems = async (
    quantity: number,
    totalQuantity?: number
  ): Promise<{
    createdIds: string[];
    failedCount: number;
    totalRequested: number;
  }> => {
    if (!selectedItemId) {
      throw new Error("No item selected");
    }

    // Find the base item to clone
    const baseItem = productItemList.find(
      (item) => item?.id === selectedItemId
    );

    if (!baseItem) {
      throw new Error("Base item not found");
    }

    try {
      // Prepare form data based on base item (COMPANY_ADMIN: storeId required by create hook)
      const formData: ProductItemFormData = {
        productId: baseItem.productId,
        storeId: baseItem.storeId?.trim() || product.storeId?.trim() || "",
        totalQuantity: totalQuantity ?? baseItem.totalQuantity,
        unit: (product.unit ?? product.baseUnit) as ProductItemFormData["unit"],
        purchasePrice: baseItem.purchasePrice ?? 0,
        salesPrice: baseItem.salesPrice ?? baseItem.price ?? 0,
        minSalesPrice: baseItem.minSalesPrice ?? 0,
        variationName:
          (baseItem.variationName && baseItem.variationName.trim()) ||
          product.name ||
          "Item",
        weight: baseItem.weight,
        height: baseItem.height,
        width: baseItem.width,
        color: baseItem.color,
        thickness: baseItem.thickness,
        packSize: baseItem.packSize,
        material: baseItem.material,
        packagingType: baseItem.packagingType,
        expirationDate: baseItem.expirationDate,
        productionDate: baseItem.productionDate,
        lotNumber: baseItem.lotNumber
      };

      // Create n items; use allSettled so we get a report of created vs failed
      const settled = await Promise.allSettled(
        Array.from({ length: quantity }, () =>
          createProductItem.mutateAsync({ productItem: formData })
        )
      );
      const createdIds: string[] = [];
      settled.forEach((result) => {
        if (result.status === "fulfilled" && result.value != null) {
          createdIds.push(result.value);
        }
      });
      const failedCount = quantity - createdIds.length;

      // Refresh the item list with current filters
      await mutateProductItemListAsync({
        productId: product.id,
        nameSearch: debouncedSearch.trim() || undefined,
        status: statusFilter || undefined,
        page: page - 1,
        pageSize: itemsPerPage,
        storeId: itemListStoreId
      });

      return { createdIds, failedCount, totalRequested: quantity };
    } catch (error) {
      console.error("Failed to create product items:", error);
      throw error;
    }
  };

  const handleAddItem = async () => {
    try {
      await mutateProductItemListAsync({
        productId: product.id,
        nameSearch: debouncedSearch.trim() || undefined,
        status: statusFilter || undefined,
        page: page - 1,
        pageSize: itemsPerPage,
        storeId: itemListStoreId
      });
    } catch (error) {
      console.error("Failed to refresh product items:", error);
    }
  };

  const isEmpty = !itemsForProduct.length;
  const isInitialLoad =
    isProductItemListPending && itemsForProduct.length === 0;

  // Show full-page loader only on initial load; keep modals mounted during background refresh
  if (isInitialLoad) {
    return (
      <CommonLoader
        loadingMessage={t(
          "product-item-list-loading",
          "Loading product items..."
        )}
      />
    );
  }

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      sx={{ width: "100%", color: "text.primary" }}
    >
      {/* Toolbar */}
      <Paper
        component={motion.div}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
          mb: 3
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          gap={2}
          flexDirection={matchMD ? "column" : "row"}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: 1.5,
                backgroundColor: `${BRAND_COLOR}14`
              }}
            >
              <LayersOutlinedIcon sx={{ color: BRAND_COLOR, fontSize: 22 }} />
            </Box>
            <Typography variant="h5" fontWeight="700" color="text.primary">
              {t("product-item-list-title", "Product Items")}
            </Typography>
          </Box>
          <Box
            display="flex"
            alignItems="center"
            gap={1.5}
            flexDirection={matchMD ? "column" : "row"}
            flexWrap="wrap"
            width={matchMD ? "100%" : "auto"}
          >
            <TextField
              size="small"
              placeholder={t(
                "product-item-list-search-placeholder",
                "Search items..."
              )}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ minWidth: matchMD ? "100%" : 240 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon
                      sx={{ fontSize: 20, color: "text.disabled" }}
                    />
                  </InputAdornment>
                ),
                sx: { borderRadius: 1.5 }
              }}
            />
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="status-filter-label">
                {t("product-item-list.status-filter", "Status")}
              </InputLabel>
              <Select
                labelId="status-filter-label"
                label={t("product-item-list.status-filter", "Status")}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ borderRadius: 1.5 }}
              >
                <MenuItem value="">
                  {t("product-item-list.status-all", "All")}
                </MenuItem>
                {Object.values(ProductItemStatus)
                  .filter((s) => s !== "CREATED")
                  .map((status) => (
                    <MenuItem key={status} value={status}>
                      {t(
                        `product-item-list.status-${status.toLowerCase()}`,
                        status.replace(/_/g, " ")
                      )}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            {!isEmpty && (
              <Button
                variant="contained"
                startIcon={<AddCircleOutlineIcon />}
                onClick={() => setOpenAddItemModal(true)}
                data-testid="product-item-list-add-btn"
                sx={{
                  backgroundColor: BRAND_COLOR,
                  textTransform: "none",
                  fontWeight: 600,
                  boxShadow: `0 2px 8px ${BRAND_COLOR}40`,
                  "&:hover": {
                    backgroundColor: BRAND_HOVER,
                    boxShadow: `0 4px 12px ${BRAND_COLOR}50`
                  }
                }}
              >
                {t("product-item-list-add-item-button", "Add Item")}
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      <AnimatePresence mode="wait">
        {isEmpty ? (
          <NoProductItemsFound onAddItem={() => setOpenAddItemModal(true)} />
        ) : (
          <Box
            component={motion.div}
            key="content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Table */}
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                overflow: "hidden",
                boxShadow: "none"
              }}
            >
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, fontSize: 14 }}>
                      {t("product-item-list-col-item-name", "Item name")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 14 }}>
                      {t("product-item-list-col-lot-number", "Lot Number")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: 14 }}>
                      {t("product-item-list-col-status", "Status")}
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 600, fontSize: 14 }}
                    >
                      {t("product-item-list-col-qr-code", "QR Code")}
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 600, fontSize: 14 }}
                    >
                      {t("product-item-list-col-actions", "Actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsForProduct.map((item) => (
                    <ProductItemRow
                      key={item?.id}
                      item={item}
                      onView={handleView}
                      onAddItems={handleAddItems}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                mt={3}
              >
                <Pagination
                  count={totalPages}
                  page={Math.min(page, totalPages)}
                  onChange={(_, value) => setPage(value as number)}
                  color="primary"
                  shape="rounded"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </Box>
        )}
      </AnimatePresence>

      {/* Add Items in Stock Modal */}
      <AddItemsInStockModal
        open={openAddItemsModal}
        onClose={() => {
          setOpenAddItemsModal(false);
          setSelectedItemId(null);
        }}
        onConfirm={handleConfirmAddItems}
        productName={product.name}
        sellingMode={product.sellingMode}
        unit={product.unit}
        baseItem={
          selectedItemId
            ? productItemList.find((item) => item?.id === selectedItemId)
            : undefined
        }
        isLoading={createProductItem.isPending}
      />

      {/* Add New Item Modal */}
      <AddProductItemModal
        open={openAddItemModal}
        onClose={() => setOpenAddItemModal(false)}
        product={product}
        productCatalogStoreId={product.storeId}
        onSubmit={handleAddItem}
        isLoading={false}
      />
    </Box>
  );
};

export default ProductItemList;
