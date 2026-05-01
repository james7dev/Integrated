import {
  AlertBanner,
  UNKNOWN,
  GraphQLResponse,
  AlertBannerCodeMap,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  captureSentryException,
} from "@kivunova/kivufrontendcommon";

// ─── Constants ────────────────────────────────────────────────────────────────

const GRAPHQL_ENDPOINT =
  process.env.VITE_GRAPHQL_ENDPOINT ||
  process.env.REACT_APP_GRAPHQL_URL ||
  "https://staging-ims-proxy-be.kivunova.com/graphql";

// ─── Types ────────────────────────────────────────────────────────────────────

type SetAlert = (alert: AlertBanner) => void;

interface AuthTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

// ─── Cookie Utilities ─────────────────────────────────────────────────────────

const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;

  const prefix = `${name}=`;

  for (let cookie of document.cookie.split(";")) {
    cookie = cookie.trim();
    if (!cookie.startsWith(prefix)) continue;

    const value = cookie.substring(prefix.length);
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  return null;
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

const getAuthTokens = (): AuthTokens => {
  const accessToken = getCookie("accessToken");
  const refreshToken = getCookie("refreshToken");

  console.log(
    "Access Token Retrieved:",
    accessToken ? `${accessToken.substring(0, 10)}...` : "null",
  );
  console.log(
    "Refresh Token Retrieved:",
    refreshToken ? `${refreshToken.substring(0, 10)}...` : "null",
  );

  return { accessToken, refreshToken };
};

const buildAuthHeaders = ({
  accessToken,
  refreshToken,
}: AuthTokens): Record<string, string> => ({
  Authorization: `Bearer ${accessToken ?? "UNKNOWN"}`,
  "X-Refresh-Token": refreshToken ?? UNKNOWN,
});

// ─── Timing Helpers ───────────────────────────────────────────────────────────

const timedFetch = async (
  label: string,
  fn: () => Promise<Response>,
): Promise<Response> => {
  console.log(`⏳ ${label}...`);
  const start = performance.now();
  const response = await fn();
  console.log(
    `✅ ${label} completed in ${(performance.now() - start).toFixed(2)}ms`,
  );
  return response;
};

const timedJsonParse = async <T>(response: Response): Promise<T> => {
  console.log("⏳ Parsing JSON response...");
  const start = performance.now();
  const result = (await response.json()) as T;
  console.log(`✅ JSON parsed in ${(performance.now() - start).toFixed(2)}ms`);
  return result;
};

// ─── Error Handling ───────────────────────────────────────────────────────────

const SENTRY_MESSAGES = {
  query: "GraphQL API call failed",
  upload: "GraphQL API call failed to upload file",
  uploadNotOk: "GraphQL API call failed to upload file: response not OK",
} as const;

const handleGraphQLErrors = <T>(
  result: GraphQLResponse<T>,
  query: string,
  { accessToken }: AuthTokens,
  setAlert: SetAlert,
  context: "query" | "upload",
): void => {
  if (!result.errors?.length) return;

  const { errors } = result;

  console.group("❌ GraphQL Errors Detected");
  console.log("Number of errors:", errors.length);
  errors.forEach((error, index) => {
    console.group(`Error ${index + 1}:`);
    console.log("Message:", error.message);
    console.log("Extensions:", error.extensions);
    console.groupEnd();
  });

  const { extensions } = errors[0];
  const errorCode: ALERT_BANNER_CODE = (
    context === "query"
      ? (extensions?.errorCode ?? extensions?.classification)
      : extensions?.errorCode
  ) as ALERT_BANNER_CODE;

  console.log("Extracted Error Code:", errorCode);

  const errorMessage =
    AlertBannerCodeMap[errorCode] ?? AlertBannerCodeMap.INTERNAL_SERVER_ERROR;
  console.log("Mapped Error Message:", errorMessage);

  console.log("🔔 Setting alert banner...");
  setAlert({ severity: ALERT_BANNER_CODE_SEVERITY.ERROR, code: errorCode });

  console.log("📊 Capturing Sentry exception...");
  captureSentryException(
    SENTRY_MESSAGES[context],
    result,
    undefined,
    undefined,
    undefined,
    { query, accessToken },
  );

  console.groupEnd();
  throw new Error(errorMessage.value);
};

const handleUploadNotOk = (
  response: Response,
  query: string,
  tokens: AuthTokens,
  setAlert: SetAlert,
): never => {
  console.group("❌ Upload Failed - Response Not OK");
  console.log("Status:", response.status);
  console.log("Status Text:", response.statusText);

  console.log("🔔 Setting alert banner for upload failure...");
  setAlert({
    severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
    code: ALERT_BANNER_CODE.FAILED_TO_UPLOAD_FILE_TO_S3,
  });

  console.log("📊 Capturing Sentry exception for upload failure...");
  captureSentryException(
    SENTRY_MESSAGES.uploadNotOk,
    response,
    undefined,
    undefined,
    undefined,
    { query, accessToken: tokens.accessToken },
  );

  console.groupEnd();
  throw new Error("Failed to upload file");
};

const handleFetchException = (error: unknown): never => {
  console.group("💥 Exception Caught");
  console.error("Error Type:", (error as object)?.constructor?.name);
  console.error(
    "Error Message:",
    error instanceof Error ? error.message : String(error),
  );
  console.error("Stack Trace:", error instanceof Error ? error.stack : "N/A");
  console.groupEnd();
  throw error;
};

// ─── fetchGraphQL ─────────────────────────────────────────────────────────────

export const fetchGraphQL = async <T, E>(
  query: string,
  variables: E,
  setAlert: SetAlert,
): Promise<T> => {
  console.group("🔵 fetchGraphQL - Starting Request");
  console.log("Timestamp:", new Date().toISOString());
  console.log("GraphQL Endpoint:", GRAPHQL_ENDPOINT);

  const tokens = getAuthTokens();
  console.log("Query:", query);
  console.log("Variables:", JSON.stringify(variables, null, 2));

  const requestBody = JSON.stringify({ query, variables });
  console.log("Request Body Size:", new Blob([requestBody]).size, "bytes");

  try {
    const response = await timedFetch("Sending fetch request", () =>
      fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildAuthHeaders(tokens),
        },
        credentials: "include",
        body: requestBody,
      }),
    );

    console.log("Response Status:", response.status, response.statusText);
    console.log(
      "Response Headers:",
      Object.fromEntries(response.headers.entries()),
    );

    const result = await timedJsonParse<GraphQLResponse<T>>(response);
    console.log("Response Data:", JSON.stringify(result, null, 2));

    handleGraphQLErrors(result, query, tokens, setAlert, "query");

    console.log("✅ Request successful - returning data");
    console.log("Data keys:", Object.keys(result.data ?? {}));
    console.groupEnd();
    return result.data;
  } catch (error) {
    console.groupEnd();
    return handleFetchException(error);
  }
};

// ─── uploadFileGraphQL ────────────────────────────────────────────────────────

export const uploadFileGraphQL = async <T, E>(
  query: string,
  variables: E,
  file: File,
  setAlert: SetAlert,
): Promise<T> => {
  console.group("📤 uploadFileGraphQL - Starting File Upload");
  console.log("Timestamp:", new Date().toISOString());
  console.log("GraphQL Endpoint:", GRAPHQL_ENDPOINT);

  const tokens = getAuthTokens();

  console.group("📁 File Information");
  console.log("File Name:", file.name);
  console.log(
    "File Size:",
    file.size,
    "bytes",
    `(${(file.size / 1024).toFixed(2)} KB)`,
  );
  console.log("File Type:", file.type);
  console.log("Last Modified:", new Date(file.lastModified).toISOString());
  console.groupEnd();

  const map = JSON.stringify({ file: ["variables.file"] });
  console.log("Query:", query);
  console.log("Variables:", JSON.stringify(variables, null, 2));
  console.log("Map:", map);

  console.log("⏳ Building FormData...");
  const formData = new FormData();
  formData.append("operations", JSON.stringify({ query, variables }));
  formData.append("map", map);
  formData.append("file", file);
  console.log("✅ FormData built successfully");

  try {
    const response = await timedFetch("Sending file upload request", () =>
      fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: buildAuthHeaders(tokens),
        credentials: "include",
        body: formData,
      }),
    );

    console.log("Response Status:", response.status, response.statusText);
    console.log("Response OK:", response.ok);
    console.log(
      "Response Headers:",
      Object.fromEntries(response.headers.entries()),
    );

    if (!response.ok) {
      return handleUploadNotOk(response, query, tokens, setAlert);
    }

    const result = await timedJsonParse<GraphQLResponse<T>>(response);
    console.log("Response Data:", JSON.stringify(result, null, 2));

    handleGraphQLErrors(result, query, tokens, setAlert, "upload");

    console.log("✅ File upload successful - returning data");
    console.log("Data keys:", Object.keys(result.data ?? {}));
    console.groupEnd();
    return result.data;
  } catch (error) {
    console.groupEnd();
    return handleFetchException(error);
  }
};
