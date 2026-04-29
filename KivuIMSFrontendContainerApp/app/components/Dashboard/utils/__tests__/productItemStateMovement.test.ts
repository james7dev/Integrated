import { buildProductItemStateMovement } from "../productItemStateMovement";
import { PRODUCT_ITEM_STATE_KEYS } from "../../constants/productItemStates";

describe("buildProductItemStateMovement", () => {
  it("returns one row per backend state with zeros when API sends nothing", () => {
    const rows = buildProductItemStateMovement(undefined);
    expect(rows).toHaveLength(PRODUCT_ITEM_STATE_KEYS.length);
    expect(rows.every((r) => r.value === 0)).toBe(true);
  });

  it("merges API keys into fixed order", () => {
    const rows = buildProductItemStateMovement([
      { key: "SOLD", value: 8 },
      { key: "IN_STOCK", value: 199 },
      { key: "RESERVED", value: 1 }
    ]);
    expect(rows.find((r) => r.label === "Sold")?.value).toBe(8);
    expect(rows.find((r) => r.label === "In Stock")?.value).toBe(199);
    expect(rows.find((r) => r.label === "Reserved")?.value).toBe(1);
    expect(rows.find((r) => r.label === "Damaged")?.value).toBe(0);
  });
});
