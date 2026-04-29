import { ProductItem } from "../types/products";
import { Unit } from "../enums/unit";
import { toGraphQLBaseUnit } from "../../../utils/toGraphQLBaseUnit";

/**
 * Resolves a typed Unit enum value from a raw unit/baseUnit string stored on
 * the product item (propagated from the parent product at create time).
 */
export function unitFromItemBase(item: ProductItem): Unit | undefined {
  const raw = (item as unknown as Record<string, unknown>).unit as
    | string
    | undefined;
  const wire = toGraphQLBaseUnit(raw);
  if (!wire) return undefined;
  return (Object.values(Unit) as string[]).includes(wire)
    ? (wire as Unit)
    : undefined;
}
