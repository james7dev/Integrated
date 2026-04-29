import { stringFormatter } from "@kivunova/kivufrontendcommon";
import { Category, CategoryNode } from "../types/categoryTypes";

/** Format path for display: each segment via common stringFormatter (e.g. "parent/child" -> "Parent / Child"). */
export const formatCategoryPath = (path: string | undefined | null): string => {
  if (path == null || path === "") return "-";
  return path
    .split("/")
    .filter(Boolean)
    .map((segment) => stringFormatter(segment.trim()))
    .join(" / ");
};

/** Returns only leaf categories (no children) for product filters etc. */
export const getLeafCategories = (categories: Category[]): Category[] => {
  const parentIds = new Set(
    categories.filter((c) => c.parentId).map((c) => c.parentId as string)
  );
  return categories.filter((cat) => !parentIds.has(cat.id));
};

export const buildCategoryTree = (categories: Category[]): CategoryNode[] => {
  const map = new Map<string, CategoryNode>();

  // Initialize all categories with empty children arrays
  categories.forEach((c) => map.set(c.id, { ...c, children: [] }));

  const roots: CategoryNode[] = [];

  // Connect parent → child
  map.forEach((cat) => {
    if (cat.parentId && map.has(cat.parentId)) {
      map.get(cat.parentId)!.children.push(cat);
    } else {
      roots.push(cat);
    }
  });

  return roots;
};
