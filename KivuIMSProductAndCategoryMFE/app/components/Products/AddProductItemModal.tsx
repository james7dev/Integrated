import React, { useEffect, useContext, useMemo, useCallback } from "react";
import { Box, Typography, TextField, Button, useTheme } from "@mui/material";
import { LoadingButton } from "@mui/lab";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation,
  AlertBannerContext,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Product, ProductItemFormData } from "./types/products";
import { SellingMode } from "./enums/sellingMode";
import { Unit } from "./enums/unit";
import { DefaultProductItemFormValues } from "./constants/productItems";
import FormModal, {
  formFieldSx,
  formSectionTitleSx
} from "../common/FormModal/FormModal";
import {
  useCreateProductItem,
  isUserCompanyAdmin
} from "../../hooks/api/useProductItem";
import { toGraphQLBaseUnit } from "../../utils/toGraphQLBaseUnit";
import { formatBaseUnitForDisplay } from "./utils/productUtils";
import {
  shortLabelYupTest,
  getPurchasePricePlaceholder,
  getSalesPricePlaceholder,
  getMinSalesPricePlaceholder,
  getTotalQuantityPlaceholder,
  getUnitLabel
} from "../../utils/productValidation";
import {
  optionalNonNegativeNumber,
  requiredNonNegativeNumber
} from "./utils/productItemSchemaHelpers";

interface AddProductItemModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
  onSubmit: (data: ProductItemFormData) => Promise<void>;
  isLoading?: boolean;
  /**
   * COMPANY_ADMIN: catalog product's store (`product.storeId`).
   * Sent on create; no store selector is shown inside this form.
   */
  productCatalogStoreId?: string;
}

// ---------------------------------------------------------------------------
// Unit resolution
// ---------------------------------------------------------------------------

/**
 * Resolves a typed Unit enum value from the product's baseUnit string.
 * Returns undefined when the product has no recognised base unit.
 */
function unitFromProductBase(product: Product): Unit | undefined {
  const wire = toGraphQLBaseUnit(
    product.baseUnit ?? (product.unit as string | undefined)
  );
  if (!wire) return undefined;
  return (Object.values(Unit) as string[]).includes(wire)
    ? (wire as Unit)
    : undefined;
}

// ---------------------------------------------------------------------------
// Dynamic Yup schema
// ---------------------------------------------------------------------------

/**
 * Builds the product-item form schema for the given selling mode.
 * Called inside useMemo so it only rebuilds when sellingMode or t changes.
 *
 * NOTE: Yup's `.test()` accepts a plain config object `{ name, test }` which
 * is exactly what `shortLabelYupTest()` returns — no spread needed.
 */
const getProductItemSchema = (
  sellingMode: SellingMode,
  t?: (key: string, fallback: string) => string
) => {
  const tFn = t ?? ((_key: string, fallback: string) => fallback);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const baseSchema: Record<string, any> = {
    productId: Yup.string()
      .required(
        tFn("add-product-item-product-id-required", "Product ID is required")
      )
      .max(
        50,
        tFn(
          "add-product-item-product-id-max",
          "Product ID must be at most 50 characters"
        )
      ),

    purchasePrice: requiredNonNegativeNumber(
      tFn,
      "add-product-item-purchase-price-required",
      "Purchase price is required",
      "add-product-item-purchase-price-min",
      "Purchase price must be 0 or greater"
    ),

    salesPrice: requiredNonNegativeNumber(
      tFn,
      "add-product-item-sales-price-required",
      "Sales price is required",
      "add-product-item-sales-price-min",
      "Sales price must be 0 or greater"
    ),

    minSalesPrice: requiredNonNegativeNumber(
      tFn,
      "add-product-item-min-sales-price-required",
      "Min sales price is required",
      "add-product-item-min-sales-price-min",
      "Min sales price must be 0 or greater"
    ),

    variationName: Yup.string()
      .trim()
      .required(
        tFn("add-product-item-variation-required", "Variation name is required")
      )
      .max(
        150,
        tFn(
          "add-product-item-variation-max",
          "Variation name must be at most 150 characters"
        )
      )
      .test(
        shortLabelYupTest(
          tFn("add-product-item-variation-label", "Variation name"),
          150
        )
      ),

    weight: optionalNonNegativeNumber(
      tFn,
      "add-product-item-weight-min",
      "Weight"
    ),
    width: optionalNonNegativeNumber(
      tFn,
      "add-product-item-width-min",
      "Width"
    ),
    height: optionalNonNegativeNumber(
      tFn,
      "add-product-item-height-min",
      "Height"
    ),
    thickness: optionalNonNegativeNumber(
      tFn,
      "add-product-item-thickness-min",
      "Thickness"
    ),

    color: Yup.string()
      .max(
        100,
        tFn(
          "add-product-item-color-max",
          "Color must be at most 100 characters"
        )
      )
      .optional(),

    packSize: Yup.string()
      .max(
        50,
        tFn(
          "add-product-item-pack-size-max",
          "Pack size must be at most 50 characters"
        )
      )
      .optional(),

    material: Yup.string()
      .max(
        100,
        tFn(
          "add-product-item-material-max",
          "Material must be at most 100 characters"
        )
      )
      .optional(),

    packagingType: Yup.string()
      .max(
        100,
        tFn(
          "add-product-item-packaging-type-max",
          "Packaging type must be at most 100 characters"
        )
      )
      .optional(),

    expirationDate: Yup.string().optional(),
    productionDate: Yup.string().optional(),

    lotNumber: Yup.string()
      .max(
        100,
        tFn(
          "add-product-item-lot-max",
          "Lot number must be at most 100 characters"
        )
      )
      .optional()
  };

  if (sellingMode === SellingMode.SINGLE_ITEM) {
    baseSchema.totalQuantity = Yup.number()
      .required()
      .oneOf(
        [1],
        tFn(
          "add-product-item-single-quantity",
          "Single item products must have quantity of 1"
        )
      );
  } else if (sellingMode === SellingMode.UNIT_BASED) {
    baseSchema.unit = Yup.mixed<Unit>().oneOf(
      [Unit.UNIT],
      tFn(
        "add-product-item-unit-based-unit",
        "Unit must be UNIT for unit-based products"
      )
    );
    baseSchema.totalQuantity = Yup.number()
      .transform((val, orig) =>
        orig === "" || orig === null || orig === undefined ? undefined : val
      )
      .required(
        tFn(
          "add-product-item-total-quantity-required",
          "Total quantity is required"
        )
      )
      .min(
        1,
        tFn(
          "add-product-item-total-quantity-min",
          "Total quantity must be at least 1"
        )
      )
      .test(
        "whole-units",
        tFn(
          "add-product-item-whole-units",
          "Total quantity must be a whole number"
        ),
        (value) =>
          value === undefined ||
          value === null ||
          (Number.isFinite(value) && Math.floor(value) === value)
      );
  } else if (sellingMode === SellingMode.MEASURED) {
    baseSchema.totalQuantity = Yup.number()
      .transform((val, orig) =>
        orig === "" || orig === null || orig === undefined ? undefined : val
      )
      .required(
        tFn(
          "add-product-item-total-quantity-required",
          "Total quantity is required"
        )
      )
      .moreThan(
        0,
        tFn(
          "add-product-item-measured-quantity-positive",
          "Total quantity must be greater than 0"
        )
      );
  }

  return Yup.object().shape(
    baseSchema
  ) as Yup.ObjectSchema<ProductItemFormData>;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const AddProductItemModal: React.FC<AddProductItemModalProps> = ({
  open,
  onClose,
  product,
  onSubmit,
  isLoading = false,
  productCatalogStoreId
}) => {
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));
  const { t } = useKivunovaTranslation();
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((s: RootState) => s.user.userDetails);
  const isCompanyAdmin = isUserCompanyAdmin(userDetails);
  const catalogStoreId = productCatalogStoreId?.trim() ?? "";

  const { sellingMode } = product;
  const createProductItem = useCreateProductItem();

  const effectiveUnit = unitFromProductBase(product);

  const validationSchema = useMemo(
    () => getProductItemSchema(sellingMode, t),
    [sellingMode, t]
  );

  const getDefaultValues = useCallback((): ProductItemFormData => {
    const defaults: ProductItemFormData = {
      ...DefaultProductItemFormValues,
      productId: product.id,
      variationName: product.name ?? "",
      storeId: ""
    };

    if (sellingMode === SellingMode.SINGLE_ITEM) {
      defaults.totalQuantity = 1;
    } else if (sellingMode === SellingMode.UNIT_BASED) {
      defaults.totalQuantity = 1;
      defaults.unit = Unit.UNIT;
    } else if (sellingMode === SellingMode.MEASURED) {
      defaults.totalQuantity = 1;
    }

    return defaults;
  }, [product.id, product.name, sellingMode]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<ProductItemFormData>({
    resolver: yupResolver(validationSchema),
    mode: "onChange",
    defaultValues: getDefaultValues()
  });

  useEffect(() => {
    if (open) {
      reset(getDefaultValues());
    }
  }, [open, getDefaultValues, reset]);

  useEffect(() => {
    return () => {
      reset(DefaultProductItemFormValues);
    };
  }, [reset]);

  const handleClose = () => {
    reset(getDefaultValues());
    onClose();
  };

  const onFormSubmit: SubmitHandler<ProductItemFormData> = async (data) => {
    try {
      if (isCompanyAdmin && !catalogStoreId) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.STORE_ID_REQUIRED
        });
        return;
      }

      const inheritedUnit = unitFromProductBase(product);
      const productItem: ProductItemFormData = {
        ...data,
        storeId: isCompanyAdmin ? catalogStoreId : data.storeId,
        unit:
          sellingMode === SellingMode.MEASURED
            ? inheritedUnit
            : sellingMode === SellingMode.UNIT_BASED
              ? Unit.UNIT
              : data.unit
      };

      const itemId = await createProductItem.mutateAsync({ productItem });
      if (!itemId) return;

      try {
        await onSubmit(productItem);
      } catch (refreshError) {
        console.error("Failed to refresh list after create:", refreshError);
      }

      handleClose();
    } catch (error) {
      console.error("Failed to create product item(s):", error);
    }
  };

  const formLoading = isLoading || isSubmitting || createProductItem.isPending;

  const unitForPlaceholders = effectiveUnit ?? product.baseUnit;
  const unitDisplayLabel = getUnitLabel(unitForPlaceholders, t);
  const purchasePricePlaceholder = getPurchasePricePlaceholder(
    unitForPlaceholders,
    t
  );
  const salesPricePlaceholder = getSalesPricePlaceholder(
    unitForPlaceholders,
    t
  );
  const minSalesPricePlaceholder = getMinSalesPricePlaceholder(
    unitForPlaceholders,
    t
  );
  const totalQtyPlaceholder = getTotalQuantityPlaceholder(
    unitForPlaceholders,
    t
  );

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  const renderField = (
    name: keyof ProductItemFormData,
    label: string,
    type: string = "text",
    disabled: boolean = false,
    placeholder?: string
  ) => {
    const isNumeric = [
      "totalQuantity",
      "purchasePrice",
      "salesPrice",
      "minSalesPrice",
      "weight",
      "height",
      "width",
      "thickness"
    ].includes(name as string);

    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            size={matchMD ? "small" : "medium"}
            label={label}
            type={type}
            placeholder={placeholder}
            disabled={disabled || formLoading}
            error={!!errors[name]}
            helperText={errors[name]?.message}
            inputProps={isNumeric ? { min: 0, step: 0.01 } : {}}
            sx={formFieldSx}
            value={field.value ?? ""}
          />
        )}
      />
    );
  };

  const showTotalQuantity =
    sellingMode === SellingMode.UNIT_BASED ||
    sellingMode === SellingMode.MEASURED;
  const isTotalQuantityDisabled = sellingMode === SellingMode.SINGLE_ITEM;
  const showInheritedBaseUnit = sellingMode === SellingMode.MEASURED;
  const showUnitFieldDisabled = sellingMode === SellingMode.UNIT_BASED;
  const showHeightField = sellingMode === SellingMode.MEASURED;

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("add-product-item-title", "Add New Product Item")}
      dataTestId="add-product-item-modal"
      icon={<Inventory2RoundedIcon sx={{ color: BRAND_COLOR, fontSize: 28 }} />}
      footer={
        <>
          <Button
            type="button"
            variant="outlined"
            onClick={handleClose}
            disabled={formLoading}
            size={matchMD ? "medium" : "large"}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              color: "text.secondary",
              borderColor: "divider",
              "&:hover": {
                borderColor: "text.secondary",
                backgroundColor: "action.hover"
              }
            }}
          >
            {t("add-product-item-cancel", "Cancel")}
          </Button>
          <LoadingButton
            form="add-product-item-form"
            type="submit"
            variant="contained"
            loading={formLoading}
            size={matchMD ? "medium" : "large"}
            data-testid="add-product-item-submit"
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              fontWeight: 600,
              backgroundColor: BRAND_COLOR,
              boxShadow: "none",
              "&:hover": { backgroundColor: BRAND_HOVER, boxShadow: "none" }
            }}
          >
            {t("add-product-item-add-item", "Add Item")}
          </LoadingButton>
        </>
      }
    >
      <Box
        component="form"
        id="add-product-item-form"
        onSubmit={handleSubmit(onFormSubmit)}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
      >
        {/* ── Quantity / Unit ──────────────────────────────────────────────── */}
        <Typography component="span" sx={formSectionTitleSx}>
          {t("add-product-item-section-required", "Required")}
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {showTotalQuantity &&
            renderField(
              "totalQuantity",
              t(
                "add-product-item-total-quantity",
                unitForPlaceholders
                  ? `Total Quantity (${unitDisplayLabel})*`
                  : "Total Quantity*"
              ),
              "number",
              false,
              totalQtyPlaceholder
            )}

          {isTotalQuantityDisabled && (
            <Controller
              name="totalQuantity"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t(
                    "add-product-item-total-quantity-label",
                    "Total Quantity"
                  )}
                  value={field.value ?? 1}
                  fullWidth
                  size={matchMD ? "small" : "medium"}
                  onChange={() => field.onChange(1)}
                  slotProps={{ input: { readOnly: true } }}
                  helperText={t(
                    "add-product-item-single-item-quantity-helper",
                    "Single item mode: quantity is always 1"
                  )}
                  sx={{
                    ...formFieldSx,
                    "& .MuiInputBase-input": { cursor: "not-allowed" }
                  }}
                />
              )}
            />
          )}

          {showInheritedBaseUnit && (
            <TextField
              label={t(
                "add-product-item-base-unit-from-product",
                "Base unit (from product)"
              )}
              value={formatBaseUnitForDisplay(
                product.baseUnit ?? (product.unit as string | undefined)
              )}
              fullWidth
              size={matchMD ? "small" : "medium"}
              disabled
              helperText={t(
                "add-product-item-base-unit-helper",
                "Inherited from the product catalog. Quantities use this unit."
              )}
              sx={formFieldSx}
            />
          )}

          {showUnitFieldDisabled && (
            <TextField
              label={t("add-product-item-unit-label", "Unit")}
              value={Unit.UNIT}
              fullWidth
              size={matchMD ? "small" : "medium"}
              disabled
              helperText={t(
                "add-product-item-unit-based-helper",
                "Unit based mode. Unit is always UNIT"
              )}
              sx={formFieldSx}
            />
          )}
        </Box>

        {/* ── Identifiers & Pricing ────────────────────────────────────────── */}
        <Typography component="span" sx={{ ...formSectionTitleSx, mt: 3 }}>
          {t(
            "add-product-item-section-identifiers-pricing",
            "Identifiers & Pricing"
          )}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2
          }}
        >
          {renderField(
            "variationName",
            t("add-product-item-variation-name", "Variation Name*"),
            "text",
            false,
            t(
              "add-product-item-variation-placeholder",
              "e.g. 500ml bottle, Red size M"
            )
          )}
          {renderField(
            "purchasePrice",
            t(
              "add-product-item-purchase-price",
              unitForPlaceholders
                ? `Purchase Price* (per ${unitDisplayLabel})`
                : "Purchase Price*"
            ),
            "number",
            false,
            purchasePricePlaceholder
          )}
          {renderField(
            "salesPrice",
            t(
              "add-product-item-sales-price",
              unitForPlaceholders
                ? `Sales Price* (per ${unitDisplayLabel})`
                : "Sales Price (Price)*"
            ),
            "number",
            false,
            salesPricePlaceholder
          )}
          {renderField(
            "minSalesPrice",
            t(
              "add-product-item-min-sales-price",
              unitForPlaceholders
                ? `Min Sales Price* (per ${unitDisplayLabel})`
                : "Min Sales Price*"
            ),
            "number",
            false,
            minSalesPricePlaceholder
          )}
        </Box>

        {/* ── Physical Attributes ──────────────────────────────────────────── */}
        <Typography component="span" sx={{ ...formSectionTitleSx, mt: 3 }}>
          {t(
            "add-product-item-section-physical-attributes",
            "Physical Attributes"
          )}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2
          }}
        >
          {renderField(
            "weight",
            t("add-product-item-weight", "Weight"),
            "number",
            false,
            t("add-product-item-weight-placeholder", "e.g. 0.5 (kg)")
          )}
          {showHeightField &&
            renderField(
              "height",
              t("add-product-item-height", "Height"),
              "number",
              false,
              t("add-product-item-height-placeholder", "e.g. 20 (cm)")
            )}
          {renderField(
            "width",
            t("add-product-item-width", "Width"),
            "number",
            false,
            t("add-product-item-width-placeholder", "e.g. 10 (cm)")
          )}
          {renderField(
            "thickness",
            t("add-product-item-thickness", "Thickness"),
            "number",
            false,
            t("add-product-item-thickness-placeholder", "e.g. 2 (cm)")
          )}
          {renderField(
            "color",
            t("add-product-item-color", "Color"),
            "text",
            false,
            t("add-product-item-color-placeholder", "e.g. Red, Blue")
          )}
          {renderField(
            "material",
            t("add-product-item-material", "Material"),
            "text",
            false,
            t("add-product-item-material-placeholder", "e.g. Cotton, Plastic")
          )}
          {renderField(
            "packagingType",
            t("add-product-item-packaging-type", "Packaging Type"),
            "text",
            false,
            t(
              "add-product-item-packaging-placeholder",
              "e.g. Box, Bag, Blister"
            )
          )}
          {renderField(
            "packSize",
            t("add-product-item-pack-size", "Pack Size"),
            "text",
            false,
            t(
              "add-product-item-pack-size-placeholder",
              "e.g. 12-pack, 500g bag"
            )
          )}
        </Box>

        {/* ── Dates & Lot ──────────────────────────────────────────────────── */}
        <Typography component="span" sx={{ ...formSectionTitleSx, mt: 3 }}>
          {t("add-product-item-section-dates-lot", "Dates & Lot")}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2
          }}
        >
          {renderField(
            "expirationDate",
            t("add-product-item-expiration-date", "Expiration Date"),
            "date"
          )}
          {renderField(
            "productionDate",
            t("add-product-item-production-date", "Production Date"),
            "date"
          )}
          {renderField(
            "lotNumber",
            t("add-product-item-lot-number", "Lot Number"),
            "text",
            false,
            t("add-product-item-lot-placeholder", "e.g. LOT-2024-001")
          )}
        </Box>
      </Box>
    </FormModal>
  );
};

export default AddProductItemModal;
