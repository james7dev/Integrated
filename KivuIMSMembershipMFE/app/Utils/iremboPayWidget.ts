import type { LOCALE } from "@kivunova/kivufrontendcommon";
import { iremboLanguageFromUi } from "./iremboMembershipEnv";

let loadPromise: Promise<void> | null = null;

function waitForIremboPay(maxMs: number): Promise<void> {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      if (window.IremboPay?.initiate) {
        resolve();
        return;
      }
      if (Date.now() - start > maxMs) {
        reject(new Error("IremboPay global did not become available in time."));
        return;
      }
      window.setTimeout(tick, 50);
    };
    tick();
  });
}

export function getIremboPayWidgetScriptUrl(): string {
  const url = process.env.REACT_APP_IREMBOPAY_WIDGET_SCRIPT_URL?.trim();
  if (!url) {
    throw new Error(
      "REACT_APP_IREMBOPAY_WIDGET_SCRIPT_URL is not set. Add it to your environment (see .env.example).",
    );
  }
  return url;
}

/**
 * Loads the IremboPay inline widget script once (idempotent).
 */
export function loadIremboPayScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IremboPay widget requires a browser"));
  }
  if (window.IremboPay?.initiate) {
    return Promise.resolve();
  }
  if (loadPromise) {
    return loadPromise;
  }
  const src = getIremboPayWidgetScriptUrl();
  if (!document.querySelector(`script[data-irembopay-widget="true"]`)) {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.irembopayWidget = "true";
    script.onerror = () => {
      loadPromise = null;
    };
    document.head.appendChild(script);
  }
  loadPromise = waitForIremboPay(15_000).catch((e) => {
    loadPromise = null;
    throw e;
  });
  return loadPromise;
}

function pickWidgetLocale(
  Irembo: NonNullable<Window["IremboPay"]>,
  uiLang: LOCALE,
): string {
  const lang = iremboLanguageFromUi(uiLang);
  const loc = Irembo.locale;
  if (!loc) {
    return lang;
  }
  if (lang === "FR" && loc.FR != null) return loc.FR;
  if (lang === "RW" && loc.RW != null) return loc.RW;
  return loc.EN ?? lang;
}

/** Maps IremboPay widget / API style errors to a short user-facing message. */
export function formatIremboWidgetCallbackError(err: unknown): string {
  if (err == null) {
    return "Payment could not be completed.";
  }
  if (typeof err === "string") {
    return err.trim() || "Payment could not be completed.";
  }
  if (err instanceof Error) {
    return err.message || "Payment could not be completed.";
  }
  if (typeof err === "object") {
    const o = err as Record<string, unknown>;
    const message = typeof o.message === "string" ? o.message : undefined;

    const errors = o.errors;
    if (Array.isArray(errors) && errors.length > 0) {
      const first = errors[0] as Record<string, unknown>;
      const errCode = typeof first.code === "string" ? first.code : "";
      const detail =
        typeof first.detail === "string"
          ? first.detail
          : errCode || "Payment could not be completed.";
      return mapIremboErrorCodeToMessage(errCode, detail);
    }

    if (typeof o.code === "string") {
      return mapIremboErrorCodeToMessage(o.code, message ?? o.code);
    }
    if (message) {
      return message;
    }
  }
  return "Payment could not be completed.";
}

function mapIremboErrorCodeToMessage(code: string, detail: string): string {
  switch (code) {
    case "INVALID_KEY":
      return "Payment configuration error: invalid public key.";
    case "INVOICE_NOT_FOUND":
      return "Invoice was not found. Refresh and try again.";
    case "BAD_INVOICES_PAID":
      return "This invoice has already been paid.";
    case "BAD_INVOICES_PAYMENT_EXPIRED":
      return "This invoice has expired. Start checkout again.";
    case "BAD_INVOICES_IN_BATCH":
      return "This invoice cannot be paid (batch invoice).";
    case "INVOICE_MISSING":
      return "Invoice reference is missing.";
    case "BAD_LOCALE":
      return "Unsupported language for payment. Change your language and retry.";
    default:
      return detail || "Payment could not be completed.";
  }
}

export type IremboPayInitiateOptions = {
  publicKey: string;
  invoiceNumber: string;
  /** App locale (from i18n), mapped to Irembo EN/FR/RW in {@link pickWidgetLocale}. */
  uiLanguage: LOCALE;
  onSuccess: () => void;
  onError: (message: string) => void;
};

/**
 * Opens the IremboPay payment modal for an existing invoice (per IremboPay.initiate docs).
 */
export async function initiateIremboPayModal(
  opts: IremboPayInitiateOptions,
): Promise<void> {
  await loadIremboPayScript();
  const Irembo = window.IremboPay;
  if (!Irembo?.initiate) {
    opts.onError(
      "IremboPay widget did not load. Check the script URL and network.",
    );
    return;
  }
  Irembo.initiate({
    publicKey: opts.publicKey,
    invoiceNumber: opts.invoiceNumber,
    locale: pickWidgetLocale(Irembo, opts.uiLanguage),
    callback: (err: unknown) => {
      if (err == null) {
        try {
          Irembo.closeModal?.();
        } catch {
          /* ignore */
        }
        opts.onSuccess();
      } else {
        opts.onError(formatIremboWidgetCallbackError(err));
      }
    },
  });
}
