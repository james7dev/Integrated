import {
  GraphQLResponse,
  AlertBannerCodeMap,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  captureSentryException,
  buildSentryContext
} from "@kivunova/kivufrontendcommon";
import { AlertBanner } from "../types/alertBanner";

const GRAPHQL_ENDPOINT =
  process.env.VITE_GRAPHQL_ENDPOINT ||
  process.env.REACT_APP_GRAPHQL_URL ||
  "http://localhost:8081/graphql";

const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  for (let cookie of document.cookie.split(";")) {
    cookie = cookie.trim();
    if (cookie.startsWith(prefix)) {
      const val = cookie.substring(prefix.length);
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return null;
};

const buildAuthHeaders = () => ({
  Authorization: `Bearer ${getCookie("accessToken") ?? "UNKNOWN"}`,
  "X-Refresh-Token": getCookie("refreshToken") ?? "UNKNOWN"
});

export const fetchGraphQL = async <T, E>(
  query: string,
  variables: E,
  setAlert: (alert: AlertBanner) => void
): Promise<T> => {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...buildAuthHeaders() },
    credentials: "include",
    body: JSON.stringify({ query, variables })
  });
  const result = (await response.json()) as GraphQLResponse<T>;
  if (result.errors?.length) {
    const { extensions } = result.errors[0];
    const errorCode = (extensions?.errorCode ??
      extensions?.classification ??
      "INTERNAL_SERVER_ERROR") as ALERT_BANNER_CODE;
    setAlert({ severity: ALERT_BANNER_CODE_SEVERITY.ERROR, code: errorCode });
    captureSentryException(
      "GraphQL API call failed",
      result,
      buildSentryContext("graphql", "query", undefined, undefined, undefined, {
        query,
        errorCode
      })
    );
    throw new Error(AlertBannerCodeMap[errorCode]?.value ?? "Unknown error");
  }
  if (!result.data) throw new Error("GraphQL response missing data");
  return result.data;
};

export const uploadFileGraphQL = async <T, E>(
  query: string,
  variables: E,
  file: File,
  setAlert: (alert: AlertBanner) => void
): Promise<T> => {
  const formData = new FormData();
  formData.append("operations", JSON.stringify({ query, variables }));
  formData.append("map", JSON.stringify({ file: ["variables.file"] }));
  formData.append("file", file);
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: buildAuthHeaders(),
    credentials: "include",
    body: formData
  });
  if (!response.ok) {
    setAlert({
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: ALERT_BANNER_CODE.FAILED_TO_UPLOAD_FILE_TO_S3
    });
    captureSentryException(
      "GraphQL upload failed: response not OK",
      response,
      buildSentryContext("graphql", "upload", undefined, undefined, undefined, {
        query,
        status: response.status
      })
    );
    throw new Error("Failed to upload file");
  }
  const result = (await response.json()) as GraphQLResponse<T>;
  if (result.errors?.length) {
    const { extensions } = result.errors[0];
    const errorCode = (extensions?.errorCode ??
      "INTERNAL_SERVER_ERROR") as ALERT_BANNER_CODE;
    setAlert({ severity: ALERT_BANNER_CODE_SEVERITY.ERROR, code: errorCode });
    captureSentryException(
      "GraphQL upload failed",
      result,
      buildSentryContext("graphql", "upload", undefined, undefined, undefined, {
        query,
        errorCode
      })
    );
    throw new Error(AlertBannerCodeMap[errorCode]?.value ?? "Unknown error");
  }
  if (!result.data) throw new Error("GraphQL response missing data");
  return result.data;
};
