import { UserRole, AccountStatus } from "../enums/user";

export interface User {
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
