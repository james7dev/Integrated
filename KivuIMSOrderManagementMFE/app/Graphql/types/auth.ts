import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";

export interface AuthorizeResponse {
  authorize: {
    code: string;
    authorized: boolean;
    accessToken: string;
    refreshToken: string;
    userId: string;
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
