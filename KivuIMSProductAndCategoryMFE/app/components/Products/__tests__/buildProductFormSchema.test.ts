import { buildProductFormSchema } from "../utils/buildProductFormSchema";
import { SellingMode } from "../enums/sellingMode";
import { Unit } from "../enums/unit";

const t = (_key: string, fallback: string) => fallback;

const validate = async (
  schema: ReturnType<typeof buildProductFormSchema>,
  data: object
) => schema.validate(data, { abortEarly: true });

const validCreate = {
  name: "BoomHigh Speaker",
  brandName: "KivuNova",
  description: "A great product",
  sellingMode: SellingMode.UNIT_BASED,
  baseUnit: undefined,
  isPartialSellingAllowed: false,
  categoryId: "cat-1",
  supplierId: "",
  storeId: ""
};

describe("buildProductFormSchema — create variant (default)", () => {
  const schema = buildProductFormSchema(t);

  describe("name", () => {
    it("accepts a valid product name", async () => {
      await expect(validate(schema, validCreate)).resolves.toBeTruthy();
    });

    it("rejects empty name", async () => {
      await expect(
        validate(schema, { ...validCreate, name: "" })
      ).rejects.toThrow("Product name is required");
    });

    it("rejects name shorter than 2 characters", async () => {
      await expect(
        validate(schema, { ...validCreate, name: "A" })
      ).rejects.toThrow("Product name must be at least 2 characters");
    });

    it("rejects name longer than 200 characters", async () => {
      await expect(
        validate(schema, { ...validCreate, name: "A".repeat(201) })
      ).rejects.toThrow("Product name must be 200 characters or fewer");
    });

    it("rejects name with forbidden characters", async () => {
      await expect(
        validate(schema, { ...validCreate, name: "Bad<Name>" })
      ).rejects.toThrow(/invalid character/);
    });

    it("rejects name with suspicious sequences", async () => {
      await expect(
        validate(schema, { ...validCreate, name: "Name&&Bad" })
      ).rejects.toThrow(/unusual character sequences/);
    });

    it("trims whitespace before validating", async () => {
      await expect(
        validate(schema, { ...validCreate, name: "  BoomHigh  " })
      ).resolves.toBeTruthy();
    });
  });

  describe("brandName (create — required)", () => {
    it("accepts a valid brand name", async () => {
      await expect(validate(schema, validCreate)).resolves.toBeTruthy();
    });

    it("rejects empty brand name", async () => {
      await expect(
        validate(schema, { ...validCreate, brandName: "" })
      ).rejects.toThrow("Brand name is required");
    });

    it("rejects brand name longer than 100 characters", async () => {
      await expect(
        validate(schema, { ...validCreate, brandName: "B".repeat(101) })
      ).rejects.toThrow("Brand name must be 100 characters or fewer");
    });

    it("rejects brand name with forbidden characters", async () => {
      await expect(
        validate(schema, { ...validCreate, brandName: "Bad{Brand}" })
      ).rejects.toThrow(/invalid character/);
    });
  });

  describe("description", () => {
    it("accepts a valid description", async () => {
      await expect(validate(schema, validCreate)).resolves.toBeTruthy();
    });

    it("rejects empty description", async () => {
      await expect(
        validate(schema, { ...validCreate, description: "" })
      ).rejects.toThrow("Description is required");
    });

    it("rejects description longer than 2000 characters", async () => {
      await expect(
        validate(schema, { ...validCreate, description: "A".repeat(2001) })
      ).rejects.toThrow("Description must be 2000 characters or fewer");
    });

    it("rejects description with forbidden markup characters", async () => {
      await expect(
        validate(schema, { ...validCreate, description: "Has <script> tag" })
      ).rejects.toThrow(/invalid characters/);
    });

    it("accepts description with newlines and tabs", async () => {
      await expect(
        validate(schema, {
          ...validCreate,
          description: "Line one\nLine two\tTabbed"
        })
      ).resolves.toBeTruthy();
    });
  });

  describe("sellingMode", () => {
    it("accepts all valid selling modes", async () => {
      for (const mode of Object.values(SellingMode)) {
        const baseUnit = mode === SellingMode.MEASURED ? Unit.KG : undefined;
        await expect(
          validate(schema, { ...validCreate, sellingMode: mode, baseUnit })
        ).resolves.toBeTruthy();
      }
    });

    it("rejects an invalid selling mode", async () => {
      await expect(
        validate(schema, { ...validCreate, sellingMode: "INVALID_MODE" })
      ).rejects.toThrow("Please select a valid selling mode");
    });

    it("rejects missing selling mode", async () => {
      await expect(
        validate(schema, { ...validCreate, sellingMode: undefined })
      ).rejects.toThrow("Selling mode is required");
    });
  });

  describe("baseUnit", () => {
    it("is optional for UNIT_BASED mode", async () => {
      await expect(
        validate(schema, {
          ...validCreate,
          sellingMode: SellingMode.UNIT_BASED,
          baseUnit: undefined
        })
      ).resolves.toBeTruthy();
    });

    it("is optional for SINGLE_ITEM mode", async () => {
      await expect(
        validate(schema, {
          ...validCreate,
          sellingMode: SellingMode.SINGLE_ITEM,
          baseUnit: undefined
        })
      ).resolves.toBeTruthy();
    });

    it("is required for MEASURED mode", async () => {
      await expect(
        validate(schema, {
          ...validCreate,
          sellingMode: SellingMode.MEASURED,
          baseUnit: undefined
        })
      ).rejects.toThrow("A unit is required for measured products");
    });

    it("rejects Unit.UNIT for MEASURED mode", async () => {
      await expect(
        validate(schema, {
          ...validCreate,
          sellingMode: SellingMode.MEASURED,
          baseUnit: Unit.UNIT
        })
      ).rejects.toThrow(
        "Measured products must use a weight, volume, or length unit — not Unit (piece)."
      );
    });

    it("accepts a measured unit (KG) for MEASURED mode", async () => {
      await expect(
        validate(schema, {
          ...validCreate,
          sellingMode: SellingMode.MEASURED,
          baseUnit: Unit.KG
        })
      ).resolves.toBeTruthy();
    });
  });

  describe("isPartialSellingAllowed", () => {
    it("accepts true", async () => {
      await expect(
        validate(schema, { ...validCreate, isPartialSellingAllowed: true })
      ).resolves.toBeTruthy();
    });

    it("accepts false", async () => {
      await expect(
        validate(schema, { ...validCreate, isPartialSellingAllowed: false })
      ).resolves.toBeTruthy();
    });

    it("rejects missing value", async () => {
      await expect(
        validate(schema, { ...validCreate, isPartialSellingAllowed: undefined })
      ).rejects.toThrow("Please specify whether partial selling is allowed");
    });
  });

  describe("categoryId (create — required)", () => {
    it("accepts a valid category ID", async () => {
      await expect(validate(schema, validCreate)).resolves.toBeTruthy();
    });

    it("rejects empty category ID", async () => {
      await expect(
        validate(schema, { ...validCreate, categoryId: "" })
      ).rejects.toThrow("Category is required");
    });

    it("rejects missing category ID", async () => {
      await expect(
        validate(schema, { ...validCreate, categoryId: undefined })
      ).rejects.toThrow("Category is required");
    });
  });

  describe("supplierId", () => {
    it("is optional", async () => {
      await expect(
        validate(schema, { ...validCreate, supplierId: undefined })
      ).resolves.toBeTruthy();
    });
  });

  describe("storeId (store manager — not required)", () => {
    it("is optional when requireStoreForCompanyAdmin is false", async () => {
      await expect(
        validate(schema, { ...validCreate, storeId: undefined })
      ).resolves.toBeTruthy();
    });
  });
});

describe("buildProductFormSchema — edit variant", () => {
  const schema = buildProductFormSchema(t, { variant: "edit" });

  const validEdit = {
    name: "BoomHigh Speaker",
    brandName: "",
    description: "A great product",
    sellingMode: SellingMode.UNIT_BASED,
    baseUnit: undefined,
    isPartialSellingAllowed: false,
    categoryId: undefined,
    supplierId: undefined,
    storeId: undefined
  };

  it("allows empty brandName in edit mode", async () => {
    await expect(
      validate(schema, { ...validEdit, brandName: "" })
    ).resolves.toBeTruthy();
  });

  it("allows undefined brandName in edit mode", async () => {
    await expect(
      validate(schema, { ...validEdit, brandName: undefined })
    ).resolves.toBeTruthy();
  });

  it("still enforces brandName max length in edit mode", async () => {
    await expect(
      validate(schema, { ...validEdit, brandName: "B".repeat(101) })
    ).rejects.toThrow("Brand name must be 100 characters or fewer");
  });

  it("allows undefined categoryId in edit mode", async () => {
    await expect(
      validate(schema, { ...validEdit, categoryId: undefined })
    ).resolves.toBeTruthy();
  });
});

describe("buildProductFormSchema — company admin store requirement", () => {
  const schema = buildProductFormSchema(t, {
    requireStoreForCompanyAdmin: true
  });

  it("rejects missing storeId when required", async () => {
    await expect(
      validate(schema, { ...validCreate, storeId: "" })
    ).rejects.toThrow("Store is required");
  });

  it("accepts a valid storeId when required", async () => {
    await expect(
      validate(schema, { ...validCreate, storeId: "ST-1" })
    ).resolves.toBeTruthy();
  });
});
