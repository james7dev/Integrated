export const buildSentryContext = (
  operation: string,
  userId?: string | number,
  companyId?: string | number,
  storeId?: string | number,
  extra?: Record<string, string>
): Record<string, string> => ({
  module: "productsAndCategory",
  operation,
  ...(userId !== undefined && { userId: String(userId) }),
  ...(companyId !== undefined && { companyId: String(companyId) }),
  ...(storeId !== undefined && { storeId: String(storeId) }),
  ...extra
});
