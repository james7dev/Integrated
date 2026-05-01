import { ALERT_BANNER_CODE } from "../../enums/alertCode";
import { getAlertErrorCode } from "../errorUtils";

describe("errorUtils", () => {
  describe("getAlertErrorCode", () => {
    it("should return INTERNAL_SERVER_ERROR for null/undefined", () => {
      expect(getAlertErrorCode(null)).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
      expect(getAlertErrorCode(undefined)).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
    });

    it("should extract errorCode from object", () => {
      const error = { errorCode: "USER_NOT_FOUND" };
      expect(getAlertErrorCode(error)).toBe(ALERT_BANNER_CODE.USER_NOT_FOUND);
    });

    it("should extract code from object when errorCode is not present", () => {
      const error = { code: "UNAUTHORIZED" };
      expect(getAlertErrorCode(error)).toBe(ALERT_BANNER_CODE.UNAUTHORIZED);
    });

    it("should extract message from object when errorCode and code are not present", () => {
      const error = { message: "INVALID_CREDENTIALS" };
      expect(getAlertErrorCode(error)).toBe(
        ALERT_BANNER_CODE.INVALID_CREDENTIALS
      );
    });

    it("should fall back to INTERNAL_SERVER_ERROR when no known code found", () => {
      const error = { errorCode: "UNKNOWN_CODE" };
      expect(getAlertErrorCode(error)).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
    });

    it("should handle string error directly", () => {
      expect(getAlertErrorCode("NOT_FOUND")).toBe(ALERT_BANNER_CODE.NOT_FOUND);
    });

    it("should fall back to INTERNAL_SERVER_ERROR for unknown string", () => {
      expect(getAlertErrorCode("SOME_UNKNOWN_STRING")).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
    });

    it("should handle Error object", () => {
      const error = new Error("SOME_ERROR_MESSAGE");
      expect(getAlertErrorCode(error)).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
    });

    it("should handle number", () => {
      expect(getAlertErrorCode(404)).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
    });

    it("should prioritize errorCode over code over message", () => {
      const error = {
        errorCode: "FAIL_TO_SEND_EMAIL",
        code: "USER_NOT_FOUND",
        message: "INVALID_CREDENTIALS"
      };
      expect(getAlertErrorCode(error)).toBe(
        ALERT_BANNER_CODE.FAIL_TO_SEND_EMAIL
      );
    });

    it("should handle empty object", () => {
      expect(getAlertErrorCode({})).toBe(
        ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      );
    });
  });
});
