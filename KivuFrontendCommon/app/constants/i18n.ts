export enum LOCALE {
  EN = "en",
  FR = "fr",
  RW = "rw",
  SW = "sw" // swahili
}
export const SUPPORTED_LOCALE: LOCALE[] = [
  LOCALE.EN,
  LOCALE.FR,
  LOCALE.RW,
  LOCALE.SW
];

export const LANGUAGE_MAP: { [key in LOCALE]: string } = {
  [LOCALE.EN]: "English",
  [LOCALE.FR]: "Français",
  [LOCALE.RW]: "Kinyarwanda",
  [LOCALE.SW]: "Kiswahili"
};

export const I18N_NAMESPACE = "translation";
