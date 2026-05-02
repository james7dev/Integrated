import { useCallback, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
  AlertBannerCodeMap,
  AlertBannerContext,
  KivuI18nContext,
  LOCALE,
  localizedPath,
  useKivunovaTranslation,
  isGraphQLHandledAlertError,
} from "@kivunova/kivufrontendcommon";
import { ROUTE_SUBSCRIPTIONS } from "../constants/routes";
import {
  useCreateMembershipPayment,
  useCreateIremboInvoice,
  useReconcileIremboPayment,
} from "./api/usePayment";
import { useGetSubscriptionList } from "./api/useSubscription";
import {
  getIremboPublicKey,
  isIremboMembershipCheckoutEnabled,
  iremboLanguageFromUi,
  uiLocaleFromCandidates,
} from "../Utils/iremboMembershipEnv";
import { initiateIremboPayModal } from "../Utils/iremboPayWidget";

/** Default MoMo rail for server-side payment creation; Irembo widget handles payer interaction. */
export const DEFAULT_MEMBERSHIP_PAYMENT_METHOD = "MTN_MOMO";

function toBannerCode(raw: string | undefined): ALERT_BANNER_CODE {
  if (!raw) return ALERT_BANNER_CODE.INTERNAL_ERROR;
  const values = Object.values(ALERT_BANNER_CODE) as string[];
  return values.includes(raw)
    ? (raw as ALERT_BANNER_CODE)
    : ALERT_BANNER_CODE.INTERNAL_ERROR;
}

/** User-facing copy aligned with the global alert banner (no raw API codes). */
function messageForBannerCode(
  code: ALERT_BANNER_CODE,
  t: (key: string, defaultValue: string) => string,
): string {
  const { translationKey, value } = AlertBannerCodeMap[code];
  return t(translationKey, value);
}

export type StartCheckoutOptions = {
  /**
   * Called after payment + Irembo invoice are ready, immediately before the widget opens.
   * Use to dismiss a parent dialog so only the Irembo overlay is visible.
   */
  onInvoiceReady?: () => void;
  /**
   * When set (e.g. activate-subscription modal), checkout failures call this with a user-facing message
   * so the caller can show inline/modal feedback. If omitted, errors use only the global alert banner.
   */
  onCheckoutError?: (message: string) => void;
};

export function useIremboSubscriptionPaymentFlow() {
  const navigate = useNavigate();
  const { t, i18n } = useKivunovaTranslation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const activeLocale = uiLocaleFromCandidates(
    i18n?.resolvedLanguage,
    i18n?.language,
    language,
    defaultLang,
  );
  const { setAlert } = useContext(AlertBannerContext);
  const createMembershipPaymentMutation = useCreateMembershipPayment();
  const createIremboInvoiceMutation = useCreateIremboInvoice();
  const reconcileIremboPaymentMutation = useReconcileIremboPayment();
  const refreshSubscriptionList = useGetSubscriptionList();
  const [isRunning, setIsRunning] = useState(false);

  const showBannerError = useCallback(
    (
      message: string,
      code: ALERT_BANNER_CODE = ALERT_BANNER_CODE.INTERNAL_ERROR,
    ) => {
      setAlert({ severity: ALERT_BANNER_CODE_SEVERITY.ERROR, code });
    },
    [setAlert],
  );

  const startCheckout = useCallback(
    async (
      subscriptionId: string,
      options?: StartCheckoutOptions,
    ): Promise<boolean> => {
      setIsRunning(true);
      const notifyError = (
        message: string,
        code: ALERT_BANNER_CODE = ALERT_BANNER_CODE.INTERNAL_ERROR,
      ) => {
        if (options?.onCheckoutError) {
          options.onCheckoutError(message);
        } else {
          showBannerError(message, code);
        }
      };

      try {
        if (!isIremboMembershipCheckoutEnabled()) {
          notifyError(
            t(
              "checkout-irembopay-disabled",
              "Online payment is not enabled. Set REACT_APP_IREMBOPAY_ENABLED=true and configure IremboPay keys.",
            ),
            ALERT_BANNER_CODE.VALIDATION_ERROR,
          );
          return false;
        }

        const publicKey = getIremboPublicKey();
        if (!publicKey) {
          notifyError(
            t(
              "checkout-public-key-missing",
              "Payment gateway is not fully configured. Set REACT_APP_IREMBOPAY_PUBLIC_KEY.",
            ),
            ALERT_BANNER_CODE.VALIDATION_ERROR,
          );
          return false;
        }

        const payRes = await createMembershipPaymentMutation.mutateAsync({
          subscriptionId,
          paymentMethod: DEFAULT_MEMBERSHIP_PAYMENT_METHOD,
        });
        const payment = payRes.createMembershipPayment?.payment;
        if (
          payRes.createMembershipPayment?.code !== "OK" ||
          !payment?.paymentId
        ) {
          const bannerCode = toBannerCode(payRes.createMembershipPayment?.code);
          notifyError(messageForBannerCode(bannerCode, t), bannerCode);
          return false;
        }

        const paymentId = payment.paymentId;
        const invRes = await createIremboInvoiceMutation.mutateAsync({
          paymentId,
          language: iremboLanguageFromUi(activeLocale),
        });

        if (invRes.createIremboInvoice?.code !== "OK") {
          const bannerCode = toBannerCode(invRes.createIremboInvoice?.code);
          notifyError(messageForBannerCode(bannerCode, t), bannerCode);
          return false;
        }

        const iremboInv = invRes.createIremboInvoice.invoice;
        if (iremboInv?.subscriptionActivated) {
          options?.onInvoiceReady?.();
          await refreshSubscriptionList.mutateAsync({});
          navigate(
            localizedPath(
              ROUTE_SUBSCRIPTIONS,
              activeLocale,
              defaultLang ?? LOCALE.EN,
            ),
            {
              replace: true,
              state: {
                paymentId,
                subscriptionId,
                fromCompletedPayment: true,
              },
            },
          );
          return true;
        }

        const invoiceNumber = iremboInv?.invoiceNumber?.trim();
        if (!invoiceNumber) {
          notifyError(
            t(
              "checkout-no-invoice-number",
              "Invoice was not created. Check IremboPay configuration.",
            ),
          );
          return false;
        }

        options?.onInvoiceReady?.();

        const widgetOk = await new Promise<boolean>((resolve) => {
          void initiateIremboPayModal({
            publicKey,
            invoiceNumber,
            uiLanguage: activeLocale,
            onSuccess: () => resolve(true),
            onError: (msg) => {
              if (options?.onCheckoutError) {
                options.onCheckoutError(msg);
              } else {
                showBannerError(msg, ALERT_BANNER_CODE.VALIDATION_ERROR);
              }
              resolve(false);
            },
          });
        });
        if (!widgetOk) return false;

        const recRes = await reconcileIremboPaymentMutation.mutateAsync({
          subscriptionId,
          invoiceId: invoiceNumber,
        });
        if (recRes.reconcileIremboPayment?.code !== "OK") {
          const bannerCode = toBannerCode(recRes.reconcileIremboPayment?.code);
          notifyError(messageForBannerCode(bannerCode, t), bannerCode);
          return false;
        }

        await refreshSubscriptionList.mutateAsync({});

        navigate(
          localizedPath(
            ROUTE_SUBSCRIPTIONS,
            activeLocale,
            defaultLang ?? LOCALE.EN,
          ),
          {
            replace: true,
            state: {
              paymentId,
              subscriptionId,
              fromCompletedPayment: true,
            },
          },
        );
        return true;
      } catch (error: unknown) {
        if (!isGraphQLHandledAlertError(error)) {
          notifyError(
            messageForBannerCode(ALERT_BANNER_CODE.SERVICE_UNAVAILABLE, t),
            ALERT_BANNER_CODE.SERVICE_UNAVAILABLE,
          );
        }
        return false;
      } finally {
        setIsRunning(false);
      }
    },
    [
      activeLocale,
      createIremboInvoiceMutation,
      createMembershipPaymentMutation,
      defaultLang,
      navigate,
      reconcileIremboPaymentMutation,
      refreshSubscriptionList,
      showBannerError,
      t,
    ],
  );

  return { startCheckout, isRunning };
}
