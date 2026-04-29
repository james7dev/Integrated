import React from "react";
import {
  Box,
  Button,
  Typography,
  Grid,
  Paper,
  IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PrintIcon from "@mui/icons-material/Print";
import { QRCodeSVG } from "qrcode.react";
import { BRAND_COLOR, BRAND_HOVER } from "@kivunova/kivufrontendcommon";

interface QRCodePrintPageProps {
  itemIds: string[];
  productName: string;
  onClose: () => void;
}

const QRCodePrintPage: React.FC<QRCodePrintPageProps> = ({
  itemIds,
  productName,
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Box sx={{ width: "100%", color: "black" }}>
      {/* Header with actions - hidden when printing */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          "@media print": {
            display: "none"
          }
        }}
      >
        <Typography variant="h5" fontWeight="bold">
          QR Codes for {productName}
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            onClick={handlePrint}
            sx={{
              backgroundColor: BRAND_COLOR,
              "&:hover": {
                backgroundColor: BRAND_HOVER,
                opacity: 0.8
              },
              textTransform: "none"
            }}
          >
            Print QR Codes
          </Button>
          <IconButton onClick={onClose} color="primary">
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* QR Codes Grid */}
      <Grid container spacing={2}>
        {itemIds.map((itemId) => (
          <Grid item xs={6} sm={4} md={3} key={itemId}>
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
                  breakInside: "avoid"
                }
              }}
            >
              <QRCodeSVG value={itemId} size={150} />
              <Typography
                variant="body2"
                sx={{ mt: 2, fontWeight: 600, textAlign: "center" }}
              >
                {itemId}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 0.5, textAlign: "center" }}
              >
                {productName}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Print-only summary */}
      <Box
        sx={{
          display: "none",
          "@media print": {
            display: "block",
            marginTop: 2,
            textAlign: "center"
          }
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Total Items: {itemIds.length} | Product: {productName}
        </Typography>
      </Box>
    </Box>
  );
};

export default QRCodePrintPage;
