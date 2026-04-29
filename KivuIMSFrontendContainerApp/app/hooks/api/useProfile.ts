import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  changePasswordQuery,
  getProfileQuery,
  updateProfileQuery,
  uploadProfileImageQuery
} from "../../Graphql/querries/profileQuery";
import {
  ChangePasswordInput,
  ChangePasswordResponse,
  GetProfileResponse,
  UpdateProfileFormData,
  UpdateProfileResponse,
  UploadProfileImageResponse
} from "../../components/Profile/types/profileTypes";
import {
  API_RESPONSE_CODE,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  KNOWN_API_ERROR_CODES
} from "@kivunova/kivufrontendcommon";
import { setProfileData } from "../../store/slices/profileSlice";
import {
  setUserDetails,
  setProfileLoadError
} from "../../store/slices/userSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  sendSentryLog,
  captureSentryException,
  SENTRY_LOG_LEVEL,
  buildSentryContext
} from "@kivunova/kivufrontendcommon";
import { RootState } from "../../store/store";

export const useGetProfile = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const userId = userDetails?.id;
  const companyId = userDetails?.companyId;
  const storeId = userDetails?.storeId;

  return useMutation<GetProfileResponse, Error>({
    mutationKey: ["profile"],

    mutationFn: () => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Fetching user profile",
        undefined,
        undefined,
        undefined,
        buildSentryContext("profile", "get-profile", userId, companyId, storeId)
      );

      return fetchGraphQL(getProfileQuery, { input: {} }, setAlert);
    },

    onSuccess: (response) => {
      if (response.getProfile.code === API_RESPONSE_CODE.OK) {
        const user = response.getProfile.user;
        dispatch(setProfileData(user));
        dispatch(setUserDetails(user));
        dispatch(setProfileLoadError(false));
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Profile fetched successfully",
          undefined,
          undefined,
          undefined,
          buildSentryContext(
            "profile",
            "get-profile",
            user?.id,
            user?.companyId,
            user?.storeId
          )
        );
      } else {
        dispatch(setProfileLoadError(true));

        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "Get profile rejected by API",
          undefined,
          undefined,
          undefined,
          buildSentryContext(
            "profile",
            "get-profile",
            userId,
            companyId,
            storeId,
            {
              apiCode: String(response.getProfile.code)
            }
          )
        );

        setAlert({
          code:
            (response.getProfile.code as ALERT_BANNER_CODE) ||
            ALERT_BANNER_CODE.INTERNAL_ERROR,
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR
        });
      }
    },

    onError: (error) => {
      dispatch(setProfileLoadError(true));

      captureSentryException(
        "Get profile failed with unexpected error",
        error,
        undefined,
        undefined,
        undefined,
        buildSentryContext("profile", "get-profile", userId, companyId, storeId)
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

// ─── useUpdateProfile ─────────────────────────────────────────────────────────

export const useUpdateProfile = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const userId = userDetails?.id;
  const companyId = userDetails?.companyId;
  const storeId = userDetails?.storeId;

  return useMutation<UpdateProfileResponse, Error, UpdateProfileFormData>({
    mutationKey: ["updateProfile"],

    mutationFn: (updates) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Updating user profile",
        undefined,
        undefined,
        undefined,
        buildSentryContext(
          "profile",
          "update-profile",
          userId,
          companyId,
          storeId
        )
      );

      return fetchGraphQL(updateProfileQuery, { input: { updates } }, setAlert);
    }
  });
};

// ─── useChangePassword ────────────────────────────────────────────────────────

export const useChangePassword = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const userId = userDetails?.id;
  const companyId = userDetails?.companyId;
  const storeId = userDetails?.storeId;

  return useMutation<ChangePasswordResponse, Error, ChangePasswordInput>({
    mutationKey: ["changePassword"],

    mutationFn: async (
      input: ChangePasswordInput
    ): Promise<ChangePasswordResponse> => {
      const response = (await fetchGraphQL(
        changePasswordQuery,
        { input },
        setAlert
      )) as ChangePasswordResponse;

      const result = response?.changePassword;

      // ❌ Unexpected response shape: throw so onError handles it
      if (!result) {
        throw new Error(
          "Invalid response structure: missing changePassword field"
        );
      }

      // ⚠️ PASSWORD_INCORRECT: throw so mutateAsync rejects and callers don't proceed
      if (result.code === API_RESPONSE_CODE.PASSWORD_INCORRECT) {
        throw new Error(API_RESPONSE_CODE.PASSWORD_INCORRECT);
      }
      if (result.code !== API_RESPONSE_CODE.OK) {
        throw new Error(String(result.code));
      }

      return response;
    },

    onSuccess: () => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Password changed successfully",
        undefined,
        undefined,
        undefined,
        buildSentryContext(
          "auth",
          "change-password",
          userId,
          companyId,
          storeId
        )
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
        code: ALERT_BANNER_CODE.PASSWORD_CHANGED_SUCCESS
      });
    },

    onError: (error, input) => {
      const isIncorrectPassword =
        error.message === API_RESPONSE_CODE.PASSWORD_INCORRECT;

      // ⚠️ PASSWORD_INCORRECT — expected business error
      if (isIncorrectPassword) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "Change password failed: incorrect current password provided",
          undefined,
          undefined,
          undefined,
          buildSentryContext(
            "auth",
            "change-password",
            userId,
            companyId,
            storeId
          )
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.PASSWORD_INCORRECT
        });

        return;
      }

      // ⚠️ Other expected API/business failures, validated against explicit allow-list
      const isKnownApiCode = KNOWN_API_ERROR_CODES.has(error.message);

      if (isKnownApiCode) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "Change password rejected by API",
          undefined,
          undefined,
          undefined,
          buildSentryContext(
            "auth",
            "change-password",
            userId,
            companyId,
            storeId,
            {
              apiCode: error.message,
              hadCurrentPassword: String(Boolean(input.currentPassword))
            }
          )
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code:
            (error.message as unknown as ALERT_BANNER_CODE) ||
            ALERT_BANNER_CODE.INTERNAL_ERROR
        });

        return;
      }

      // ❌ Unexpected runtime/network error or invalid response shape
      captureSentryException(
        "Change password failed with unexpected error",
        error,
        undefined,
        undefined,
        undefined,
        buildSentryContext(
          "auth",
          "change-password",
          userId,
          companyId,
          storeId,
          {
            hadCurrentPassword: String(Boolean(input.currentPassword))
          }
        )
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

// ─── useUploadProfileImage ────────────────────────────────────────────────────

export const useUploadProfileImage = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const userId = userDetails?.id;
  const companyId = userDetails?.companyId;
  const storeId = userDetails?.storeId;

  return useMutation<UploadProfileImageResponse, Error, File>({
    mutationKey: ["uploadProfileImage"],

    mutationFn: (file) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Uploading profile image",
        undefined,
        undefined,
        undefined,
        buildSentryContext(
          "profile",
          "upload-profile-image",
          userId,
          companyId,
          storeId,
          {
            fileName: file.name,
            fileSize: String(file.size),
            fileType: file.type
          }
        )
      );

      const formData = new FormData();
      formData.append("file", file);

      return fetchGraphQL(
        uploadProfileImageQuery,
        { file: formData },
        setAlert
      );
    }
  });
};
