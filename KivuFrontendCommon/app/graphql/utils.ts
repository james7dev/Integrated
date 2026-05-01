import { AlertBanner } from "../types/alertBanner";
import { GraphQLResponse } from "./types";
import { AlertBannerCodeMap } from "../constants/alertBannerCodeMap";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "../enums/alertCode";
import { markGraphQLAlertShown } from "./graphqlAlertMarker";

/** Map GraphQL error extensions to a banner code that exists in {@link AlertBannerCodeMap}. */
function bannerCodeFromGraphQLExtensions(extensions?: {
  errorCode?: string;
  classification?: string;
}): ALERT_BANNER_CODE {
  const raw = extensions?.errorCode ?? extensions?.classification;
  if (typeof raw === "string" && raw in AlertBannerCodeMap) {
    return raw as ALERT_BANNER_CODE;
  }
  return ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR;
}

type ErrorHandler = (
  exceptionName: string,
  error: unknown,
  userId?: string,
  companyId?: string,
  storeId?: string,
  options?: { [key: string]: string }
) => void;

export const fetchGraphQL = async <T, E>(
  query: string,
  variables: E,
  setAlert: (alert: AlertBanner) => void,
  errorHandler?: ErrorHandler
): Promise<T> => {
  const graphqlEndpoint =
    (process.env.REACT_APP_GQL_ENDPOINT as string | undefined) ??
    "http://localhost:8081/graphql";
  const response = await fetch(graphqlEndpoint || "", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query, variables })
  });

  const result: GraphQLResponse<T> = await response.json();

  if (result.errors) {
    const bannerCode = bannerCodeFromGraphQLExtensions(
      result.errors[0].extensions
    );
    const errorMessage = AlertBannerCodeMap[bannerCode];
    setAlert({
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: bannerCode
    });

    if (errorHandler) {
      errorHandler(
        "GraphQL API call failed",
        result,
        undefined,
        undefined,
        undefined,
        { query }
      );
    }

    throw markGraphQLAlertShown(new Error(errorMessage.value));
  }

  return result.data;
};

export const uploadFileGraphQL = async <T, E>(
  query: string,
  variables: E,
  file: File,
  setAlert: (alert: AlertBanner) => void,
  errorHandler?: ErrorHandler
): Promise<T> => {
  const formData = new FormData();
  const grapqlEnpoint =
    (process.env.REACT_APP_GQL_ENDPOINT as string | undefined) ??
    "http://localhost:8081/graphql";

  const map = JSON.stringify({
    file: ["variables.file"]
  });

  formData.append("operations", JSON.stringify({ query, variables }));
  formData.append("map", map);
  formData.append("file", file);

  const response = await fetch(grapqlEnpoint || "", {
    method: "POST",
    credentials: "include",
    headers: {},
    body: formData
  });

  if (!response.ok) {
    setAlert({
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: ALERT_BANNER_CODE.FAILED_TO_UPLOAD_FILE_TO_S3
    });

    if (errorHandler) {
      errorHandler(
        "GraphQL API call failed to upload file: response not OK",
        response,
        undefined,
        undefined,
        undefined,
        { query }
      );
    }

    throw markGraphQLAlertShown(new Error("Failed to upload file"));
  }

  const result: GraphQLResponse<T> = await response.json();

  if (result.errors) {
    const bannerCode = bannerCodeFromGraphQLExtensions(
      result.errors[0].extensions
    );
    const errorMessage = AlertBannerCodeMap[bannerCode];
    setAlert({
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: bannerCode
    });

    if (errorHandler) {
      errorHandler(
        "GraphQL API call failed to upload file",
        result,
        undefined,
        undefined,
        undefined,
        { query }
      );
    }

    throw markGraphQLAlertShown(new Error(errorMessage.value));
  }

  return result.data;
};
