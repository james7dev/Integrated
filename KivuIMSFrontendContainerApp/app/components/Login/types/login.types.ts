// login/types/login.types.ts

// Interfaces and types related to login

export interface LoginFormData {
  email: string;
  password: string;
  remember: boolean;
}

export interface LoginResponse {
  login: {
    code: string;
    accessToken: string;
    refreshToken: string;
    passwordChangeRequired: boolean;
    emailVerified: boolean;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}
