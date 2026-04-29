import { AUTH_STATUS } from "../enums/authEnums";
import { MembershipStatus } from "../../types/membership";

export interface OtpCInfo {
  email?: string;
}

export interface AuthStatus {
  status: AUTH_STATUS;
  authorized?: boolean;
}

export interface AuthContextInfo {
  otp?: OtpCInfo;
  auth: AuthStatus;
  membership?: MembershipStatus;
}

export interface AuthContextType {
  authContextInfo: AuthContextInfo;
  updateAuthContextInfo: (info: AuthContextInfo) => void;
}
