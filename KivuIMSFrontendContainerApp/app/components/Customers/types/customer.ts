import { Address } from "@kivunova/kivufrontendcommon";
import { CustomerType } from "../enums/customerType";

export interface Customer {
  id: string;
  companyId: string;
  storeId?: string;
  name: string;
  tin?: string; // Optional for INDIVIDUAL, required for COMPANY
  /** Present when set; optional if email is provided. */
  phone?: string;
  email?: string; // optional, unique per company if provided
  address?: Address;
  type: CustomerType;
}

export interface CustomerFormData {
  companyId: string;
  storeId?: string;
  name: string;
  tin?: string;
  phoneOrEmail: string;
  phoneCountryCode: string;
  address?: Address;
  type: CustomerType;
}

// Type definitions
export interface ListCustomersInput {
  companyId?: string;
  storeId?: string;
}

export interface ListCustomersResponse {
  listCustomers: {
    code: string;
    customers: Customer[];
  };
}

export interface GetCustomerInput {
  customerId: string;
}

export interface GetCustomerResponse {
  getCustomer: {
    code: string;
    customer: Customer;
  };
}

export type CreateCustomerInput = Omit<Customer, "id">;

export interface CreateCustomerResponse {
  createCustomer: {
    code: string;
    customer: Customer;
  };
}

export interface CustomerUpdatesInput {
  name?: string;
  type?: CustomerType;
  phone?: string;
  email?: string;
  tin?: string;
  address?: Address;
}
export interface UpdateCustomerInput {
  customerId: string;
  companyId: string;
  updates: CustomerUpdatesInput;
}

export interface UpdateCustomerResponse {
  updateCustomer: {
    code: string;
    customer: Customer;
  };
}

export interface DeleteCustomerInput {
  customerId: string;
  companyId: string;
}

export interface DeleteCustomerResponse {
  deleteCustomer: {
    code: string;
  };
}
