export const buildSentryContext = (
  module: string,
  operation: string,
  userId?: string | number,
  companyId?: string | number,
  storeId?: string | number,
  extra?: Record<string, string | number | boolean>
): Record<string, string | number | boolean> => ({
  module,
  operation,
  ...(userId !== undefined && { user_id: String(userId) }),
  ...(companyId !== undefined && { company_id: String(companyId) }),
  ...(storeId !== undefined && { store_id: String(storeId) }),
  ...(extra ?? {})
});
