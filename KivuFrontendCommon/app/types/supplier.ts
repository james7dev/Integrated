import { Address } from "./address";
import { SupplierStatus } from "../enums/supplier";

export interface Supplier {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: Address;
  status?: SupplierStatus;
}
