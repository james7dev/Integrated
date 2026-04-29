import React from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";
import { Product } from "./types/products";
import { getProductDetailFields } from "./utils/productUtils";

interface ProductDetailsTabProps {
  product: Product;
}

const ProductDetailsTab: React.FC<ProductDetailsTabProps> = ({ product }) => {
  const fields = getProductDetailFields(product);

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2,
        borderRadius: 2,
        overflow: "hidden"
      }}
    >
      <Grid container>
        {fields.map(([label, value], index) => (
          <React.Fragment key={label}>
            <Grid
              sx={{
                width: "100%",
                padding: "0 10px",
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
            </Grid>
          </React.Fragment>
        ))}
      </Grid>
    </Paper>
  );
};

export default ProductDetailsTab;
