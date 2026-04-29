import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import { MembershipStatus } from "../../types/membership";

export interface AuthorizeResponse {
  authorize: {
    code: string;
    authorized: boolean;
    accessToken: string;
    refreshToken: string;
    userId: string;
    role?: string;
    membership: MembershipStatus;
  };
}

export interface AuthorizeRequest {
  accessToken: string;
  refreshToken: string;
}

export interface LogoutResponse {
  logout: {
    code: API_RESPONSE_CODE;
  };
}
