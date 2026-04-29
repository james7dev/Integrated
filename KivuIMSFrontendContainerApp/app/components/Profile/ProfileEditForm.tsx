import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Avatar,
  IconButton,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from "@mui/material";
import { LoadingButton } from "@mui/lab";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import { useForm, Controller, Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { setProfileData } from "../../store/slices/profileSlice";
import {
  useUpdateProfile,
  useUploadProfileImage
} from "../../hooks/api/useProfile";
import {
  useKivunovaTranslation,
  PhoneCountryCodeMap,
  splitPhoneNumber,
  combinePhoneNumber,
  isValidPhoneNumberForCountry
} from "@kivunova/kivufrontendcommon";
import {
  UpdateProfileFormData,
  ProfileEditFormData,
  ProfileEditFormProps
} from "./types/profileTypes";
import { BRAND_COLOR, BRAND_HOVER } from "@kivunova/kivufrontendcommon";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { CountryCode } from "libphonenumber-js";

const ProfileEditForm: React.FC<ProfileEditFormProps> = ({
  onClose,
  setAlert
}) => {
  const { t } = useKivunovaTranslation();
  const dispatch = useDispatch();
  const { profileData } = useSelector((state: RootState) => state.profile);
  const updateProfile = useUpdateProfile();
  const uploadProfileImage = useUploadProfileImage();

  const [previewImage, setPreviewImage] = useState<string>(
    profileData?.profileImage || ""
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const schema = Yup.object({
    firstName: Yup.string().required(
      t("first-name-required", "First name is required")
    ),
    lastName: Yup.string().required(
      t("last-name-required", "Last name is required")
    ),
    phoneNumber: Yup.string()
      .required(t("phone-required", "Phone number is required"))
      .test(
        "valid-phone",
        t("invalid-phone", "Invalid phone number for selected country"),
        function (value) {
          const { phoneCountryCode } = this.parent;
          if (!value || !phoneCountryCode) return false;

          const countryCodeValue =
            PhoneCountryCodeMap[phoneCountryCode]?.code || phoneCountryCode;

          const countryKey = Object.keys(PhoneCountryCodeMap).find(
            (key) => PhoneCountryCodeMap[key].code === countryCodeValue
          );

          if (!countryKey) return false;

          const countryCode = countryKey as CountryCode;

          return isValidPhoneNumberForCountry(
            value,
            countryCode,
            countryCodeValue
          );
        }
      ),
    phoneCountryCode: Yup.string().required(
      t("country-code-required", "Country code is required")
    ),
    profileImage: Yup.string().optional()
  });

  const initialPhoneSplit = splitPhoneNumber(
    profileData?.phone || "",
    PhoneCountryCodeMap
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ProfileEditFormData>({
    resolver: yupResolver(schema) as Resolver<ProfileEditFormData>,
    defaultValues: {
      firstName: profileData?.firstName || "",
      lastName: profileData?.lastName || "",
      phoneNumber: initialPhoneSplit.number,
      phoneCountryCode: initialPhoneSplit.code,
      profileImage: profileData?.profileImage || ""
    }
  });

  useEffect(() => {
    if (profileData) {
      const phoneSplit = splitPhoneNumber(
        profileData.phone,
        PhoneCountryCodeMap
      );
      reset({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phoneNumber: phoneSplit.number,
        phoneCountryCode: phoneSplit.code,
        profileImage: profileData.profileImage || ""
      });
      setPreviewImage(profileData.profileImage || "");
    }
  }, [profileData, reset]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getInitials = () => {
    const first = profileData?.firstName?.[0] || "";
    const last = profileData?.lastName?.[0] || "";
    return `${first}${last}`.toUpperCase();
  };

  const onSubmit = async (data: ProfileEditFormData) => {
    if (updateProfile.isPending || uploadProfileImage.isPending) return;

    try {
      // Start with existing profileImage (optional — may be undefined/empty)
      let imageUrl: string | undefined = data.profileImage || undefined;

      // Upload new image only if a new file was selected
      if (selectedFile) {
        try {
          const uploadResult =
            await uploadProfileImage.mutateAsync(selectedFile);

          // FIXED: match actual uploadProfileImage query response shape
          if (uploadResult?.uploadProfileImage?.code === API_RESPONSE_CODE.OK) {
            imageUrl =
              uploadResult.uploadProfileImage.user.profileImage || undefined;
          } else {
            setAlert({
              severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
              code: ALERT_BANNER_CODE.IMAGE_UPLOAD_FAILED
            });
            return;
          }
        } catch (uploadError: unknown) {
          setAlert({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code:
              uploadError instanceof Error
                ? (uploadError.message as ALERT_BANNER_CODE)
                : ALERT_BANNER_CODE.IMAGE_UPLOAD_FAILED
          });
          return;
        }
      }

      const fullPhoneNumber = combinePhoneNumber(
        data.phoneCountryCode,
        data.phoneNumber,
        PhoneCountryCodeMap
      );

      // Build payload — only include profileImage if we have a value
      const updatePayload: UpdateProfileFormData = {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: fullPhoneNumber,
        ...(imageUrl !== undefined && { profileImage: imageUrl })
      };

      // FIXED: use mutateAsync instead of mutate so we can await the result
      const result = await updateProfile.mutateAsync(updatePayload);
      const { code } = result.updateProfile;

      if (code === API_RESPONSE_CODE.OK) {
        const updatedUser = result.updateProfile.user;

        dispatch(
          setProfileData({
            ...profileData!,
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            phone: updatedUser.phone,
            // Keep existing profileImage if backend returns nothing
            profileImage:
              updatedUser.profileImage || profileData?.profileImage || ""
          })
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: ALERT_BANNER_CODE.PROFILE_UPDATED
        });

        onClose();
      } else {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as ALERT_BANNER_CODE
        });
      }
    } catch (error: unknown) {
      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code:
          error instanceof Error
            ? (error.message as ALERT_BANNER_CODE)
            : ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      });
    }
  };

  const isUploading = uploadProfileImage.isPending;
  const isSaving = updateProfile.isPending;
  const isLoading = isUploading || isSaving;

  return (
    <Box className="modal-styles">
      <Box sx={{ mb: 4, width: "100%" }}>
        <Typography textAlign="center" variant="h5" color="textPrimary">
          {t("edit-profile", "Edit your profile")}
        </Typography>
      </Box>

      {/* Profile Image Upload Section */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mb: 4,
          position: "relative"
        }}
      >
        <Box sx={{ position: "relative" }}>
          <Avatar
            src={previewImage}
            alt={profileData?.firstName}
            sx={{
              width: 120,
              height: 120,
              fontSize: "2.5rem",
              bgcolor: BRAND_COLOR,
              border: `4px solid ${BRAND_COLOR}20`,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
            }}
          >
            {!previewImage && getInitials()}
          </Avatar>

          {isUploading && (
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "rgba(0,0,0,0.5)",
                borderRadius: "50%"
              }}
            >
              <CircularProgress size={40} sx={{ color: "white" }} />
            </Box>
          )}

          <input
            accept="image/*"
            style={{ display: "none" }}
            id="profile-image-upload"
            type="file"
            onChange={handleImageChange}
            disabled={isLoading}
          />
          <label htmlFor="profile-image-upload">
            <IconButton
              component="span"
              disabled={isLoading}
              sx={{
                position: "absolute",
                bottom: 0,
                right: 0,
                bgcolor: BRAND_COLOR,
                color: "white",
                width: 40,
                height: 40,
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                "&:hover": {
                  bgcolor: BRAND_HOVER,
                  transform: "scale(1.05)"
                },
                transition: "all 0.2s ease-in-out"
              }}
            >
              <CameraAltIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </label>
        </Box>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 2, textAlign: "center" }}
        >
          {t(
            "click-camera-to-upload",
            "Click the camera icon to upload a new photo"
          )}
        </Typography>
      </Box>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
          mt: 1
        }}
        noValidate
      >
        {/* First Name */}
        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t("first-name", "First Name")}
              fullWidth
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              disabled={isLoading}
            />
          )}
        />

        {/* Last Name */}
        <Controller
          name="lastName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t("last-name", "Last Name")}
              fullWidth
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
              disabled={isLoading}
            />
          )}
        />

        {/* Phone Number with Country Code */}
        <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
          <FormControl
            sx={{ flex: "0 0 160px", minWidth: 140 }}
            variant="outlined"
            error={!!errors.phoneCountryCode}
            disabled={isLoading}
          >
            <InputLabel id="phone-country-code-label">
              {t("country-code", "Code")}
            </InputLabel>

            <Controller
              name="phoneCountryCode"
              control={control}
              render={({ field }) => {
                const value = field.value ?? "+250";

                return (
                  <Select
                    {...field}
                    value={value}
                    onChange={(e) => field.onChange(e.target.value)}
                    labelId="phone-country-code-label"
                    id="phone-country-code"
                    label={t("country-code", "Code")}
                    disabled={isLoading}
                  >
                    {Object.keys(PhoneCountryCodeMap).map((key) => (
                      <MenuItem key={key} value={key}>
                        {`${PhoneCountryCodeMap[key].flag} ${PhoneCountryCodeMap[key].code}`}
                      </MenuItem>
                    ))}
                  </Select>
                );
              }}
            />
            {errors.phoneCountryCode && (
              <Typography
                variant="caption"
                color="error"
                sx={{ mt: 0.5, ml: 1.75 }}
              >
                {errors.phoneCountryCode.message}
              </Typography>
            )}
          </FormControl>

          <Controller
            name="phoneNumber"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t("phone-number", "Phone Number")}
                fullWidth
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber?.message}
                placeholder="782484464"
                disabled={isLoading}
              />
            )}
          />
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          <LoadingButton
            type="submit"
            variant="contained"
            loading={isLoading}
            sx={{
              flex: 1,
              mt: { xs: 2, sm: 0 },
              textTransform: "none",
              borderRadius: 2,
              backgroundColor: BRAND_COLOR,
              "&:hover": { backgroundColor: BRAND_HOVER }
            }}
          >
            {t("save-changes", "Save Changes")}
          </LoadingButton>

          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={isLoading}
            sx={{
              flex: 1,
              mt: { xs: 2, sm: 0 },
              textTransform: "none",
              borderRadius: 2,
              backgroundColor: "white",
              color: BRAND_COLOR,
              border: `1px solid ${BRAND_COLOR}`,
              "&:hover": { backgroundColor: BRAND_HOVER, color: "white" }
            }}
          >
            {t("cancel", "Cancel")}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ProfileEditForm;
