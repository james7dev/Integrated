export type OTPType = "email" | "phone";

export interface OtpVerifyEmailResponse {
  verifyEmailOtp: {
    code: string;
  };
}

export interface OtpVerifyEmailRequest {
  email: string;
  otp: string;
}

export interface OtpVerifyResponse {
  verifyOTP: {
    verificationToken: string;
    success: boolean;
  };
}

export interface OtpVerifyRequest {
  email: string;
  otp: string;
}
