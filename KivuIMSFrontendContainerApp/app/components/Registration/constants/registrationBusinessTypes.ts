import { BusinessType } from "@kivunova/kivufrontendcommon";

/**
 * Control which business types are allowed for self-registration.
 * Toggle these values to `true` to enable onboarding for that business type,
 * or `false` to disable.
 */
export const ALLOWED_BUSINESS_TYPES_MAP: Partial<
  Record<BusinessType, boolean>
> = {
  [BusinessType.RETAIL]: true
  // To enable others, add them below:
  // [BusinessType.WHOLESALE]: true,
  // [BusinessType.DISTRIBUTOR]: true,
};

/**
 * Self-registration: which {@link BusinessType} values we expose in the UI.
 * API/Identity must accept the same enum values. Add options here when new sectors are supported.
 */
export const REGISTRATION_BUSINESS_TYPE_OPTIONS: ReadonlyArray<{
  value: BusinessType;
}> = Object.values(BusinessType)
  .filter((type) => ALLOWED_BUSINESS_TYPES_MAP[type as BusinessType] === true)
  .map((value) => ({ value: value as BusinessType }));

export const REGISTRATION_BUSINESS_TYPE_VALUES: readonly string[] =
  REGISTRATION_BUSINESS_TYPE_OPTIONS.map((o) => o.value);
