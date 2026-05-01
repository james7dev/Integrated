import { ALERT_BANNER_CODE } from "../enums/alertCode";

export const AlertBannerCodeMap: Record<
  ALERT_BANNER_CODE,
  { translationKey: string; value: string }
> = {
  [ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR]: {
    translationKey: "internal-server-error-text",
    value: "Something went wrong, please try again."
  },
  [ALERT_BANNER_CODE.USER_NOT_FOUND]: {
    translationKey: "user-not-found-text",
    value:
      "Email doesn't exist, please register or sign in with a different email."
  },
  [ALERT_BANNER_CODE.FAIL_TO_SEND_EMAIL]: {
    translationKey: "fail-to-send-email-text",
    value:
      "We are unable to send OTP code. Please verify your email and try again or refresh the browser."
  },
  [ALERT_BANNER_CODE.ACCESS_DENIED]: {
    translationKey: "access-denied-text",
    value:
      "Access denied. Please log in and try again, or verify that you have the necessary permissions to access this resource."
  },
  [ALERT_BANNER_CODE.UNAUTHORIZED]: {
    translationKey: "unauthorized-text",
    value: "You are not authorized. Please log in again."
  },
  [ALERT_BANNER_CODE.FAILED_TO_UPLOAD_FILE_TO_S3]: {
    translationKey: "failed-to-upload-file-text",
    value:
      "Something went wrong while uploading your file, please refresh the browser and try again."
  },
  [ALERT_BANNER_CODE.INVALID_OR_UNPOSTED_JOB]: {
    translationKey: "invalid-or-unposted-job-text",
    value:
      "This job does not exist or it's unposted. Please try a different job."
  },
  [ALERT_BANNER_CODE.EMAIL_INVALID]: {
    translationKey: "invalid-email-text",
    value:
      "The email address you entered is invalid. Check the format (e.g., name@example.com)."
  },
  [ALERT_BANNER_CODE.INVALID_OTP]: {
    translationKey: "invalid-otp-text",
    value:
      "OTP provided is invalid. Please check your email or resend OTP again."
  },
  [ALERT_BANNER_CODE.MEMBER_NOT_FOUND]: {
    translationKey: "member-not-found-text",
    value:
      "Email doesn't exist, please register or sign in with a different email."
  },
  [ALERT_BANNER_CODE.NOT_FOUND]: {
    translationKey: "not-found-text",
    value:
      "The requested resource was not found or the input is invalid. Please refresh your browser and try again."
  },
  [ALERT_BANNER_CODE.INTERNAL_ERROR]: {
    translationKey: "internal-error-text",
    value: "Something went wrong, please try again."
  },
  [ALERT_BANNER_CODE.EMAIL_ALREADY_EXISTS]: {
    translationKey: "email-already-exists-text",
    value: "Email already exists. Please use a different email."
  },
  [ALERT_BANNER_CODE.INVALID_CREDENTIALS]: {
    translationKey: "invalid-credentials-text",
    value:
      "Invalid email or password. Please check your credentials and try again."
  },
  [ALERT_BANNER_CODE.PHONE_ALREADY_EXISTS]: {
    translationKey: "phone-already-exists-text",
    value:
      "This phone number is already registered. Please use a different phone number."
  },

  [ALERT_BANNER_CODE.STORE_UPDATED]: {
    translationKey: "store-updated-success-message",
    value: "Store updated successfully."
  },

  [ALERT_BANNER_CODE.STORE_CREATED]: {
    translationKey: "store-created-success-message",
    value: "Store created successfully."
  },
  [ALERT_BANNER_CODE.COMPANY_UPDATED_SUCCESSFULLY]: {
    translationKey: "company-update-success-message",
    value: "Company updated successfully."
  },
  [ALERT_BANNER_CODE.DUPLICATE_KEYS]: {
    translationKey: "duplicate-keys-text",
    value:
      "One or more fields are already existing. Please verify and try again."
  },
  [ALERT_BANNER_CODE.DUPLICATE_PASSWORD]: {
    translationKey: "duplicate-password-text",
    value: "Please use a new password. Old and new password are similar."
  },
  [ALERT_BANNER_CODE.DUPLICATE_COMPANY_NAME]: {
    translationKey: "duplicate-company-name-text",
    value:
      "Please use a new company name. Old and new company names are similar."
  },
  [ALERT_BANNER_CODE.DUPLICATE_COMPANY_REGISTRATION_NUMBER]: {
    translationKey: "duplicate-reg-number-text",
    value:
      "Please use a new registration number. Old and new registration numbers are similar."
  },
  [ALERT_BANNER_CODE.RESEND_OTP_SUCCESS]: {
    translationKey: "resend-otp-success-text",
    value: "OTP resent successfully."
  },
  [ALERT_BANNER_CODE.REGISTRATION_SUCCESS]: {
    translationKey: "registration-success-text",
    value: "Your account has been created successfully."
  },
  [ALERT_BANNER_CODE.ACCOUNT_NOT_ACTIVE]: {
    translationKey: "login-inactive-account-error-text",
    value:
      "Your account is inactive. Please check your email or contact your admin to activate it."
  },
  [ALERT_BANNER_CODE.PROFILE_UPDATED]: {
    translationKey: "profile-updated-success-message",
    value: "Profile updated successfully."
  },
  [ALERT_BANNER_CODE.IMAGE_UPLOAD_SUCCESS]: {
    translationKey: "image-uploaded-success-message",
    value: "Image uploaded successfully."
  },
  [ALERT_BANNER_CODE.IMAGE_SIZE_ERROR]: {
    translationKey: "image-size-error-message",
    value: "Image is too big. Please choose a smaller image."
  },
  [ALERT_BANNER_CODE.IMAGE_TYPE_ERROR]: {
    translationKey: "image-type-error-message",
    value: "Invalid type used, please upload a valid image."
  },
  [ALERT_BANNER_CODE.PASSWORD_INCORRECT]: {
    translationKey: "password-incorrect-type-error-message",
    value: "Oops! That password isn't correct. Please try again."
  },
  [ALERT_BANNER_CODE.PASSWORD_CHANGED_SUCCESS]: {
    translationKey: "password-changed-success-message",
    value: "Password changed successfully."
  },
  [ALERT_BANNER_CODE.OK]: {
    translationKey: "success-text",
    value: "Operation completed successfully."
  },
  [ALERT_BANNER_CODE.FETCHED_SUCCESSFULLY]: {
    translationKey: "fetched-successfully-text",
    value: "Data fetched successfully."
  },
  [ALERT_BANNER_CODE.PASWORD_RESET_SUCCESSFULLY]: {
    translationKey: "password-reset-successfully",
    value: "Password reset successfully."
  },
  [ALERT_BANNER_CODE.LOGGED_IN_SUCCESSFULLY]: {
    translationKey: "logged-in-successfully",
    value: "Logged in successfully."
  },
  [ALERT_BANNER_CODE.IMAGE_UPLOAD_FAILED]: {
    translationKey: "upload-image-error-message",
    value: "Failed to upload image"
  },
  [ALERT_BANNER_CODE.EMPLOYEE_UPDATED]: {
    translationKey: "update-employee-success-message",
    value: "Employee updated successfully"
  },
  [ALERT_BANNER_CODE["FORBIDDEN"]]: {
    translationKey: "forbidden-error-message",
    value:
      "Access denied. Please verify that you have the necessary permissions to access this resource."
  },
  [ALERT_BANNER_CODE.STORE_USERS_FETCHED]: {
    translationKey: "stores-users-success-message",
    value: "Store users fetched successfully"
  },
  [ALERT_BANNER_CODE.STORE_UPDATE_FAILED]: {
    translationKey: "stores-update-failed-message",
    value: "Store update failed"
  },
  [ALERT_BANNER_CODE.STORE_MANAGER_UPDATED]: {
    translationKey: "store-manager-update-success-message",
    value: "Store  manager updated successfully"
  },
  [ALERT_BANNER_CODE.STORE_MANAGER_UPDATE_FAILED]: {
    translationKey: "store-manager-update-failed-message",
    value: "Store manager update failed"
  },
  [ALERT_BANNER_CODE.CUSTOMER_CREATED_SUCCESSFULLY]: {
    translationKey: "create-customer-success-message",
    value: "Customer created successfully"
  },
  [ALERT_BANNER_CODE.CUSTOMER_UPDATED_SUCCESSFULLY]: {
    translationKey: "update-customer-success-message",
    value: "Customer updated successfully"
  },
  [ALERT_BANNER_CODE.CUSTOMER_DELETED_SUCCESSFULLY]: {
    translationKey: "delete-customer-success-message",
    value: "Customer deleted successfully"
  },
  [ALERT_BANNER_CODE.CUSTOMER_TIN_EXISTS]: {
    translationKey: "add-customer-failed-message",
    value: "Customer TIN already exists"
  },
  [ALERT_BANNER_CODE.CUSTOMER_PHONE_EXISTS]: {
    translationKey: "customer-phone-exists-text",
    value: "A customer with this phone number already exists."
  },
  [ALERT_BANNER_CODE.CUSTOMER_EMAIL_EXISTS]: {
    translationKey: "customer-email-exists-text",
    value: "A customer with this email address already exists."
  },
  [ALERT_BANNER_CODE.SUPPLIER_PHONE_EXISTS]: {
    translationKey: "supplier-phone-exists-text",
    value: "A supplier with this phone number already exists."
  },
  [ALERT_BANNER_CODE.SUPPLIER_EMAIL_EXISTS]: {
    translationKey: "supplier-email-exists-text",
    value: "A supplier with this email address already exists."
  },
  [ALERT_BANNER_CODE.CONFLICT]: {
    translationKey: "api-conflict-generic-text",
    value:
      "This action conflicts with existing data. Please change your input and try again."
  },
  // Product / product item
  [ALERT_BANNER_CODE.PRODUCT_NOT_FOUND]: {
    translationKey: "product-not-found-text",
    value: "Product not found. Please check the product and try again."
  },
  [ALERT_BANNER_CODE.PRODUCT_ITEM_NOT_FOUND]: {
    translationKey: "product-item-not-found-text",
    value: "Product item not found. Please refresh and try again."
  },
  [ALERT_BANNER_CODE.PRODUCT_HAS_ACTIVE_PRODUCT_ITEMS]: {
    translationKey: "product-has-active-items-text",
    value:
      "This product still has items in inventory. Sell or remove every item before deleting the product."
  },
  [ALERT_BANNER_CODE.PRODUCT_ITEM_NOT_MODIFIABLE]: {
    translationKey: "product-item-not-modifiable-text",
    value: "Reserved or sold items cannot be edited or deleted."
  },
  [ALERT_BANNER_CODE.STORE_ID_REQUIRED]: {
    translationKey: "store-id-required-text",
    value:
      "Select a store before creating or updating inventory for this company."
  },
  [ALERT_BANNER_CODE.PRODUCT_CATEGORY_REQUIRED]: {
    translationKey: "product-category-required-text",
    value:
      "Select a category for this product. Category path is set from the category."
  },

  [ALERT_BANNER_CODE.SKU_ALREADY_EXISTS]: {
    translationKey: "sku-already-exists-text",
    value: "This SKU is already in use. Please use a different SKU."
  },
  [ALERT_BANNER_CODE.INVALID_UNIT]: {
    translationKey: "invalid-unit-text",
    value:
      "Invalid unit for this product. Please check the selling mode and unit."
  },
  [ALERT_BANNER_CODE.INVALID_QUANTITY]: {
    translationKey: "invalid-quantity-text",
    value: "Invalid quantity. Please check the value and selling mode rules."
  },
  [ALERT_BANNER_CODE.INVALID_REQUEST]: {
    translationKey: "invalid-request-text",
    value: "Invalid request. Please check your input and try again."
  },
  [ALERT_BANNER_CODE.INSUFFICIENT_STOCK]: {
    translationKey: "insufficient-stock-text",
    value: "Insufficient stock for this operation."
  },
  [ALERT_BANNER_CODE.INVALID_TRANSITION]: {
    translationKey: "invalid-transition-text",
    value: "This state change is not allowed for this product item."
  },
  [ALERT_BANNER_CODE.SERVICE_UNAVAILABLE]: {
    translationKey: "service-unavailable-text",
    value: "Service is temporarily unavailable. Please try again later."
  },
  [ALERT_BANNER_CODE.PARSING_ERROR]: {
    translationKey: "parsing-error-text",
    value: "An error occurred processing the response. Please try again."
  },
  // Category + shared backend codes
  [ALERT_BANNER_CODE.VALIDATION_ERROR]: {
    translationKey: "validation-error-text",
    value: "Validation failed. Please check your input and try again."
  },
  [ALERT_BANNER_CODE.DUPLICATE_ERROR]: {
    translationKey: "duplicate-error-text",
    value:
      "This action conflicts with existing data (e.g. duplicate or concurrent change). Try again or refresh."
  },
  [ALERT_BANNER_CODE.PRODUCT_LOT_NUMBER_EXISTS]: {
    translationKey: "product-lot-number-exists-text",
    value:
      "This lot number is already in use. Please use a different lot number."
  },
  [ALERT_BANNER_CODE.CATEGORY_NAME_EXISTS]: {
    translationKey: "category-name-exists-text",
    value:
      "A category with this name already exists. Please use a different name."
  },
  [ALERT_BANNER_CODE.INVALID_STATUS]: {
    translationKey: "invalid-status-text",
    value: "Invalid status for this operation. Please refresh and try again."
  },
  [ALERT_BANNER_CODE.CATEGORY_NOT_FOUND]: {
    translationKey: "category-not-found-text",
    value: "Category not found. Please refresh and try again."
  },
  [ALERT_BANNER_CODE.CATEGORY_HAS_CHILDREN]: {
    translationKey: "category-has-children-text",
    value: "This category has subcategories. Remove or move them first."
  },
  [ALERT_BANNER_CODE.CATEGORY_HAS_PRODUCTS]: {
    translationKey: "category-has-products-text",
    value:
      "This category has products. Move or remove them before deleting the category."
  },
  [ALERT_BANNER_CODE.PARENT_CATEGORY_NOT_FOUND]: {
    translationKey: "parent-category-not-found-text",
    value: "Parent category not found. Please check and try again."
  },
  [ALERT_BANNER_CODE.ALREADY_RESERVED]: {
    translationKey: "already-reserved-text",
    value:
      "This order is not in draft, so you cannot add or change lines. Open a draft order or use the appropriate workflow for this status."
  },
  [ALERT_BANNER_CODE.NOT_RESERVED]: {
    translationKey: "not-reserved-text",
    value: "This item is not reserved. Please check and try again."
  },
  [ALERT_BANNER_CODE.INVALID_SELLING_MODE]: {
    translationKey: "invalid-selling-mode-text",
    value:
      "Invalid selling mode for this operation. Please check the product settings."
  },
  [ALERT_BANNER_CODE.DATABASE_ERROR]: {
    translationKey: "database-error-text",
    value: "A database error occurred. Please try again later."
  },
  [ALERT_BANNER_CODE.CONCURRENCY_ERROR]: {
    translationKey: "concurrency-error-text",
    value:
      "This record was updated by someone else. Please refresh and try again."
  }
};
