import React from "react";
import { Routes, Route } from "react-router-dom";
import {
  PAGE_PORTAL_INVENTORY,
  PAGE_PORTAL_INVENTORY_PRODUCT,
  PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL,
  PAGE_PORTAL_INVENTORY_PRODUCT_ITEM,
  PAGE_PORTAL_INVENTORY_CATEGORIES
} from "@kivunova/kivufrontendcommon";
import ProductList from "./components/Products/ProductList";
import ProductDetailPage from "./components/Products/ProductDetailPage";
import ProductItemDetail from "./components/Products/ProductItemDetail";
import CategoryList from "./components/Category/CategoryList";

/**
 * ProductAndCategoryMFE Remote Entry Point
 *
 * This component is exposed via Module Federation and handles all inventory-related routes.
 * The Container mounts this at `/portal/inventory/*`, so we handle relative paths here.
 *
 * Routes are extracted from common package constants by removing the "inventory/" prefix
 * since the MFE is mounted at `/portal/inventory/*`.
 */
const InventoryManagement: React.FC = () => {
  // Extract relative paths by removing the "inventory/" prefix
  const inventoryPrefix = `${PAGE_PORTAL_INVENTORY}/`;
  const productPath = PAGE_PORTAL_INVENTORY_PRODUCT.replace(
    inventoryPrefix,
    ""
  );
  const productDetailPath = PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL.replace(
    inventoryPrefix,
    ""
  );
  const productItemPath = PAGE_PORTAL_INVENTORY_PRODUCT_ITEM.replace(
    inventoryPrefix,
    ""
  );
  const categoriesPath = PAGE_PORTAL_INVENTORY_CATEGORIES.replace(
    inventoryPrefix,
    ""
  );

  return (
    <Routes>
      {/* Product Routes */}
      <Route path={productPath} element={<ProductList />} />
      <Route path={productDetailPath} element={<ProductDetailPage />} />
      <Route path={productItemPath} element={<ProductItemDetail />} />

      {/* Category Routes */}
      <Route path={categoriesPath} element={<CategoryList />} />

      {/* Default route - redirect to products */}
      <Route path="/" element={<ProductList />} />
    </Routes>
  );
};

export default InventoryManagement;
