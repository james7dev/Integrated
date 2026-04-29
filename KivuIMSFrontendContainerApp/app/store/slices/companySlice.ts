import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface CompanyState {
  /** ISO 4217 code from getCompanyBasicInfo.company.currencyCode */
  currencyCode: string | null;
}

export const initialCompanyState: CompanyState = {
  currencyCode: null
};

export const companySlice = createSlice({
  name: "company",
  initialState: initialCompanyState,
  reducers: {
    setCompanyCurrencyCode: (state, action: PayloadAction<string | null>) => {
      state.currencyCode = action.payload;
    }
  }
});

export const { setCompanyCurrencyCode } = companySlice.actions;

export default companySlice.reducer;
