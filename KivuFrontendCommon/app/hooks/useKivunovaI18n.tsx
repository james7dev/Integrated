import { useContext } from "react";
import { KivuI18nContext } from "../context";

export const useKivunovaI18n = () => {
  return useContext(KivuI18nContext);
};
