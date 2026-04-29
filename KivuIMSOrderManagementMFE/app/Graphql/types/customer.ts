import { Address } from "@kivunova/kivufrontendcommon";
import { CustomerType } from "../enums/customerType";

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  tin?: string;
  phone?: string;
  email?: string;
  address?: Address;
  type: CustomerType;
}

export interface CreateCustomerInput {
  companyId: string;
  storeId?: string;
  name: string;
  type: CustomerType;
  phone?: string;
  email?: string;
  tin?: string;
  address?: Address;
}

export interface CreateCustomerResponse {
  createCustomer: {
    code: string;
    customer?: Customer;
  };
}

export interface ListCustomersResponse {
  listCustomers: {
    code: string;
    customers: Customer[];
  };
}
