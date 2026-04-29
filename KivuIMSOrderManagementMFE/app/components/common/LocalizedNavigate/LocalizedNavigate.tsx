import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import {
  KivuI18nContext,
  localizedPath,
  PAGE_PORTAL_ORDERS_PURCHASE_LIST,
  PORTAL_PREFIX,
  LOCALE
} from "@kivunova/kivufrontendcommon";

/** Redirects to the purchase orders list with locale-prefixed path when running standalone. */
const LocalizedNavigateToOrders: React.FC = () => {
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const lang = language ?? LOCALE.EN;
  const defaultL = defaultLang ?? LOCALE.EN;
  const to = localizedPath(
    `/${PORTAL_PREFIX}/${PAGE_PORTAL_ORDERS_PURCHASE_LIST}`,
    lang,
    defaultL
  );
  return <Navigate to={to} replace />;
};

export default LocalizedNavigateToOrders;
