import {
  validateProductName,
  validateDescription,
  validateShortLabel,
  productNameYupTest,
  descriptionYupTest,
  shortLabelYupTest,
  getUnitLabel,
  getPurchasePricePlaceholder,
  getSalesPricePlaceholder,
  getMinSalesPricePlaceholder,
  getTotalQuantityPlaceholder
} from "../productValidation";
import * as Yup from "yup";

const t = (_key: string, fallback: string) => fallback;

// ---------------------------------------------------------------------------
// validateProductName
// ---------------------------------------------------------------------------

describe("validateProductName", () => {
  it("accepts a valid product name", () => {
    expect(validateProductName("BoomHigh Speaker")).toEqual({ valid: true });
  });

  it("rejects empty string", () => {
    expect(validateProductName("")).toMatchObject({
      valid: false,
      message: "Product name is required."
    });
  });

  it("rejects whitespace-only string", () => {
    expect(validateProductName("   ")).toMatchObject({
      valid: false,
      message: "Product name is required."
    });
  });

  it("rejects name exceeding maxLength", () => {
    expect(validateProductName("A".repeat(201))).toMatchObject({
      valid: false,
      message: expect.stringContaining("200 characters or fewer")
    });
  });

  it("accepts name exactly at maxLength", () => {
    expect(validateProductName("A".repeat(200))).toEqual({ valid: true });
  });

  it("rejects name with forbidden char <", () => {
    expect(validateProductName("Bad<Name")).toMatchObject({
      valid: false,
      message: expect.stringContaining('("<")')
    });
  });

  it("rejects name with forbidden char {", () => {
    expect(validateProductName("Bad{Name}")).toMatchObject({
      valid: false,
      message: expect.stringContaining("invalid character")
    });
  });

  it("rejects name with forbidden char |", () => {
    expect(validateProductName("Bad|Name")).toMatchObject({
      valid: false,
      message: expect.stringContaining("invalid character")
    });
  });

  it("rejects name with disallowed character (emoji)", () => {
    expect(validateProductName("Name 🚀")).toMatchObject({
      valid: false,
      message: expect.stringContaining("unexpected character")
    });
  });

  it("rejects name with suspicious sequence &&", () => {
    expect(validateProductName("Name&&Bad")).toMatchObject({
      valid: false,
      message: expect.stringContaining("unusual character sequences")
    });
  });

  it("rejects name with suspicious sequence ???", () => {
    expect(validateProductName("What???")).toMatchObject({
      valid: false,
      message: expect.stringContaining("unusual character sequences")
    });
  });

  it("rejects name with no letters or digits", () => {
    expect(validateProductName("---")).toMatchObject({
      valid: false,
      message: expect.stringContaining("at least one letter or number")
    });
  });

  it("accepts name with unicode letters", () => {
    expect(validateProductName("Café Crème")).toEqual({ valid: true });
  });

  it("accepts name with common punctuation", () => {
    expect(validateProductName("Item #1 (50%)")).toEqual({ valid: true });
  });

  it("uses custom fieldLabel in messages", () => {
    expect(validateProductName("", "Brand name")).toMatchObject({
      message: "Brand name is required."
    });
  });

  it("respects custom maxLength", () => {
    expect(validateProductName("AB", "Field", 1)).toMatchObject({
      valid: false,
      message: expect.stringContaining("1 characters or fewer")
    });
  });
});

// ---------------------------------------------------------------------------
// validateDescription
// ---------------------------------------------------------------------------

describe("validateDescription", () => {
  it("accepts a valid description", () => {
    expect(validateDescription("A good product description")).toEqual({
      valid: true
    });
  });

  it("rejects empty description", () => {
    expect(validateDescription("")).toMatchObject({
      valid: false,
      message: "Description is required."
    });
  });

  it("rejects description over 2000 characters", () => {
    expect(validateDescription("A".repeat(2001))).toMatchObject({
      valid: false,
      message: expect.stringContaining("2000 characters or fewer")
    });
  });

  it("accepts description exactly at 2000 characters", () => {
    expect(validateDescription("A".repeat(2000))).toEqual({ valid: true });
  });

  it("rejects description with forbidden char <", () => {
    expect(validateDescription("Has <script>")).toMatchObject({
      valid: false,
      message: expect.stringContaining("invalid characters")
    });
  });

  it("accepts description with newlines", () => {
    expect(validateDescription("Line one\nLine two")).toEqual({ valid: true });
  });

  it("accepts description with tabs", () => {
    expect(validateDescription("Col1\tCol2")).toEqual({ valid: true });
  });

  it("uses custom fieldLabel", () => {
    expect(validateDescription("", "Notes")).toMatchObject({
      message: "Notes is required."
    });
  });

  it("respects custom maxLength", () => {
    expect(validateDescription("AB", "Field", 1)).toMatchObject({
      valid: false,
      message: expect.stringContaining("1 characters or fewer")
    });
  });
});

// ---------------------------------------------------------------------------
// validateShortLabel
// ---------------------------------------------------------------------------

describe("validateShortLabel", () => {
  it("accepts a valid short label", () => {
    expect(validateShortLabel("Variation A")).toEqual({ valid: true });
  });

  it("rejects empty string", () => {
    expect(validateShortLabel("")).toMatchObject({
      valid: false,
      message: "Field is required."
    });
  });

  it("rejects non-string input gracefully", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(validateShortLabel(null as any)).toMatchObject({
      valid: false,
      message: "Field is required."
    });
  });

  it("rejects value over 150 characters", () => {
    expect(validateShortLabel("A".repeat(151))).toMatchObject({
      valid: false,
      message: expect.stringContaining("150 characters or fewer")
    });
  });

  it("rejects value with forbidden characters", () => {
    expect(validateShortLabel("Label<Bad>")).toMatchObject({
      valid: false,
      message: expect.stringContaining("invalid characters")
    });
  });

  it("rejects value with no letters or digits", () => {
    expect(validateShortLabel("---")).toMatchObject({
      valid: false,
      message: expect.stringContaining("at least one letter or number")
    });
  });

  it("respects custom maxLength", () => {
    expect(validateShortLabel("AB", "Size", 1)).toMatchObject({
      valid: false,
      message: expect.stringContaining("1 characters or fewer")
    });
  });
});

// ---------------------------------------------------------------------------
// Yup test helpers
// ---------------------------------------------------------------------------

describe("productNameYupTest", () => {
  const schema = Yup.object({ name: Yup.string().test(productNameYupTest()) });

  it("passes for valid name", async () => {
    await expect(schema.validate({ name: "ValidName" })).resolves.toBeTruthy();
  });

  it("passes for undefined (presence handled by .required())", async () => {
    await expect(schema.validate({ name: undefined })).resolves.toBeTruthy();
  });

  it("fails for name with forbidden character", async () => {
    await expect(schema.validate({ name: "Bad<Name" })).rejects.toThrow(
      /invalid character/
    );
  });

  it("uses custom fieldLabel in error message", async () => {
    const s = Yup.object({
      name: Yup.string().test(productNameYupTest("Brand name"))
    });
    await expect(s.validate({ name: "Bad<Name" })).rejects.toThrow(
      /Brand name/
    );
  });
});

describe("descriptionYupTest", () => {
  const schema = Yup.object({
    desc: Yup.string().test(descriptionYupTest())
  });

  it("passes for valid description", async () => {
    await expect(
      schema.validate({ desc: "Good description" })
    ).resolves.toBeTruthy();
  });

  it("passes for undefined", async () => {
    await expect(schema.validate({ desc: undefined })).resolves.toBeTruthy();
  });

  it("fails for description with markup characters", async () => {
    await expect(schema.validate({ desc: "Bad <script> tag" })).rejects.toThrow(
      /invalid characters/
    );
  });
});

describe("shortLabelYupTest", () => {
  const schema = Yup.object({
    label: Yup.string().test(shortLabelYupTest("Variation name", 150))
  });

  it("passes for valid label", async () => {
    await expect(
      schema.validate({ label: "500ml bottle" })
    ).resolves.toBeTruthy();
  });

  it("passes for undefined", async () => {
    await expect(schema.validate({ label: undefined })).resolves.toBeTruthy();
  });

  it("fails for label with forbidden characters", async () => {
    await expect(schema.validate({ label: "Bad|Label" })).rejects.toThrow(
      /invalid characters/
    );
  });

  it("fails for label over maxLength", async () => {
    await expect(schema.validate({ label: "A".repeat(151) })).rejects.toThrow(
      /150 characters or fewer/
    );
  });
});

// ---------------------------------------------------------------------------
// getUnitLabel
// ---------------------------------------------------------------------------

describe("getUnitLabel", () => {
  it("returns translated fallback for null", () => {
    expect(getUnitLabel(null, t)).toBe("Unit");
  });

  it("returns translated fallback for undefined", () => {
    expect(getUnitLabel(undefined, t)).toBe("Unit");
  });

  it("returns translated label for KG", () => {
    expect(getUnitLabel("KG", t)).toBe("kg");
  });

  it("is case-insensitive for known units", () => {
    expect(getUnitLabel("kg", t)).toBe("kg");
  });

  it("returns translated label for BOTTLE", () => {
    expect(getUnitLabel("BOTTLE", t)).toBe("bottle");
  });

  it("returns lowercased raw value for SQCM when t returns fallback", () => {
    // t() returns fallback = unit.toLowerCase() = "sqcm" since "cm²" is not
    // the fallback — the fallback passed to t() in getUnitLabel is unit.toLowerCase()
    expect(getUnitLabel("SQCM", t)).toBe("sqcm");
  });

  it("returns translated label for SQCM when t resolves the key", () => {
    // Use a t that actually resolves the translation key
    const tWithTranslations = (key: string, fallback: string) => {
      const translations: Record<string, string> = { "units.sqcm": "cm²" };
      return translations[key] ?? fallback;
    };
    expect(getUnitLabel("SQCM", tWithTranslations)).toBe("cm²");
  });

  it("falls back to lowercased raw value for unknown unit", () => {
    expect(getUnitLabel("PACK", t)).toBe("pack");
  });

  it("uses the provided t function for translation", () => {
    const customT = (key: string, fallback: string) =>
      key === "units.kg" ? "kilogramme" : fallback;
    expect(getUnitLabel("KG", customT)).toBe("kilogramme");
  });
});

// ---------------------------------------------------------------------------
// Placeholder helpers
// ---------------------------------------------------------------------------

describe("getPurchasePricePlaceholder", () => {
  it("returns correct placeholder for UNIT", () => {
    expect(getPurchasePricePlaceholder("UNIT", t)).toBe("e.g. 1500 per unit");
  });

  it("returns correct placeholder for KG", () => {
    expect(getPurchasePricePlaceholder("KG", t)).toBe("e.g. 800 per kg");
  });

  it("returns correct placeholder for BOTTLE", () => {
    expect(getPurchasePricePlaceholder("BOTTLE", t)).toBe(
      "e.g. 2500 per bottle"
    );
  });

  it("returns default price for unknown unit", () => {
    expect(getPurchasePricePlaceholder("PACK", t)).toBe("e.g. 1000 per pack");
  });

  it("returns default price for null unit", () => {
    expect(getPurchasePricePlaceholder(null, t)).toBe("e.g. 1000 per Unit");
  });
});

describe("getSalesPricePlaceholder", () => {
  it("returns correct placeholder for UNIT", () => {
    expect(getSalesPricePlaceholder("UNIT", t)).toBe("e.g. 2000 per unit");
  });

  it("returns correct placeholder for KG", () => {
    expect(getSalesPricePlaceholder("KG", t)).toBe("e.g. 1200 per kg");
  });

  it("returns default price for unknown unit", () => {
    expect(getSalesPricePlaceholder("PACK", t)).toBe("e.g. 1500 per pack");
  });
});

describe("getMinSalesPricePlaceholder", () => {
  it("returns correct placeholder for UNIT", () => {
    expect(getMinSalesPricePlaceholder("UNIT", t)).toBe("e.g. 1700 per unit");
  });

  it("returns correct placeholder for ML", () => {
    expect(getMinSalesPricePlaceholder("ML", t)).toBe("e.g. 4 per ml");
  });

  it("returns default price for unknown unit", () => {
    expect(getMinSalesPricePlaceholder("PACK", t)).toBe("e.g. 1200 per pack");
  });
});

describe("getTotalQuantityPlaceholder", () => {
  it("returns correct placeholder for UNIT", () => {
    expect(getTotalQuantityPlaceholder("UNIT", t)).toBe("e.g. 50");
  });

  it("returns correct placeholder for KG", () => {
    expect(getTotalQuantityPlaceholder("KG", t)).toBe("e.g. 25.5");
  });

  it("returns correct placeholder for BOTTLE", () => {
    expect(getTotalQuantityPlaceholder("BOTTLE", t)).toBe("e.g. 24");
  });

  it("returns fallback with unit label for unknown unit", () => {
    expect(getTotalQuantityPlaceholder("PACK", t)).toBe("e.g. 10 pack");
  });

  it("returns fallback with translated label for null unit", () => {
    expect(getTotalQuantityPlaceholder(null, t)).toBe("e.g. 10 Unit");
  });
});
