import { API_RESPONSE_CODE } from "../enums/api";

const SUCCESS_CODES = new Set<string>([
  API_RESPONSE_CODE.OK, // "OK"
  API_RESPONSE_CODE.LOGIN_SUCCESS, // "OK" - same value, explicit for clarity
  API_RESPONSE_CODE.UPDATED, // "UPDATED"
  API_RESPONSE_CODE.LOGOUT_SUCCESS // "LOGOUT_SUCCESS"
]);

/**
 * All API_RESPONSE_CODE values that represent known, expected business errors.
 * Use this to distinguish between expected API failures (show alert, log warning)
 * and unexpected runtime/network failures (capture Sentry exception).
 *
 * @example
 * const isKnownApiCode = KNOWN_API_ERROR_CODES.has(error.message);
 */
export const KNOWN_API_ERROR_CODES = new Set<string>(
  Object.values(API_RESPONSE_CODE).filter((code) => !SUCCESS_CODES.has(code))
);
