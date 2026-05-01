import React, { type FC, type ReactNode, useMemo, useState } from "react";
import { AlertBannerContext } from "../context/AlertBannerContext";
import { AlertBanner, AlertBannerContextType } from "../types/alertBanner";

/**
 * AlertBannerProvider
 *
 * Provides alert banner context for displaying application-wide alerts.
 * This provider manages alert state and provides methods to set and reset alerts.
 */
export const AlertBannerProvider: FC<{ children: ReactNode }> = ({
  children
}) => {
  const [alert, setAlert] = useState<AlertBanner>();

  const resetAlert = () => {
    setAlert(undefined);
  };

  const contextValue = useMemo((): AlertBannerContextType => {
    return { alert, setAlert, resetAlert };
  }, [alert]);

  return (
    <AlertBannerContext.Provider value={contextValue}>
      {children}
    </AlertBannerContext.Provider>
  );
};

export default AlertBannerProvider;
