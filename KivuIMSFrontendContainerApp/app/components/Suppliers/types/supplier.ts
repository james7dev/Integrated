import { SupplierStatus } from "../enums/supplierStatus";
import { StoreStatus } from "../../Store/enums/storeEnums";
export interface Supplier {
  id: string;
  storeId?: string;
  name: string;
  email?: string;
  phone?: string;
  address?: Address;
  status?: SupplierStatus;
}

/* =====================================================
   Address Types (Nested)
===================================================== */

export interface AddressInput {
  country: string;
  province: string;
  district: string;
  sector: string;
  cell: string;
  village: string;
  streetAddress: string;
}

export interface Address {
  country: string;
  province: string;
  district: string;
  sector: string;
  cell: string;
  village: string;
  streetAddress: string;
}

/* =====================================================
   Input Types
===================================================== */

export interface CreateSupplierInput {
  name: string;
  /** Required for company admin; omitted for store-scoped roles. */
  storeId?: string;
  email?: string | null;
  phone?: string | null;
  address?: AddressInput | null;
}

export interface SupplierUpdatesInput {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: AddressInput | null;
}

export interface UpdateSupplierInput {
  supplierId: string;
  updates: SupplierUpdatesInput;
}

export interface AddStoreSupplierInput {
  storeId: string;
  supplierId: string;
}

export interface RemoveStoreSupplierInput {
  storeId: string;
  supplierId: string;
}

export interface SearchSuppliersInput {
  name?: string | null;
  storeId?: string | null;
}

/* =====================================================
   Response Types
===================================================== */

/** GraphQL `createSupplier` payload (`code` + optional `supplier`). */
export interface CreateSupplierResponse {
  code: string;
  supplier: Supplier | null;
}

/** GraphQL `updateSupplier` payload (`code` + optional `supplier`). */
export interface UpdateSupplierResponse {
  code: string;
  supplier: Supplier | null;
}

/* =====================================================
   Store ↔ Supplier Responses
===================================================== */

export interface StoreSupplierResponse {
  id: string;
  companyId: string;
  name: string;
  address?: Address | null;
  status: StoreStatus;
  supplierIds: string[];
}

export type AddStoreSupplierResponse = StoreSupplierResponse;
export type RemoveStoreSupplierResponse = StoreSupplierResponse;

/* =====================================================
   Search Response
===================================================== */

export interface SearchSuppliersResponse {
  suppliers: Supplier[];
}

export interface DeleteSupplierInput {
  supplierId: string;
}

export interface DeleteSupplierResponse {
  code: string;
}

export interface GetSupplierListResponse {
  suppliers: Supplier[];
}
