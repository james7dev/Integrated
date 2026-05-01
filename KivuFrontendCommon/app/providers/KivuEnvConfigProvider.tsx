import React from "react";
import { KivuEnvConfigContext } from "../context";
import { COUNTRY_CODE, STAGE } from "../enums";

/**
 * KivuEnvConfigProvider
 *
 * Provides environment configuration context.
 * Manages country code and stage (environment) settings.
 */
export const KivuEnvConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  // Webpack uses process.env with REACT_APP_ prefix
  const countryCode =
    (process.env.REACT_APP_COUNTRY_CODE as COUNTRY_CODE | undefined) ||
    COUNTRY_CODE.RWANDA;
  const stage =
    (process.env.REACT_APP_STAGE as STAGE | undefined) || STAGE.STAGING;

  return (
    <KivuEnvConfigContext.Provider value={{ countryCode, stage }}>
      {children}
    </KivuEnvConfigContext.Provider>
  );
};
