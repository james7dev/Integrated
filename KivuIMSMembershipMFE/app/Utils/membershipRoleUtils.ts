const MEMBERSHIP_MANAGER_ROLES = new Set([
  "COMPANY_ADMIN",
  "PRIMARY_SUPER_ADMIN",
  "SECONDARY_SUPER_ADMIN",
]);

export const isMembershipManagerRole = (role: unknown): boolean => {
  if (typeof role !== "string") return false;
  return MEMBERSHIP_MANAGER_ROLES.has(role.trim().toUpperCase());
};

export const isKnownNonManagerRole = (role: unknown): boolean => {
  if (typeof role !== "string") return false;
  const normalizedRole = role.trim().toUpperCase();
  if (!normalizedRole) return false;
  return !MEMBERSHIP_MANAGER_ROLES.has(normalizedRole);
};
