import { createContext } from "react";
import { AlertBannerContextType } from "../types/alertBanner";

const defaultAlertBannerContext: AlertBannerContextType = {
  setAlert: () => {},
  resetAlert: () => {}
};

export const AlertBannerContext = createContext<AlertBannerContextType>(
  defaultAlertBannerContext
);

export default AlertBannerContext;
