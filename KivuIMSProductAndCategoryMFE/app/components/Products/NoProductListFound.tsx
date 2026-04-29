import React, { useState } from "react";
import { motion } from "framer-motion";
import { Box, Typography, Button } from "@mui/material";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AddProductModal from "./AddProductModal";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

const NoProductListFound: React.FC = () => {
  const [openAddModal, setOpenAddModal] = useState(false);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const { t } = useKivunovaTranslation();

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      sx={{
        p: 5,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        height: "70vh"
      }}
    >
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        sx={{
          width: 72,
          height: 72,
          borderRadius: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "action.hover",
          mb: 2
        }}
      >
        <Inventory2OutlinedIcon sx={{ fontSize: 36, color: "text.disabled" }} />
      </Box>
      <Typography
        component={motion.div}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        variant="h5"
        fontWeight="700"
        mb={1}
      >
        {t("no-product-list-found-title", "No products found")}
      </Typography>
      <Typography
        component={motion.div}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        color="text.secondary"
        mb={3}
      >
        {t(
          "no-product-list-found-description-line1",
          "It looks like there are no products in your inventory yet."
        )}
        <br />
        {t(
          "no-product-list-found-description-line2",
          "Click below to add your first product."
        )}
      </Typography>

      <Button
        component={motion.button}
        variant="contained"
        size="large"
        onClick={() => setOpenAddModal(true)}
        data-testid="add-product-btn"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        sx={{
          backgroundColor: BRAND_COLOR,
          textTransform: "none",
          fontWeight: 600,
          px: 3,
          py: 1.5,
          boxShadow: `0 2px 12px ${BRAND_COLOR}40`,
          "&:hover": {
            backgroundColor: BRAND_HOVER,
            boxShadow: `0 4px 16px ${BRAND_COLOR}50`
          }
        }}
      >
        {t("no-product-list-found-add-button", "Add New Product")}
      </Button>

      <AddProductModal
        userDetails={userDetails}
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
      />
    </Box>
  );
};

export default NoProductListFound;
