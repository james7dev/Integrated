import { LOCALE, SUPPORTED_LOCALE } from "@kivunova/kivufrontendcommon";

/** Public marketing / utility routes (not in @kivunova/kivufrontendcommon yet). */
export const PAGE_ROUTE_DOWNLOAD_APPS = "download-apps";

/** Matches `/download-apps` and `/:lang/download-apps`. */
export function isDownloadAppsRoute(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return false;
  const first = parts[0];
  if (SUPPORTED_LOCALE.includes(first as LOCALE)) {
    return parts[1] === PAGE_ROUTE_DOWNLOAD_APPS;
  }
  return parts[0] === PAGE_ROUTE_DOWNLOAD_APPS;
}
