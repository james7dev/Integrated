/**
 * Base URL for the Kivunova marketing/legal website (e.g. privacy policy, terms).
 * Set REACT_APP_KIVUNOVA_WEBSITE_URL in .env.local (e.g. https://www.kivunova.com).
 */
const KIVUNOVA_WEBSITE_BASE_URL = process.env.REACT_APP_KIVUNOVA_WEBSITE_URL;

const PRIVACY_POLICY_PATH = "privacy-policy";

/** Full URL for the privacy policy page (append ?lang= for locale). Returns "#" when REACT_APP_KIVUNOVA_WEBSITE_URL is not set. */
export const getPrivacyPolicyUrl = (lang: string): string =>
  KIVUNOVA_WEBSITE_BASE_URL
    ? `${KIVUNOVA_WEBSITE_BASE_URL}/${PRIVACY_POLICY_PATH}?${new URLSearchParams(
        {
          lang: lang || "en"
        }
      ).toString()}`
    : "#";
