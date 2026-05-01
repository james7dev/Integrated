import { Address } from "./address";
import { API_RESPONSE_CODE } from "../enums";
import { StoreStatus } from "../enums/store";

// ----------------- Store -----------------
export interface CompanyStore {
  id: string;
  companyId: string;
  name: string;
  address: Address;
  status: StoreStatus;
  managerId?: string;
  supplierIds?: string[];
  contactPhone?: string;
  contactEmail?: string;
}

// ----------------- Get Stores -----------------
export interface GetCompanyStoreResponse {
  listStores: {
    code: API_RESPONSE_CODE;
    stores: CompanyStore[];
  };
}

export interface GetCompanyStoreRequest {
  companyId: string;
}

export interface GetStoreDetailRequest {
  storeId: string;
  companyId: string;
}
