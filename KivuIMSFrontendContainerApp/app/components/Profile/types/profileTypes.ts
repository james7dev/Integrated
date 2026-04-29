// Base interface for profile data that can be updated
import { ReactNode } from "react";
import { AccountStatus, UserRole } from "../enums/profileEnums";
import { CompanyInfo } from "../../Registration/types/registrationTypes";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  ALERT_BANNER_CODE_SEVERITY,
  ALERT_BANNER_CODE
} from "@kivunova/kivufrontendcommon";
import { User } from "../../Store/types/storeType";

export interface UpdateProfileFormData {
  firstName: string;
  lastName: string;
  phone: string;
  profileImage?: string;
}

export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage: string;
  role: UserRole;
  accountStatus: AccountStatus;
  companyId?: string;
}

export interface PasswordChangeResponse {
  code: API_RESPONSE_CODE;
}

export interface GetProfileResponse {
  getProfile: {
    code: string;
    user: ProfileData;
  };
}

export interface UpdateProfileResponse {
  updateProfile: {
    code: string;
    user: UpdateProfileFormData;
  };
}

export interface ChangePasswordResponse {
  changePassword: PasswordChangeResponse;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface UploadProfileImageResponse {
  uploadProfileImage: {
    code: string;
    user: User;
  };
}

export interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ProfileTabConfig {
  id: number;
  labelKey: string;
  defaultLabel: string;
  ariaControls: string;
  content: ReactNode;
}

export interface CompanyData extends CompanyInfo {
  id: string;
}

export interface GetCompanyResponse {
  getCompanyDetails: {
    company: CompanyData;
    code: API_RESPONSE_CODE;
  };
}

export interface UpdateCompanyResponse {
  updateCompany: {
    company: CompanyData;
    code?: string;
  };
}

export interface ProfileEditFormData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  phoneCountryCode: string;
  profileImage?: string;
}

export interface ProfileEditFormProps {
  onClose: () => void;
  setAlert: (alert: {
    severity: ALERT_BANNER_CODE_SEVERITY;
    code: ALERT_BANNER_CODE;
  }) => void;
}

export interface UpdateCompanyInput {
  companyId: string;
  updates: CompanyInfo;
}

export interface CompanyEditFormModalProps {
  open: boolean;
  onClose: () => void;
}
