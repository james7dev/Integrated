import {
  buildCustomerAddressGraphQLInput,
  toGraphQLNullableString
} from "../graphqlNullableInput";

describe("toGraphQLNullableString", () => {
  it("returns null for undefined, null, empty, and whitespace", () => {
    expect(toGraphQLNullableString(undefined)).toBeNull();
    expect(toGraphQLNullableString(null)).toBeNull();
    expect(toGraphQLNullableString("")).toBeNull();
    expect(toGraphQLNullableString("   ")).toBeNull();
  });

  it("returns trimmed non-empty string", () => {
    expect(toGraphQLNullableString("  a@b.com  ")).toBe("a@b.com");
  });
});

describe("buildCustomerAddressGraphQLInput", () => {
  it("returns undefined when input is missing", () => {
    expect(buildCustomerAddressGraphQLInput(undefined)).toBeUndefined();
    expect(buildCustomerAddressGraphQLInput(null)).toBeUndefined();
  });

  it("returns undefined when every field is empty", () => {
    expect(
      buildCustomerAddressGraphQLInput({
        country: "",
        province: "",
        district: "",
        sector: "",
        cell: "",
        village: "",
        streetAddress: ""
      })
    ).toBeUndefined();
  });

  it("maps falsy fields to null and keeps non-empty values", () => {
    expect(
      buildCustomerAddressGraphQLInput({
        country: "Rwanda",
        province: "",
        district: "  ",
        sector: "",
        cell: "",
        village: "",
        streetAddress: ""
      })
    ).toEqual({
      country: "Rwanda",
      province: null,
      district: null,
      sector: null,
      cell: null,
      village: null,
      streetAddress: null
    });
  });
});
