import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Box,
  Typography,
  Modal,
  TextField,
  IconButton,
  Button,
  useTheme,
  Paper
} from "@mui/material";
import { LoadingButton } from "@mui/lab";
import CloseIcon from "@mui/icons-material/Close";
import PrintIcon from "@mui/icons-material/Print";
import { QRCodeSVG } from "qrcode.react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useReactToPrint } from "react-to-print";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import useMediaQuery from "@mui/material/useMediaQuery";
import { SellingMode } from "./enums/sellingMode";
import { Unit } from "./enums/unit";

/** Max items to create in one go to avoid memory overload */
const MAX_ITEMS_PER_BATCH = 50;

interface AddItemsInStockFormData {
  quantity: number;
  totalQuantity?: number;
}

export interface AddItemsInStockResult {
  createdIds: string[];
  failedCount: number;
  totalRequested: number;
}

interface AddItemsInStockModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (
    quantity: number,
    totalQuantity?: number
  ) => Promise<AddItemsInStockResult>;
  productName?: string;
  sellingMode?: SellingMode;
  unit?: Unit;
  baseItem?: {
    totalQuantity: number;
  };
  isLoading?: boolean;
}

const getAddItemsSchema = (
  sellingMode?: SellingMode,
  t?: (key: string, fallback: string) => string
) => {
  const tFn = t ?? ((_key: string, fallback: string) => fallback);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const baseSchema: Record<string, any> = {
    quantity: Yup.number()
      .required(
        tFn("add-items-in-stock-quantity-required", "Quantity is required")
      )
      .min(
        1,
        tFn("add-items-in-stock-quantity-min", "Quantity must be at least 1")
      )
      .max(
        MAX_ITEMS_PER_BATCH,
        tFn(
          "add-items-in-stock-quantity-max",
          `Maximum ${MAX_ITEMS_PER_BATCH} items at once to avoid overloading`
        )
      )
      .integer(
        tFn(
          "add-items-in-stock-quantity-integer",
          "Quantity must be a whole number"
        )
      )
  };

  if (sellingMode === SellingMode.UNIT_BASED) {
    baseSchema.totalQuantity = Yup.number()
      .required(
        tFn(
          "add-items-in-stock-total-quantity-required",
          "Total quantity is required"
        )
      )
      .min(
        1,
        tFn(
          "add-items-in-stock-total-quantity-min",
          "Total quantity must be at least 1"
        )
      )
      .integer(
        tFn(
          "add-items-in-stock-total-quantity-integer",
          "Total quantity must be a whole number"
        )
      );
  } else if (sellingMode === SellingMode.MEASURED) {
    baseSchema.totalQuantity = Yup.number()
      .required(
        tFn(
          "add-items-in-stock-total-quantity-required",
          "Total quantity is required"
        )
      )
      .moreThan(
        0,
        tFn(
          "add-items-in-stock-measured-total-positive",
          "Total quantity must be greater than 0"
        )
      );
  }

  return Yup.object().shape(
    baseSchema
  ) as Yup.ObjectSchema<AddItemsInStockFormData>;
};

const AddItemsInStockModal: React.FC<AddItemsInStockModalProps> = ({
  open,
  onClose,
  onConfirm,
  productName = "",
  sellingMode,
  unit,
  baseItem,
  isLoading = false
}) => {
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));
  const { t } = useKivunovaTranslation();
  const [batchResult, setBatchResult] = useState<AddItemsInStockResult | null>(
    null
  );

  const showTotalQuantity =
    sellingMode === SellingMode.UNIT_BASED ||
    sellingMode === SellingMode.MEASURED;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<AddItemsInStockFormData>({
    resolver: yupResolver(getAddItemsSchema(sellingMode, t)),
    mode: "onChange",
    defaultValues: {
      quantity: 1,
      totalQuantity: showTotalQuantity
        ? (baseItem?.totalQuantity ?? 1)
        : undefined
    }
  });

  const onSubmit: SubmitHandler<AddItemsInStockFormData> = async (data) => {
    try {
      const result = await onConfirm(
        data.quantity,
        showTotalQuantity ? data.totalQuantity : undefined
      );
      setBatchResult(result);
      // Don't reset or close - show report and QR codes
    } catch (error) {
      console.error("Failed to add items in stock:", error);
    }
  };

  const handleClose = () => {
    reset();
    setBatchResult(null);
    onClose();
  };

  const printContentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef: printContentRef,
    documentTitle: t("add-items-in-stock-qr-codes-print-title", "QR Codes")
  });

  const handleAddMore = () => {
    reset();
    setBatchResult(null);
  };

  const formLoading = isLoading || isSubmitting;

  // Show report and QR codes when batch finished (even if some or all failed)
  const createdItemIds = batchResult?.createdIds ?? [];
  const itemCount = createdItemIds.length;
  const itemLabel =
    itemCount === 1
      ? t("add-items-in-stock-one-item-created", "1 item created")
      : t(
          "add-items-in-stock-items-created",
          `${itemCount} items created`
        ).replace("{count}", String(itemCount));

  if (batchResult !== null) {
    const printableContent = (
      <div
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          zIndex: -1
        }}
        aria-hidden="true"
      >
        <div
          ref={printContentRef}
          style={{
            width: "100%",
            maxWidth: 1000,
            background: "white",
            padding: 16,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 0
          }}
        >
          {createdItemIds.map((itemId) => (
            <div
              key={itemId}
              style={{
                padding: 20,
                textAlign: "center",
                pageBreakInside: "avoid",
                breakInside: "avoid"
              }}
            >
              <QRCodeSVG value={itemId} size={150} />
              <div
                style={{
                  marginTop: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  wordBreak: "break-all"
                }}
              >
                {itemId}
              </div>
              {productName && (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    color: "#666"
                  }}
                >
                  {productName}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );

    return (
      <>
        {createPortal(printableContent, document.body)}
        <Modal open={open} onClose={handleClose}>
          <Box
            className="modal-styles qr-codes-modal"
            sx={{
              "@media print": {
                position: "static",
                transform: "none",
                width: "100%",
                maxWidth: "100%",
                maxHeight: "none",
                overflow: "visible",
                padding: 0,
                margin: 0,
                boxShadow: "none",
                borderRadius: 0,
                backgroundColor: "white"
              }
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: matchMD ? 2 : 3,
                pb: 2,
                borderBottom: "1px solid",
                borderColor: "divider",
                flexShrink: 0,
                "@media print": {
                  display: "none"
                }
              }}
            >
              <Typography
                variant={matchMD ? "h6" : "h5"}
                fontWeight="bold"
                color="textPrimary"
              >
                {t(
                  "add-items-in-stock-qr-codes-generated",
                  "QR Codes Generated"
                )}
              </Typography>
              <Box display="flex" gap={1}>
                <Button
                  variant="contained"
                  startIcon={<PrintIcon />}
                  onClick={handlePrint}
                  size={matchMD ? "small" : "medium"}
                  sx={{
                    backgroundColor: BRAND_COLOR,
                    "&:hover": {
                      backgroundColor: BRAND_HOVER
                    },
                    textTransform: "none",
                    borderRadius: 2
                  }}
                >
                  {t("add-items-in-stock-print", "Print")}
                </Button>
                <IconButton onClick={handleClose} size="small">
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>

            {/* Scrollable Content Area - overflow visible for print so all QR codes are included */}
            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                p: matchMD ? 2 : 3,
                pt: 2,
                display: "flex",
                flexDirection: "column",
                "@media print": {
                  overflow: "visible",
                  maxHeight: "none",
                  flex: "none",
                  height: "auto"
                },
                "&::-webkit-scrollbar": {
                  width: "8px"
                },
                "&::-webkit-scrollbar-track": {
                  backgroundColor: "#f1f1f1",
                  borderRadius: "10px"
                },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: "#888",
                  borderRadius: "10px",
                  "&:hover": {
                    backgroundColor: "#555"
                  }
                }
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                mb={3}
                sx={{
                  "@media print": {
                    display: "none"
                  }
                }}
              >
                {batchResult.failedCount === 0
                  ? `${itemLabel}${productName ? ` ${t("add-items-in-stock-for", "for")} ${productName}` : ""}`
                  : `${itemCount} ${t("add-items-in-stock-created", "created")}, ${batchResult.failedCount} ${t("add-items-in-stock-failed", "failed")} (${batchResult.totalRequested} ${t("add-items-in-stock-requested", "requested")})${productName ? ` ${t("add-items-in-stock-for", "for")} ${productName}` : ""}`}
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, 1fr)",
                    sm: "repeat(3, 1fr)",
                    md: "repeat(4, 1fr)",
                    lg: "repeat(5, 1fr)"
                  },
                  gap: 2,
                  "@media print": {
                    margin: 0,
                    padding: 0,
                    width: "100%",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 0
                  }
                }}
              >
                {createdItemIds.map((itemId) => (
                  <Box
                    key={itemId}
                    sx={{
                      "@media print": {
                        padding: "20px"
                      }
                    }}
                  >
                    <Paper
                      elevation={2}
                      sx={{
                        p: 2,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 200,
                        "@media print": {
                          pageBreakInside: "avoid",
                          breakInside: "avoid",
                          padding: "20px",
                          margin: 0,
                          boxShadow: "none",
                          border: "none",
                          backgroundColor: "transparent",
                          minHeight: "auto"
                        }
                      }}
                    >
                      <QRCodeSVG value={itemId} size={150} />
                      <Typography
                        variant="body2"
                        sx={{
                          mt: 2,
                          fontWeight: 600,
                          textAlign: "center",
                          wordBreak: "break-all",
                          overflowWrap: "break-word",
                          "@media print": {
                            marginTop: "8px",
                            fontSize: "12px",
                            fontWeight: 500
                          }
                        }}
                      >
                        {itemId}
                      </Typography>
                      {productName && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            mt: 0.5,
                            textAlign: "center",
                            "@media print": {
                              display: "none"
                            }
                          }}
                        >
                          {productName}
                        </Typography>
                      )}
                    </Paper>
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Fixed Action Buttons */}
            <Box
              sx={{
                display: "flex",
                flexDirection: matchMD ? "column" : "row",
                gap: matchMD ? 1 : 2,
                p: matchMD ? 2 : 3,
                pt: matchMD ? 1.5 : 2,
                borderTop: "1px solid",
                borderColor: "divider",
                flexShrink: 0,
                backgroundColor: "background.paper",
                "@media print": {
                  display: "none"
                }
              }}
            >
              <Button
                onClick={handleAddMore}
                variant="outlined"
                fullWidth
                size={matchMD ? "medium" : "large"}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  backgroundColor: "white",
                  color: BRAND_COLOR,
                  border: `1px solid ${BRAND_COLOR}`,
                  "&:hover": {
                    backgroundColor: BRAND_HOVER,
                    color: "white",
                    borderColor: BRAND_HOVER
                  }
                }}
              >
                {t("add-items-in-stock-add-more-items", "Add More Items")}
              </Button>
              <Button
                onClick={handleClose}
                variant="contained"
                fullWidth
                size={matchMD ? "medium" : "large"}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  backgroundColor: BRAND_COLOR,
                  "&:hover": { backgroundColor: BRAND_HOVER }
                }}
              >
                {t("add-items-in-stock-done", "Done")}
              </Button>
            </Box>
          </Box>
        </Modal>
      </>
    );
  }

  return (
    <Modal open={open} onClose={handleClose}>
      <Box className="modal-styles">
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: matchMD ? 2 : 3,
            pb: 2,
            borderBottom: "1px solid",
            borderColor: "divider",
            flexShrink: 0
          }}
        >
          <Typography
            variant={matchMD ? "h6" : "h5"}
            fontWeight="bold"
            color="textPrimary"
          >
            {t("add-items-in-stock-title", "Add Items in Stock")}
          </Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Scrollable Content Area */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            p: matchMD ? 2 : 3,
            pt: 2,
            display: "flex",
            flexDirection: "column",
            "&::-webkit-scrollbar": {
              width: "8px"
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "#f1f1f1",
              borderRadius: "10px"
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#888",
              borderRadius: "10px",
              "&:hover": {
                backgroundColor: "#555"
              }
            }
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            mb={matchMD ? 2 : 3}
          >
            {showTotalQuantity
              ? t(
                  "add-items-in-stock-description-with-total",
                  "Enter the number of items you want to add to stock and the total quantity. Each item will have a unique QR code generated."
                )
              : t(
                  "add-items-in-stock-description",
                  "Enter the number of items you want to add to stock. Each item will have a unique QR code generated."
                )}
          </Typography>

          {/* Form - Vertical Layout */}
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: matchMD ? 1.5 : 2
            }}
          >
            <Controller
              name="quantity"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size={matchMD ? "small" : "medium"}
                  label={t(
                    "add-items-in-stock-number-of-items",
                    "Number of Items"
                  )}
                  type="number"
                  error={!!errors.quantity}
                  helperText={errors.quantity?.message}
                  disabled={formLoading}
                  inputProps={{
                    min: 1,
                    max: MAX_ITEMS_PER_BATCH,
                    step: 1
                  }}
                />
              )}
            />

            {showTotalQuantity && (
              <Controller
                name="totalQuantity"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size={matchMD ? "small" : "medium"}
                    label={
                      unit
                        ? `${t("add-items-in-stock-total-quantity", "Total Quantity")} (${unit})`
                        : t(
                            "add-items-in-stock-total-quantity",
                            "Total Quantity"
                          )
                    }
                    type="number"
                    error={!!errors.totalQuantity}
                    helperText={errors.totalQuantity?.message}
                    disabled={formLoading}
                    inputProps={{ min: 1, step: 1 }}
                  />
                )}
              />
            )}
          </Box>
        </Box>

        {/* Fixed Action Buttons */}
        <Box
          sx={{
            display: "flex",
            flexDirection: matchMD ? "column" : "row",
            gap: matchMD ? 1 : 2,
            p: matchMD ? 2 : 3,
            pt: matchMD ? 1.5 : 2,
            borderTop: "1px solid",
            borderColor: "divider",
            flexShrink: 0,
            backgroundColor: "background.paper"
          }}
        >
          <LoadingButton
            type="submit"
            variant="contained"
            loading={formLoading}
            onClick={handleSubmit(onSubmit)}
            fullWidth
            size={matchMD ? "medium" : "large"}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              backgroundColor: BRAND_COLOR,
              "&:hover": { backgroundColor: BRAND_HOVER }
            }}
          >
            {t("add-items-in-stock-add-items", "Add Items")}
          </LoadingButton>

          <Button
            type="button"
            variant="outlined"
            onClick={handleClose}
            disabled={formLoading}
            fullWidth
            size={matchMD ? "medium" : "large"}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              backgroundColor: "white",
              color: BRAND_COLOR,
              border: `1px solid ${BRAND_COLOR}`,
              "&:hover": {
                backgroundColor: BRAND_HOVER,
                color: "white",
                borderColor: BRAND_HOVER
              }
            }}
          >
            {t("add-items-in-stock-cancel", "Cancel")}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddItemsInStockModal;
