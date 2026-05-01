import { createContext } from "react";
import { KivuIEnvConfigContextType } from "./types/types";
import { COUNTRY_CODE, STAGE } from "../enums";

export const defaultKivuEnvConfigContext: KivuIEnvConfigContextType = {
  countryCode: COUNTRY_CODE.RWANDA,
  stage: STAGE.STAGING
};
export const KivuEnvConfigContext = createContext<KivuIEnvConfigContextType>(
  defaultKivuEnvConfigContext
);
