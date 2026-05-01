import { BusinessType } from "../enums";

export const BusinessTypeNamingMapping: { [key in BusinessType]: string } = {
  [BusinessType.RETAIL]: "Trade & Retail",
  [BusinessType.EDUCATION]: "Education",
  [BusinessType.HEALTHCARE]: "Healthcare or Medical",
  [BusinessType.MANUFACTURING]: "Production or Manufacturing",
  [BusinessType.NONPROFIT]: "NGO, Non-Profit or Programs",
  [BusinessType.SERVICES]: "Service or Consultancy"
};
