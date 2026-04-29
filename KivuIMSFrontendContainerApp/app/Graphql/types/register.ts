import { AccountStatus, StoreStatus } from "@kivunova/kivufrontendcommon";
import { CompanyStatus } from "../../components/Company/enums/companyStatus";

export interface RegisterResponse {
  register: {
    code: string;
    userId: string;
    companyStatus: CompanyStatus;
    adminStatus: AccountStatus;
    storeId: string;
    storeStatus: StoreStatus;
  };
}

export interface AdminRequestInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  profileImage: string;
}

export interface CompanyRequestInfo {
  name: string;
  businessType: string;
  currencyCode: string;
  registrationNumber: string;
  description: string;
  address: {
    province: string;
    district: string;
    sector: string;
    cell: string;
    village: string;
    streetAddress: string;
    country: string;
  };
}

export interface RegisterRequest {
  company: CompanyRequestInfo;
  admin: AdminRequestInfo;
}
