import React, { useState } from "react";
import { TableRow,
  TableCell,
  IconButton,
  Box,
  Typography,
  Table,
  TableBody,
  Collapse,
  useTheme,
  ,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  Tooltip } from "@mui/material";
import { useResponsive } from "@/components/common/responsive";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import FolderIcon from "@mui/icons-material/Folder";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import {
  stringFormatter,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import { Category, CategoryNode } from "./types/categoryTypes";
import { formatCategoryPath } from "./utils/categoryUtils";

// ==================== INTERFACES ====================
interface CategoryRowProps {
  category: CategoryNode;
  level?: number;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onEdit: (cat: Category) => void;
  onDelete: (cat: Category) => void;
  onView?: (cat: Category) => void;
}

// ==================== COMPONENT ====================
const CategoryRow: React.FC<CategoryRowProps> = ({
  category,
  level = 0,
  isSelected = false,
  onSelect,
  onEdit,
  onDelete,
  onView
}) => {
  // ==================== HOOKS ====================
  const theme = useTheme();
  const { isMobile: matchMD } = useResponsive();
  const { t } = useKivunovaTranslation();

  // ==================== STATE ====================
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // ==================== DERIVED VALUES ====================
  const hasChildren = category.children && category.children.length > 0;
  const indentPx = level * 32;
  const backgroundColor =
    level > 0 ? `rgba(0, 0, 0, ${0.02 * level})` : "transparent";

  // ==================== HANDLERS ====================
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    onEdit(category);
    handleMenuClose();
  };

  const handleDelete = () => {
    onDelete(category);
    handleMenuClose();
  };

  const handleView = () => {
    if (onView) {
      onView(category);
    }
    handleMenuClose();
  };

  const handleToggleExpand = () => {
    setOpen(!open);
  };

  const handleCheckboxChange = () => {
    if (onSelect) {
      onSelect(category.id);
    }
  };

  // ==================== UTILITY FUNCTIONS ====================
  const getStatusColor = (
    status: string
  ): "success" | "default" | "error" | "warning" => {
    const statusLower = status?.toLowerCase();
    if (statusLower === "active") return "success";
    if (statusLower === "inactive") return "default";
    if (statusLower === "archived") return "warning";
    return "default";
  };

  // ==================== RENDER ====================
  return (
    <>
      {/* Main Category Row */}
      <TableRow
        hover
        sx={{
          backgroundColor,
          "&:hover": {
            backgroundColor:
              level > 0
                ? `rgba(0, 0, 0, ${0.04 * level})`
                : theme.palette.action.hover
          }
        }}
      >
        {/* Checkbox Column */}
        <TableCell padding="checkbox">
          {onSelect && (
            <Checkbox
              checked={isSelected}
              onChange={handleCheckboxChange}
              size="small"
              sx={{ ml: `${Math.min(level * 8, 24)}px` }}
            />
          )}
        </TableCell>

        {/* Category Name Column with Hierarchy */}
        <TableCell>
          <Box display="flex" alignItems="center" sx={{ pl: `${indentPx}px` }}>
            {/* Hierarchy Connector Line */}
            {level > 0 && (
              <Box
                sx={{
                  position: "absolute",
                  left: indentPx - 16,
                  top: 0,
                  bottom: 0,
                  width: 2,
                  backgroundColor: theme.palette.divider
                }}
              />
            )}

            {/* Expand/Collapse Button */}
            {hasChildren ? (
              <IconButton
                size="small"
                onClick={handleToggleExpand}
                sx={{ mr: 1 }}
                aria-label={
                  open
                    ? t("collapse-category", "Collapse category")
                    : t("expand-category", "Expand category")
                }
              >
                {open ? (
                  <KeyboardArrowDownIcon fontSize="small" />
                ) : (
                  <KeyboardArrowRightIcon fontSize="small" />
                )}
              </IconButton>
            ) : (
              <Box sx={{ width: 40 }} /> // Spacer for alignment
            )}

            {/* Folder Icon */}
            <Box
              sx={{
                mr: 1,
                display: "flex",
                alignItems: "center",
                color: theme.palette.primary.main
              }}
            >
              {hasChildren && open ? (
                <FolderOpenIcon fontSize="small" />
              ) : (
                <FolderIcon fontSize="small" />
              )}
            </Box>

            {/* Category Name and Info */}
            <Box flex={1}>
              <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                <Typography
                  fontWeight={level === 0 ? 600 : 500}
                  sx={{
                    fontSize: level === 0 ? 14 : 13,
                    color: "text.primary"
                  }}
                >
                  {category.name}
                </Typography>

                {/* Level Badge */}
                {level > 0 && (
                  <Chip
                    label={`L${level}`}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: 10,
                      fontWeight: 600,
                      backgroundColor: `rgba(${theme.palette.primary.main}, 0.1)`,
                      color: theme.palette.primary.main
                    }}
                  />
                )}
              </Box>

              {/* Category Path (Desktop Only) */}
              {!matchMD && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    fontSize: 12,
                    mt: 0.5,
                    fontFamily: "monospace"
                  }}
                >
                  {formatCategoryPath(category.path)}
                </Typography>
              )}
            </Box>
          </Box>
        </TableCell>

        {/* Product Count Column */}
        <TableCell>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="body2" fontWeight={500}>
              {category.productCount || 0}
            </Typography>
            {(category.productCount || 0) > 0 && (
              <Typography variant="caption" color="text.secondary">
                {t("items", "items")}
              </Typography>
            )}
          </Box>
        </TableCell>

        {/* Status Column */}
        <TableCell>
          <Chip
            label={stringFormatter(category.status || "active")}
            color={getStatusColor(category.status || "active")}
            size="small"
            sx={{ fontWeight: 500 }}
          />
        </TableCell>

        {/* Actions Column */}
        <TableCell align="center">
          <Tooltip title={t("more-actions", "More actions")}>
            <IconButton
              size="small"
              onClick={handleMenuOpen}
              aria-label={t("category-actions", "Category actions")}
              aria-controls={anchorEl ? "category-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={anchorEl ? "true" : undefined}
              sx={{
                backgroundColor: anchorEl
                  ? theme.palette.action.selected
                  : "transparent",
                "&:hover": {
                  backgroundColor: theme.palette.action.hover
                }
              }}
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Actions Menu */}
          <Menu
            id="category-menu"
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right"
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right"
            }}
            PaperProps={{
              sx: {
                boxShadow: theme.shadows[3],
                minWidth: 180
              }
            }}
          >
            {/* View Details */}
            <MenuItem onClick={handleView}>
              <ListItemIcon>
                <VisibilityOutlinedIcon fontSize="small" color="action" />
              </ListItemIcon>
              <ListItemText>{t("view-details", "View Details")}</ListItemText>
            </MenuItem>

            {/* Edit Category */}
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditOutlinedIcon fontSize="small" color="primary" />
              </ListItemIcon>
              <ListItemText>{t("edit-category", "Edit Category")}</ListItemText>
            </MenuItem>

            {/* Delete Category */}
            <MenuItem onClick={handleDelete}>
              <ListItemIcon>
                <DeleteOutlineOutlinedIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>
                {t("delete-category", "Delete Category")}
              </ListItemText>
            </MenuItem>
          </Menu>
        </TableCell>
      </TableRow>

      {/* Recursive Children Rows */}
      {hasChildren && (
        <TableRow>
          <TableCell
            colSpan={5}
            sx={{
              p: 0,
              borderBottom: open ? `1px solid ${theme.palette.divider}` : "none"
            }}
          >
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Table size="small">
                <TableBody>
                  {category.children!.map((child) => (
                    <CategoryRow
                      key={child.id}
                      category={child}
                      level={level + 1}
                      isSelected={isSelected}
                      onSelect={onSelect}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onView={onView}
                    />
                  ))}
                </TableBody>
              </Table>
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  );
};

export default CategoryRow;
