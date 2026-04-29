/**
 * Minimal supplier type for product MFE (e.g. dropdowns).
 * Aligns with container listAllSuppliers (ListSuppliersResponse: code + suppliers).
 */
export interface Supplier {
  id: string;
  storeId?: string;
  name: string;
  email?: string;
  phone?: string;
  status?: string;
}

export interface CreateSupplierInput {
  name: string;
  /** Required for company admin when creating from a store context; omitted for JWT store roles. */
  storeId?: string;
  email?: string;
  phone?: string;
}
