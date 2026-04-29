// Mock @kivunova/kivufrontendcommon before importing registrationUtils
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BusinessType: {
    RETAIL: "RETAIL"
  },
  COUNTRY_CODE: {
    RWANDA: "RW"
  },
  isValidPhoneNumberForCountry: jest.fn(() => true),
  PhoneCountryCodeMap: {
    "+250": { code: "+250", flag: "🇷🇼", country: "Rwanda" },
    "+1": { code: "+1", flag: "🇺🇸", country: "United States" }
  },
  combinePhoneNumber: (code: string, number: string) => {
    if (!number) return "";
    return `${code}${number}`;
  }
}));

import {
  getRegistrationCompanySchema,
  transformRegistrationToRequest
} from "../registrationUtils";
import { RegistrationData } from "../../types/registrationTypes";
import { RegisterRequest } from "../../../../Graphql/types/register";

describe("registrationUtils", () => {
  describe("transformRegistrationToRequest", () => {
    const mockData: RegistrationData = {
      admin: {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        phone: "789123456",
        phoneCountryCode: "+250",
        password: "password123",
        profileImage: "https://example.com/photo.jpg"
      },
      company: {
        name: "Kivunova Ltd",
        businessType: "RETAIL",
        currencyCode: "RWF",
        registrationNumber: "REG123456",
        description: "Software company",
        address: {
          province: "Kigali City",
          district: "Gasabo",
          sector: "Remera",
          cell: "Kisimenti",
          village: "Nyarutarama",
          streetAddress: "KG 123 St",
          country: "Rwanda"
        }
      }
    };

    it("should correctly map RegistrationData to RegisterRequest", () => {
      const result = transformRegistrationToRequest(mockData);

      const expected: RegisterRequest = {
        admin: {
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          phone: "+250789123456",
          password: "password123",
          profileImage: "https://example.com/photo.jpg"
        },
        company: {
          name: "Kivunova Ltd",
          businessType: "RETAIL",
          currencyCode: "RWF",
          registrationNumber: "REG123456",
          description: "Software company",
          address: {
            province: "Kigali City",
            district: "Gasabo",
            sector: "Remera",
            cell: "Kisimenti",
            village: "Nyarutarama",
            streetAddress: "KG 123 St",
            country: "Rwanda"
          }
        }
      };

      expect(result).toEqual(expected);
    });

    it("should omit phoneCountryCode from admin payload", () => {
      const result = transformRegistrationToRequest(mockData);

      expect(result.admin).not.toHaveProperty("phoneCountryCode");
    });

    it("should handle empty strings without crashing", () => {
      const minimalData: RegistrationData = {
        admin: {
          firstName: "A",
          lastName: "B",
          email: "a@b.com",
          phone: "788888888",
          phoneCountryCode: "+250",
          password: "pw",
          profileImage: ""
        },
        company: {
          name: "Test",
          businessType: "",
          currencyCode: "",
          registrationNumber: "",
          description: "",
          address: {
            province: "",
            district: "",
            sector: "",
            cell: "",
            village: "",
            streetAddress: "",
            country: ""
          }
        }
      };

      const result = transformRegistrationToRequest(minimalData);

      expect(result.admin.phone).toBe("+250788888888");
      expect(result.company.address.streetAddress).toBe("");
    });
  });

  describe("getRegistrationCompanySchema", () => {
    const t = (_k: string, fallback: string) => fallback;

    const baseCompany = {
      name: "Acme",
      businessType: "RETAIL",
      currencyCode: "RWF",
      registrationNumber: "RN123",
      description: "",
      address: {
        country: "Rwanda",
        province: "Kigali City",
        district: "Gasabo",
        sector: "Remera",
        cell: "Kisimenti",
        village: "Nyarutarama",
        streetAddress: "KG 1"
      }
    };

    it("accepts alphanumeric registration number", async () => {
      const schema = getRegistrationCompanySchema(t);
      await expect(
        schema.validate({ company: baseCompany })
      ).resolves.toBeDefined();
    });

    it("rejects registration number with symbols or spaces", async () => {
      const schema = getRegistrationCompanySchema(t);
      await expect(
        schema.validate({
          company: { ...baseCompany, registrationNumber: "RN-123" }
        })
      ).rejects.toBeDefined();
    });

    it("rejects business type not in registration allow-list", async () => {
      const schema = getRegistrationCompanySchema(t);
      await expect(
        schema.validate({
          company: { ...baseCompany, businessType: "MANUFACTURING" }
        })
      ).rejects.toBeDefined();
    });
  });
});
