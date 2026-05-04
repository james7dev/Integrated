export function formatEnumLabel(value?: string | null): string {
  if (!value) return "";
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function copyrightText(brand: string, foundingYear?: number): string {
  const current = getCurrentYear();
  const yearPart =
    foundingYear && foundingYear < current
      ? `${foundingYear}–${current}`
      : String(current);
  return `© ${brand} ${yearPart}`;
}

export function truncate(value: string, maxLength: number): string {
  if (!value || value.length <= maxLength) return value;
  const cut = value.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut) + "…";
}

export function maskId(
  id: string,
  prefixLength = 6,
  suffixLength = 4
): string {
  if (!id) return "";
  if (id.length <= prefixLength + suffixLength + 1) return id;
  return `${id.slice(0, prefixLength)}…${id.slice(-suffixLength)}`;
}
