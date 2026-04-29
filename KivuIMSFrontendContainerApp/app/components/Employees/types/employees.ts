import { AccountStatus, UserRole } from "../../Profile/enums/profileEnums";

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage: string;
  role: UserRole;
  accountStatus: AccountStatus;
  companyId: string;
  storeId: string;
}

export interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage?: string;
  companyId: string;
  storeId: string;
  role: UserRole;
  phoneCountryCode?: string;
}

export interface UpdateEmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage?: string;
}

export interface CreateEmployeeResponse {
  createUser: {
    code: string;
    user?: Employee;
  };
}

export interface GetStoreEmployeeListResponse {
  listStoreUsers: {
    code: string;
    users: Employee[];
  };
}

export interface GetCompanyEmployeeListResponse {
  listCompanyUsers: {
    code: string;
    users: Employee[];
  };
}

export interface GetEmployeeDetailResponse {
  getUser: {
    code: string;
    user: Employee;
  };
}

export interface UpdateEmployeeResponse {
  updateUser: {
    code: string;
    user: Employee;
  };
}

export interface DeleteEmployeeResponse {
  code: string;
}

export interface GetEmployeeDetailRequest {
  userId: string;
}

export interface GetCompanyEmployeeListRequest {
  companyId: string;
}

export interface GetStoreEmployeeListRequest {
  companyId: string;
}

export interface UpdateEmployeeRequest {
  userId: string;
  updates: UpdateEmployeeFormData;
}

export interface DeleteEmployeeRequest {
  userId: string;
}

export interface EmployeeTableProps {
  employees: Employee[];
  title?: string;
  showPhoneColumn?: boolean;
  enableExport?: boolean;
  onExport?: () => void;
}
