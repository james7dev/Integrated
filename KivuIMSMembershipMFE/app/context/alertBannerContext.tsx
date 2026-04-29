import { createContext } from "react";
import { AlertBannerContextType } from "@kivunova/kivufrontendcommon";

const AlertBannerContext = createContext<AlertBannerContextType>({
  setAlert: () => {},
  resetAlert: () => {},
});

export default AlertBannerContext;
