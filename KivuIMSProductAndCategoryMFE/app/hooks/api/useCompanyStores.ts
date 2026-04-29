import { useEffect, useState } from "react";
import {
  API_RESPONSE_CODE,
  type AlertBanner
} from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { listCompanyStoresQuery } from "../../Graphql/querries/companyStoresQuery";

export interface CompanyStoreOption {
  id: string;
  name: string;
}

interface ListStoresGraphqlPayload {
  listStores: {
    code: string;
    stores?: { id: string; name?: string }[];
  };
}

export interface UseCompanyStoresParams {
  /** When false, no fetch runs (e.g. modal closed or not company admin). */
  enabled: boolean;
  companyId: string | undefined;
  setAlert: (alert: AlertBanner) => void;
}

/**
 * Loads company stores via `listStores` GraphQL for company-admin flows (modals, pickers).
 * Aborts updates if `enabled` / `companyId` change or the component unmounts.
 */
export function useCompanyStores({
  enabled,
  companyId,
  setAlert
}: UseCompanyStoresParams): {
  stores: CompanyStoreOption[];
  loading: boolean;
} {
  const [stores, setStores] = useState<CompanyStoreOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !companyId?.trim()) {
      return;
    }
    const cid = companyId.trim();
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const res = await fetchGraphQL<ListStoresGraphqlPayload>(
          listCompanyStoresQuery,
          { input: { companyId: cid } },
          setAlert
        );
        const block = res?.listStores;
        if (cancelled) return;
        if (!block || block.code !== API_RESPONSE_CODE.OK) {
          setStores([]);
          return;
        }
        setStores(
          (block.stores ?? []).map((s) => ({
            id: s.id,
            name: s.name?.trim() ? s.name : s.id
          }))
        );
      } catch {
        if (!cancelled) setStores([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled, companyId, setAlert]);

  return { stores, loading };
}
