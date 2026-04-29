export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordFormData {
  otp: string;
  newPassword: string;
  confirmPassword: string;
}
