import React, { useState } from "react";
import {
  TableCell,
  TableRow,
  Box,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { QRCodeSVG } from "qrcode.react";
import { ProductItem } from "./types/products";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";

interface ProductItemRowProps {
  item: ProductItem;
  onView: (itemId: string) => void;
  onAddItems: (itemId: string) => void;
}

const ProductItemRow: React.FC<ProductItemRowProps> = ({
  item,
  onView,
  onAddItems
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const { t } = useKivunovaTranslation();

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleView = () => {
    onView(item?.id);
    handleClose();
  };

  const handleAddItems = () => {
    onAddItems(item?.id);
    handleClose();
  };

  return (
    <TableRow
      hover
      sx={{
        "&:hover": {
          backgroundColor: "action.hover"
        }
      }}
    >
      <TableCell sx={{ fontSize: 13 }}>
        {item.variationName?.trim() || item?.id}
      </TableCell>
      <TableCell sx={{ fontSize: 13 }}>{item.lotNumber || "-"}</TableCell>
      <TableCell sx={{ fontSize: 13 }}>{item.state}</TableCell>
      <TableCell>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <QRCodeSVG value={item?.id} size={50} />
        </Box>
      </TableCell>
      <TableCell align="center" sx={{ fontSize: 13 }}>
        <IconButton
          onClick={handleClick}
          size="small"
          sx={{
            "&:hover": {
              backgroundColor: "action.hover"
            }
          }}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right"
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right"
          }}
        >
          <MenuItem onClick={handleAddItems}>
            <ListItemIcon>
              <AddCircleOutlineIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>
              {t("product-item-row-add-items-in-stock", "Add Items in Stock")}
            </ListItemText>
          </MenuItem>
          <MenuItem onClick={handleView}>
            <ListItemIcon>
              <VisibilityOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>
              {t("product-item-row-view-details", "View Details")}
            </ListItemText>
          </MenuItem>
        </Menu>
      </TableCell>
    </TableRow>
  );
};

export default ProductItemRow;
