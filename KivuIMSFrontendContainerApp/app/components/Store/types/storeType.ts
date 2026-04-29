import { StoreStatus } from "../enums/storeEnums";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import { Employee } from "../../Employees/types/employees";

// ----------------- Address -----------------
export interface StoreAddress {
  country?: string;
  province?: string;
  district?: string;
  sector?: string;
  cell?: string;
  village?: string;
  streetAddress?: string;
}

// ----------------- Store -----------------
export interface CompanyStore {
  id: string;
  companyId: string;
  name: string;
  address: StoreAddress;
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

export interface GetStoreDetailsRequest {
  storeId: string;
}

export interface GetStoreDetailsResponse {
  getStoreDetails: {
    code: API_RESPONSE_CODE;
    store: CompanyStore | null;
  };
}

export interface GetStoreDetailResponse {
  listStore: {
    code: API_RESPONSE_CODE;
    store: CompanyStore;
  };
}

export interface GetStoreDetailRequest {
  storeId: string;
  companyId: string;
}

// ----------------- Update Store -----------------
export interface StoreUpdatesInput {
  name?: string;
  address?: StoreAddress;
  status?: StoreStatus;
  contactPhone?: string;
  contactEmail?: string;
  // supplierIds?: string[];
}

export interface UpdateStoreRequest {
  storeId: string;
  updates: StoreUpdatesInput;
}

// ----------------- Create Store -----------------
export interface CreateStoreRequest {
  companyId: string;
  name: string;
  address: StoreAddress;
}

// ----------------- Update Store Status -----------------
export interface UpdateStoreStatusRequest {
  storeId: string;
  status: StoreStatus;
}

// ----------------- Assign Store Admin -----------------
export interface AssignStoreAdminRequest {
  storeId: string;
  userId: string;
}

// ----------------- Add Store Supplier -----------------
export interface AddStoreSupplierRequest {
  storeId: string;
  supplierId: string;
}

// ----------------- Remove Store Supplier -----------------
export interface RemoveStoreSupplierRequest {
  storeId: string;
  supplierId: string;
}

// ----------------- List Store Users -----------------
export interface ListStoreUsersRequest {
  storeIds: string[];
}

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  companyId?: string;
  storeId?: string;
}

export interface ListStoreUsersResponse {
  listStoresUsers: {
    code: API_RESPONSE_CODE;
    users: Employee[];
  };
}

// Response after creating a store
export interface CreateStoreResponse {
  createStore: {
    code: string;
    store: Store | null;
  };
}

// Response after updating a store
export interface UpdateStoreResponse {
  updateStore: {
    code: string;
    store: Store | null;
  };
}

// Response after updating store status
export interface UpdateStoreStatusResponse {
  updateStoreStatus: {
    code: string;
    storeId: string | null;
    status: StoreStatus | null;
  };
}

// Response after assigning a store admin
export interface AssignStoreAdminResponse {
  assignStoreAdmin: {
    code: string;
    user: User | null;
  };
}

// Response after adding a supplier to a store
export interface AddStoreSupplierResponse {
  addStoreSupplier: {
    id: string;
    companyId: string;
    name: string;
    address: Address | null;
    status: StoreStatus;
    supplierIds: string[];
  };
}

// Response after removing a supplier from a store
export interface RemoveStoreSupplierResponse {
  removeStoreSupplier: {
    id: string;
    companyId: string;
    name: string;
    address: Address | null;
    status: StoreStatus;
    supplierIds: string[];
  };
}

// ------------------------------------------------------------------
// Additional types from schema if needed:

export interface Store {
  id: string;
  companyId: string;
  name: string;
  address: Address | null;
  status: StoreStatus | null;
}

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  profileImage?: string;
  role?: string;
  companyId?: string;
  storeId?: string;
  emailVerified?: boolean;
  passwordChangeRequired?: boolean;
}

export interface Address {
  country?: string;
  province?: string;
  district?: string;
  sector?: string;
  cell?: string;
  village?: string;
  streetAddress?: string;
}

export interface AddressInput {
  country: string;
  province: string;
  district: string;
  sector: string;
  cell: string;
  village: string;
  streetAddress: string;
}

export interface StoreFormData {
  name: string;
  companyId: string;
  address: AddressInput;
}

export interface AddStoreModalProps {
  open: boolean;
  onClose: () => void;
}

export interface DeleteStoreResponse {
  deleteStore: {
    code: API_RESPONSE_CODE;
    store: CompanyStore;
  };
}

export interface ChangeStoreManagerResponse {
  code: string;
  store: Store;
}

export interface ChangeStoreManagerRequest {
  storeId: string;
  managerId: string;
}
