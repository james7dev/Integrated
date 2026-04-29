import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  TableSortLabel,
  useTheme
} from "@mui/material";
import { CategoryNode } from "./types/categoryTypes";
import CategoryRow from "./CategoryRow";

type Order = "asc" | "desc";

export type CategoryListTableProps = {
  categoryTree: CategoryNode[];
  filteredCount: number;
  selectedIds: string[];
  order: Order;
  orderBy: keyof import("./types/categoryTypes").Category;
  onSort: (property: keyof import("./types/categoryTypes").Category) => void;
  onSelectAll: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectOne: (id: string) => void;
  onEdit: (cat: import("./types/categoryTypes").Category) => void;
  onDelete: (cat: import("./types/categoryTypes").Category) => void;
  onView: (cat: import("./types/categoryTypes").Category) => void;
  isMobile: boolean;
};

const COLUMNS = [
  { id: "name", label: "Category name" },
  { id: "productCount", label: "Products" },
  { id: "status", label: "Status" }
] as const;

const CategoryListTable: React.FC<CategoryListTableProps> = ({
  categoryTree,
  filteredCount,
  selectedIds,
  order,
  orderBy,
  onSort,
  onSelectAll,
  onSelectOne,
  onEdit,
  onDelete,
  onView,
  isMobile
}) => {
  const theme = useTheme();

  return (
    <TableContainer
      component={Paper}
      sx={{
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        overflow: "auto",
        boxShadow: "none",
        maxWidth: "100%"
      }}
    >
      <Table
        size="medium"
        stickyHeader
        sx={{ minWidth: isMobile ? 520 : undefined }}
      >
        <TableHead>
          <TableRow>
            <TableCell
              padding="checkbox"
              sx={{ backgroundColor: theme.palette.background.paper }}
            >
              <Checkbox
                color="primary"
                checked={
                  filteredCount > 0 && selectedIds.length === filteredCount
                }
                indeterminate={
                  selectedIds.length > 0 && selectedIds.length < filteredCount
                }
                onChange={onSelectAll}
              />
            </TableCell>
            {COLUMNS.map((col) => (
              <TableCell
                key={col.id}
                sortDirection={orderBy === col.id ? order : false}
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  backgroundColor: theme.palette.background.paper
                }}
              >
                <TableSortLabel
                  active={orderBy === col.id}
                  direction={orderBy === col.id ? order : "asc"}
                  onClick={() => onSort(col.id)}
                >
                  {col.label}
                </TableSortLabel>
              </TableCell>
            ))}
            <TableCell
              align="center"
              sx={{
                fontSize: 13,
                fontWeight: 600,
                backgroundColor: theme.palette.background.paper
              }}
            >
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {categoryTree.map((node) => (
            <CategoryRow
              key={node.id}
              category={node}
              isSelected={selectedIds.includes(node.id)}
              onSelect={onSelectOne}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default CategoryListTable;
