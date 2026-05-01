/**
 * Minimal sessionStorage helpers.
 * - No TTL, no JSON wrapper.
 * - getAndRemove returns empty string when missing.
 *
 * NOTE: Treat browser storage as ephemeral. For production auth, prefer httpOnly cookies
 * and server-side authorization.
 */
export const setSessionStorageItem = (key: string, value: string): void => {
  window.sessionStorage.setItem(key, value);
};

// Read-only getter for sessionStorage. Returns empty string when missing.
export const getSessionStorageItem = (key: string): string => {
  const v = window.sessionStorage.getItem(key);
  return v ?? "";
};

// Backwards-compatible alias for callers that still import the old name.
// Prefer using `getSessionStorageItem` which does not remove the item.

export const removeSessionStorageItem = (key: string): void => {
  window.sessionStorage.removeItem(key);
};

/**
 * Minimal localStorage helpers.
 * - No TTL, no JSON wrapper.
 * - getAndRemove returns empty string when missing.
 *
 * NOTE: Treat browser storage as ephemeral. For production auth, prefer httpOnly cookies
 * and server-side authorization.
 */
export const setLocalStorageItem = (key: string, value: string): void => {
  window.localStorage.setItem(key, value);
};

// Read-only getter for localStorage. Returns empty string when missing.
export const getLocalStorageItem = (key: string): string => {
  const v = window.localStorage.getItem(key);
  return v ?? "";
};

// Backwards-compatible alias for callers that still import the old name.
// Prefer using `getLocaltorageItem` which does not remove the item.

export const removeLocalStorageItem = (key: string): void => {
  window.localStorage.removeItem(key);
};
