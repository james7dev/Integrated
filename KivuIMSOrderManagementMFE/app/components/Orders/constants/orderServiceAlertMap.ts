import type { OrderMutationMessageEntry } from "./orderMutationMessageEntries";
import { SHARED_ORDER_MUTATION_ENTRIES } from "./orderMutationMessageEntries";

export type OrderServiceAlertEntry = OrderMutationMessageEntry;

/**
 * Order MFE overrides for the shared AlertBannerCodeMap when `alert.code` is an OMS/inventory mutation code.
 * Checked before the shared KivuFrontendCommon map in AlertBannerText.
 * Sourced from SHARED_ORDER_MUTATION_ENTRIES for consistency with modals.
 */
export const ORDER_SERVICE_ALERT_MAP: Record<string, OrderServiceAlertEntry> =
  SHARED_ORDER_MUTATION_ENTRIES;
