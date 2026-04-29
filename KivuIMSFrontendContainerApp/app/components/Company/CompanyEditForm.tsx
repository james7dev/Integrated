import React, { useCallback, useEffect, useMemo } from "react";
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Modal,
  Paper,
  Select,
  TextField,
  Typography
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { LoadingButton } from "@mui/lab";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import {
  BusinessType,
  BusinessTypeNamingMapping,
  CountryFullName,
  SupportedCurrencyCountryMap,
  useKivunovaTranslation,
  useRwandaLocation
} from "@kivunova/kivufrontendcommon";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useUpdateCompany } from "../../hooks/api/useCompany";
import { CompanyInfo } from "../Registration/types/registrationTypes";
import { BRAND_COLOR, BRAND_HOVER } from "@kivunova/kivufrontendcommon";
import { CompanyEditFormModalProps } from "../Profile/types/profileTypes";
import {
  captureSentryException,
  sendSentryLog
} from "@kivunova/kivufrontendcommon";
import { SENTRY_LOG_LEVEL } from "@kivunova/kivufrontendcommon";

const CompanyEditFormModal: React.FC<CompanyEditFormModalProps> = ({
  open,
  onClose
}) => {
  const { t } = useKivunovaTranslation();
  const companyData = useSelector(
    (state: RootState) => state.profile.companyData
  );
  const profileData = useSelector(
    (state: RootState) => state.profile.profileData
  );

  const updateCompany = useUpdateCompany();

  const {
    getProvinces,
    getDistrictByProvince,
    getSectors,
    getCells,
    getVillages,
    loading: locationLoading
  } = useRwandaLocation();

  // --- Validation Schema Setup ---
  const schema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().required(
          t("company-name-required", "Company name is required")
        ),
        businessType: Yup.string().required(
          t("business-type-required", "Business type is required")
        ),
        currencyCode: Yup.string().required(
          t("currency-code-required", "Currency code is required")
        ),
        registrationNumber: Yup.string().required(
          t("registration-number-required", "Registration number is required")
        ),
        description: Yup.string().required(
          t("description-required", "Description is required")
        ),
        address: Yup.object({
          country: Yup.string().required(
            t("country-required", "Country is required")
          ),
          province: Yup.string().required(
            t("province-required", "Province is required")
          ),
          district: Yup.string().required(
            t("district-required", "District is required")
          ),
          sector: Yup.string().required(
            t("sector-required", "Sector is required")
          ),
          cell: Yup.string().required(t("cell-required", "Cell is required")),
          village: Yup.string().required(
            t("village-required", "Village is required")
          ),
          streetAddress: Yup.string().required(
            t("street-required", "Street Address is required")
          )
        })
      }).required(),
    [t]
  );

  // --- Form Setup ---
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty }
  } = useForm<CompanyInfo>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: companyData
  });

  // --- CRITICAL FIX: Reset form when companyData changes or modal opens ---
  useEffect(() => {
    if (open && companyData) {
      reset(companyData);
    }
  }, [open, companyData, reset]);

  // --- Watch Values & Location Memoization ---
  const selectedProvince = watch("address.province");
  const selectedDistrict = watch("address.district");
  const selectedSector = watch("address.sector");
  const selectedCell = watch("address.cell");
  const selectedVillage = watch("address.village");

  const provinces = useMemo(() => getProvinces(), [getProvinces]);

  const districts = useMemo(
    () => (selectedProvince ? getDistrictByProvince(selectedProvince) : []),
    [selectedProvince, getDistrictByProvince]
  );

  const sectors = useMemo(
    () =>
      selectedProvince && selectedDistrict
        ? getSectors(selectedProvince, selectedDistrict)
        : [],
    [selectedProvince, selectedDistrict, getSectors]
  );

  const cells = useMemo(
    () =>
      selectedProvince && selectedDistrict && selectedSector
        ? getCells(selectedProvince, selectedDistrict, selectedSector)
        : [],
    [selectedProvince, selectedDistrict, selectedSector, getCells]
  );

  const villages = useMemo(
    () =>
      selectedProvince && selectedDistrict && selectedSector && selectedCell
        ? getVillages(
            selectedProvince,
            selectedDistrict,
            selectedSector,
            selectedCell
          )
        : [],
    [
      selectedProvince,
      selectedDistrict,
      selectedSector,
      selectedCell,
      getVillages
    ]
  );

  const locationKey = useCallback(
    (type: string, name: string) => `location-${type}-${name}`,
    []
  );

  // --- Optimized Change Handlers ---
  const handleProvinceChange = useCallback(
    (val: string) => {
      setValue("address.province", val, { shouldValidate: true });
      setValue("address.district", "", { shouldValidate: false });
      setValue("address.sector", "", { shouldValidate: false });
      setValue("address.cell", "", { shouldValidate: false });
      setValue("address.village", "", { shouldValidate: false });
    },
    [setValue]
  );

  const handleDistrictChange = useCallback(
    (val: string) => {
      setValue("address.district", val, { shouldValidate: true });
      setValue("address.sector", "", { shouldValidate: false });
      setValue("address.cell", "", { shouldValidate: false });
      setValue("address.village", "", { shouldValidate: false });
    },
    [setValue]
  );

  const handleSectorChange = useCallback(
    (val: string) => {
      setValue("address.sector", val, { shouldValidate: true });
      setValue("address.cell", "", { shouldValidate: false });
      setValue("address.village", "", { shouldValidate: false });
    },
    [setValue]
  );

  const handleCellChange = useCallback(
    (val: string) => {
      setValue("address.cell", val, { shouldValidate: true });
      setValue("address.village", "", { shouldValidate: false });
    },
    [setValue]
  );

  // --- Submit & Cancel Handlers ---
  const onSubmit = useCallback(
    async (data: CompanyInfo) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "CompanyEdit: Starting to update company details",
        profileData?.id,
        profileData?.companyId,
        undefined,
        {
          feature: "company-edit",
          action: "click-submit"
        }
      );

      if (!profileData?.companyId) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.WARNING,
          "CompanyEdit: Missing companyId when updating company details",
          profileData?.id,
          profileData?.companyId,
          undefined,
          {
            feature: "company-edit",
            action: "submit"
          }
        );
        return;
      }

      const updates = {
        companyId: profileData.companyId,
        updates: data
      };

      try {
        await updateCompany.mutateAsync(updates);
        reset(data);
        onClose();

        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "CompanyEdit: Successfully updated company details",
          profileData?.id,
          profileData?.companyId,
          undefined,
          {
            feature: "company-edit",
            action: "click-submit"
          }
        );
      } catch (err) {
        captureSentryException(
          "CompanyEdit: Failed to update company details",
          err,
          profileData?.id,
          profileData?.companyId,
          undefined,
          {
            feature: "company-edit",
            action: "update-company"
          }
        );
      }
    },
    [updateCompany, profileData?.companyId, reset, onClose]
  );

  const handleCancel = useCallback(() => {
    reset(companyData);
    onClose();
  }, [reset, onClose, companyData]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="company-edit-modal-title"
      aria-describedby="company-edit-modal-description"
    >
      <Box className="modal-styles" data-testid="company-edit-modal-content">
        {/* Header with Title and Close Button */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 3,
            pb: 2,
            borderBottom: "1px solid",
            borderColor: "divider",
            flexShrink: 0
          }}
        >
          <Typography variant="h5" fontWeight="bold" color="textPrimary">
            Edit Company Details
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Form Content - NOW INCLUDES BUTTONS */}
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          data-testid="company-edit-form"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            flexGrow: 1
          }}
        >
          {/* Company Basic Info - STRICTLY VERTICAL */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  label={t("name", "Name")}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="businessType"
              control={control}
              render={({ field }) => (
                <FormControl
                  fullWidth
                  size="small"
                  error={!!errors.businessType}
                >
                  <InputLabel shrink id="business-type-select-label">
                    {t("business-type-label-text", "Business Type")}
                  </InputLabel>
                  <Select
                    {...field}
                    labelId="business-type-select-label"
                    label={t("business-type", "Business Type")}
                    MenuProps={{ container: document.body }}
                  >
                    {Object.values(BusinessType).map((type) => (
                      <MenuItem key={type} value={type}>
                        {t(
                          `business-type-${BusinessTypeNamingMapping[type]}`,
                          BusinessTypeNamingMapping[type]
                        )}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.businessType?.message && (
                    <FormHelperText>
                      {errors.businessType.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="currencyCode"
              control={control}
              render={({ field }) => (
                <FormControl
                  fullWidth
                  size="small"
                  error={!!errors.currencyCode}
                >
                  <InputLabel shrink id="currency-code-select-label">
                    {t("currency-code-label-text", "Currency code")}
                  </InputLabel>
                  <Select
                    {...field}
                    labelId="currency-code-select-label"
                    label={t("currency-code", "Currency Code")}
                    MenuProps={{ container: document.body }}
                  >
                    {Object.values(SupportedCurrencyCountryMap).map((c) => (
                      <MenuItem key={c.code} value={c.code}>
                        {t(c.labelTranslationKey, c.label)}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.currencyCode?.message && (
                    <FormHelperText>
                      {errors.currencyCode.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="registrationNumber"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  label={t("registration-number", "Registration Number")}
                  error={!!errors.registrationNumber}
                  helperText={errors.registrationNumber?.message}
                />
              )}
            />
          </Box>

          {/* Address Section */}
          <Paper
            variant="outlined"
            sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              {t("company-address", "Company Address")}
            </Typography>

            {/* Address fields - STRICTLY VERTICAL */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Controller
                name="address.country"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth size="small">
                    <InputLabel shrink id="country-select-label">
                      {t("country", "Country")}
                    </InputLabel>
                    <Select
                      {...field}
                      labelId="country-select-label"
                      label={t("country", "Country")}
                      value={CountryFullName.RW}
                      disabled
                      MenuProps={{ container: document.body }}
                    >
                      {Object.values(CountryFullName).map((c) => (
                        <MenuItem key={c} value={c}>
                          {c}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.address?.country?.message && (
                      <FormHelperText error>
                        {errors.address.country.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />

              <Controller
                name="address.province"
                control={control}
                render={({ field }) => (
                  <FormControl
                    fullWidth
                    size="small"
                    error={!!errors.address?.province}
                  >
                    <InputLabel shrink id="province-select-label">
                      {t("province", "Province")}
                    </InputLabel>
                    <Select
                      {...field}
                      label={t("province", "Province")}
                      labelId="province-select-label"
                      onChange={(e) => {
                        field.onChange(e);
                        handleProvinceChange(e.target.value);
                      }}
                      disabled={locationLoading}
                      MenuProps={{ container: document.body }}
                    >
                      {provinces.map((prov) => (
                        <MenuItem key={prov} value={prov}>
                          {t(locationKey("province", prov), prov)}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.address?.province?.message && (
                      <FormHelperText>
                        {errors.address.province.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />

              {selectedProvince && (
                <Controller
                  name="address.district"
                  control={control}
                  render={({ field }) => (
                    <FormControl
                      fullWidth
                      size="small"
                      error={!!errors.address?.district}
                    >
                      <InputLabel shrink id="district-select-label">
                        {t("district", "District")}
                      </InputLabel>
                      <Select
                        {...field}
                        labelId="district-select-label"
                        label={t("district", "District")}
                        onChange={(e) => {
                          field.onChange(e);
                          handleDistrictChange(e.target.value);
                        }}
                        MenuProps={{ container: document.body }}
                      >
                        {districts.map((dist: string) => (
                          <MenuItem key={dist} value={dist}>
                            {t(locationKey("district", dist), dist)}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.address?.district?.message && (
                        <FormHelperText>
                          {errors.address.district.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              )}

              {selectedDistrict && (
                <Controller
                  name="address.sector"
                  control={control}
                  render={({ field }) => (
                    <FormControl
                      fullWidth
                      size="small"
                      error={!!errors.address?.sector}
                    >
                      <InputLabel shrink id="sector-select-label">
                        {t("sector", "Sector")}
                      </InputLabel>
                      <Select
                        {...field}
                        labelId="sector-select-label"
                        label={t("sector", "Sector")}
                        onChange={(e) => {
                          field.onChange(e);
                          handleSectorChange(e.target.value);
                        }}
                        MenuProps={{ container: document.body }}
                      >
                        {sectors.map((s: string) => (
                          <MenuItem key={s} value={s}>
                            {t(locationKey("sector", s), s)}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.address?.sector?.message && (
                        <FormHelperText>
                          {errors.address.sector.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              )}

              {selectedSector && (
                <Controller
                  name="address.cell"
                  control={control}
                  render={({ field }) => (
                    <FormControl
                      fullWidth
                      size="small"
                      error={!!errors.address?.cell}
                    >
                      <InputLabel shrink id="cell-select-label">
                        {t("cell", "Cell")}
                      </InputLabel>
                      <Select
                        {...field}
                        labelId="cell-select-label"
                        label={t("cell", "Cell")}
                        onChange={(e) => {
                          field.onChange(e);
                          handleCellChange(e.target.value);
                        }}
                        MenuProps={{ container: document.body }}
                      >
                        {cells.map((c: string) => (
                          <MenuItem key={c} value={c}>
                            {t(locationKey("cell", c), c)}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.address?.cell?.message && (
                        <FormHelperText>
                          {errors.address.cell.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              )}

              {selectedCell && (
                <Controller
                  name="address.village"
                  control={control}
                  render={({ field }) => (
                    <FormControl
                      fullWidth
                      size="small"
                      error={!!errors.address?.village}
                    >
                      <InputLabel shrink id="village-select-label">
                        {t("village", "Village")}
                      </InputLabel>
                      <Select
                        {...field}
                        labelId="village-select-label"
                        label={t("village", "Village")}
                        MenuProps={{ container: document.body }}
                      >
                        {villages.map((v: string) => (
                          <MenuItem key={v} value={v}>
                            {t(locationKey("village", v), v)}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.address?.village?.message && (
                        <FormHelperText>
                          {errors.address.village.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              )}

              {selectedVillage && (
                <Controller
                  name="address.streetAddress"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      label={t("street-address", "Street Address")}
                      error={!!errors.address?.streetAddress}
                      helperText={errors.address?.streetAddress?.message}
                    />
                  )}
                />
              )}
            </Box>
          </Paper>

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                size="small"
                label={t("description", "Description")}
                multiline
                rows={3}
                error={!!errors.description}
                helperText={errors.description?.message}
              />
            )}
          />

          {/* Action Buttons - NOW INSIDE THE FORM */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mt: 2,
              flexShrink: 0
            }}
          >
            <LoadingButton
              type="submit"
              variant="contained"
              loading={updateCompany.isPending}
              disabled={!isDirty}
              fullWidth
              sx={{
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
              onClick={handleCancel}
              disabled={updateCompany.isPending}
              fullWidth
              sx={{
                textTransform: "none",
                borderRadius: 2,
                backgroundColor: "white",
                color: BRAND_COLOR,
                border: `1px solid ${BRAND_COLOR}`,
                "&:hover": {
                  backgroundColor: BRAND_HOVER,
                  color: "white",
                  borderColor: BRAND_HOVER
                }
              }}
            >
              {t("cancel", "Cancel")}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

export default CompanyEditFormModal;
