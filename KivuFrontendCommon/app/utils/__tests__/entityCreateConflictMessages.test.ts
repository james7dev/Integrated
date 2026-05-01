import { API_RESPONSE_CODE } from "../../enums/api";
import {
  CUSTOMER_CREATE_MODAL_CONFLICT_CODES,
  SUPPLIER_CREATE_MODAL_CONFLICT_CODES,
  translateCustomerCreateConflict,
  translateSupplierCreateConflict
} from "../entityCreateConflictMessages";

describe("entityCreateConflictMessages", () => {
  let mockT: jest.Mock;

  beforeEach(() => {
    mockT = jest
      .fn()
      .mockImplementation((key: string, fallback: string) => fallback);
  });

  describe("CUSTOMER_CREATE_MODAL_CONFLICT_CODES", () => {
    it("should contain the correct conflict codes", () => {
      expect(
        CUSTOMER_CREATE_MODAL_CONFLICT_CODES.has(API_RESPONSE_CODE.CONFLICT)
      ).toBe(true);
      expect(
        CUSTOMER_CREATE_MODAL_CONFLICT_CODES.has(
          API_RESPONSE_CODE.CUSTOMER_PHONE_EXISTS
        )
      ).toBe(true);
      expect(
        CUSTOMER_CREATE_MODAL_CONFLICT_CODES.has(
          API_RESPONSE_CODE.CUSTOMER_EMAIL_EXISTS
        )
      ).toBe(true);
      expect(
        CUSTOMER_CREATE_MODAL_CONFLICT_CODES.has(
          API_RESPONSE_CODE.CUSTOMER_TIN_EXISTS
        )
      ).toBe(true);
    });
  });

  describe("SUPPLIER_CREATE_MODAL_CONFLICT_CODES", () => {
    it("should contain the correct conflict codes", () => {
      expect(
        SUPPLIER_CREATE_MODAL_CONFLICT_CODES.has(API_RESPONSE_CODE.CONFLICT)
      ).toBe(true);
      expect(
        SUPPLIER_CREATE_MODAL_CONFLICT_CODES.has(
          API_RESPONSE_CODE.SUPPLIER_PHONE_EXISTS
        )
      ).toBe(true);
      expect(
        SUPPLIER_CREATE_MODAL_CONFLICT_CODES.has(
          API_RESPONSE_CODE.SUPPLIER_EMAIL_EXISTS
        )
      ).toBe(true);
    });
  });

  describe("translateCustomerCreateConflict", () => {
    it("should translate CONFLICT code", () => {
      const result = translateCustomerCreateConflict(
        mockT,
        API_RESPONSE_CODE.CONFLICT
      );
      expect(mockT).toHaveBeenCalledWith(
        "customer-create-conflict-generic",
        expect.any(String)
      );
      expect(result).toBe(
        "A customer with these details may already exist. Try a different phone number or email."
      );
    });

    it("should translate CUSTOMER_PHONE_EXISTS code", () => {
      const result = translateCustomerCreateConflict(
        mockT,
        API_RESPONSE_CODE.CUSTOMER_PHONE_EXISTS
      );
      expect(mockT).toHaveBeenCalledWith(
        "customer-phone-exists",
        expect.any(String)
      );
      expect(result).toBe("A customer with this phone number already exists.");
    });

    it("should translate CUSTOMER_EMAIL_EXISTS code", () => {
      const result = translateCustomerCreateConflict(
        mockT,
        API_RESPONSE_CODE.CUSTOMER_EMAIL_EXISTS
      );
      expect(mockT).toHaveBeenCalledWith(
        "customer-email-exists",
        expect.any(String)
      );
      expect(result).toBe("A customer with this email address already exists.");
    });

    it("should translate CUSTOMER_TIN_EXISTS code", () => {
      const result = translateCustomerCreateConflict(
        mockT,
        API_RESPONSE_CODE.CUSTOMER_TIN_EXISTS
      );
      expect(mockT).toHaveBeenCalledWith(
        "customer-tin-exists",
        expect.any(String)
      );
      expect(result).toBe("A customer with this TIN already exists.");
    });

    it("should provide default translation for unknown codes", () => {
      const result = translateCustomerCreateConflict(mockT, "UNKNOWN_CODE");
      expect(mockT).toHaveBeenCalledWith(
        "create-customer-failed",
        expect.any(String)
      );
      expect(result).toBe("Could not create customer. Please try again.");
    });
  });

  describe("translateSupplierCreateConflict", () => {
    it("should translate CONFLICT code", () => {
      const result = translateSupplierCreateConflict(
        mockT,
        API_RESPONSE_CODE.CONFLICT
      );
      expect(mockT).toHaveBeenCalledWith(
        "supplier-create-conflict-generic",
        expect.any(String)
      );
      expect(result).toBe(
        "A supplier with these details may already exist. Try a different phone number or email."
      );
    });

    it("should translate SUPPLIER_PHONE_EXISTS code", () => {
      const result = translateSupplierCreateConflict(
        mockT,
        API_RESPONSE_CODE.SUPPLIER_PHONE_EXISTS
      );
      expect(mockT).toHaveBeenCalledWith(
        "supplier-phone-exists",
        expect.any(String)
      );
      expect(result).toBe("A supplier with this phone number already exists.");
    });

    it("should translate SUPPLIER_EMAIL_EXISTS code", () => {
      const result = translateSupplierCreateConflict(
        mockT,
        API_RESPONSE_CODE.SUPPLIER_EMAIL_EXISTS
      );
      expect(mockT).toHaveBeenCalledWith(
        "supplier-email-exists",
        expect.any(String)
      );
      expect(result).toBe("A supplier with this email address already exists.");
    });

    it("should provide default translation for unknown codes", () => {
      const result = translateSupplierCreateConflict(mockT, "UNKNOWN_CODE");
      expect(mockT).toHaveBeenCalledWith(
        "create-supplier-failed",
        expect.any(String)
      );
      expect(result).toBe("Could not create supplier. Please try again.");
    });
  });
});
