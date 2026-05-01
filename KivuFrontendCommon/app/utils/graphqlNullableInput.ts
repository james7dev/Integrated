import type { Address } from "../types/address";

/** Trim; return `null` when empty so GraphQL variables use null instead of `""`. */
export function toGraphQLNullableString(
  value: string | null | undefined
): string | null {
  const t = (value ?? "").trim();
  return t.length > 0 ? t : null;
}

const ADDRESS_KEYS: (keyof Address)[] = [
  "country",
  "province",
  "district",
  "sector",
  "cell",
  "village",
  "streetAddress"
];

export type CustomerAddressGraphQLInput = Partial<
  Record<keyof Address, string | null>
>;

/**
 * Maps each address field to null when falsy (after trim).
 * Returns `undefined` to omit the whole `address` key when no field is set.
 */
export function buildCustomerAddressGraphQLInput(
  addr: Partial<Address> | null | undefined
): CustomerAddressGraphQLInput | undefined {
  if (!addr) return undefined;
  const out: CustomerAddressGraphQLInput = {};
  let anyNonNull = false;
  for (const key of ADDRESS_KEYS) {
    const v = toGraphQLNullableString(addr[key]);
    out[key] = v;
    if (v !== null) anyNonNull = true;
  }
  return anyNonNull ? out : undefined;
}
