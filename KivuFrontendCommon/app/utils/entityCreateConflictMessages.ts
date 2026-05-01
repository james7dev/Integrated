import { API_RESPONSE_CODE } from "../enums/api";

/** API codes for which create-customer failures are shown on the form instead of only the banner. */
export const CUSTOMER_CREATE_MODAL_CONFLICT_CODES: ReadonlySet<string> =
  new Set([
    API_RESPONSE_CODE.CONFLICT,
    API_RESPONSE_CODE.CUSTOMER_PHONE_EXISTS,
    API_RESPONSE_CODE.CUSTOMER_EMAIL_EXISTS,
    API_RESPONSE_CODE.CUSTOMER_TIN_EXISTS
  ]);

/** API codes for which create-supplier failures are shown on the form instead of only the banner. */
export const SUPPLIER_CREATE_MODAL_CONFLICT_CODES: ReadonlySet<string> =
  new Set([
    API_RESPONSE_CODE.CONFLICT,
    API_RESPONSE_CODE.SUPPLIER_PHONE_EXISTS,
    API_RESPONSE_CODE.SUPPLIER_EMAIL_EXISTS
  ]);

export function translateCustomerCreateConflict(
  t: (key: string, fallback: string) => string,
  code: string
): string {
  switch (code) {
    case API_RESPONSE_CODE.CONFLICT:
      return t(
        "customer-create-conflict-generic",
        "A customer with these details may already exist. Try a different phone number or email."
      );
    case API_RESPONSE_CODE.CUSTOMER_PHONE_EXISTS:
      return t(
        "customer-phone-exists",
        "A customer with this phone number already exists."
      );
    case API_RESPONSE_CODE.CUSTOMER_EMAIL_EXISTS:
      return t(
        "customer-email-exists",
        "A customer with this email address already exists."
      );
    case API_RESPONSE_CODE.CUSTOMER_TIN_EXISTS:
      return t(
        "customer-tin-exists",
        "A customer with this TIN already exists."
      );
    default:
      return t(
        "create-customer-failed",
        "Could not create customer. Please try again."
      );
  }
}

export function translateSupplierCreateConflict(
  t: (key: string, fallback: string) => string,
  code: string
): string {
  switch (code) {
    case API_RESPONSE_CODE.CONFLICT:
      return t(
        "supplier-create-conflict-generic",
        "A supplier with these details may already exist. Try a different phone number or email."
      );
    case API_RESPONSE_CODE.SUPPLIER_PHONE_EXISTS:
      return t(
        "supplier-phone-exists",
        "A supplier with this phone number already exists."
      );
    case API_RESPONSE_CODE.SUPPLIER_EMAIL_EXISTS:
      return t(
        "supplier-email-exists",
        "A supplier with this email address already exists."
      );
    default:
      return t(
        "create-supplier-failed",
        "Could not create supplier. Please try again."
      );
  }
}
