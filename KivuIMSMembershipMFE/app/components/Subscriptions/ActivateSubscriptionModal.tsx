import React, { useContext } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";
import { ROUTE_ORDER_SUMMARY } from "../../constants/routes";
import type { Subscription } from "../../Graphql/types/subscription";

interface ActivateSubscriptionModalProps {
  open: boolean;
  onClose: () => void;
  subscription: Subscription;
}

/** Build plan data for Order Summary from a pending subscription. */
function planDataFromSubscription(subscription: Subscription) {
  return {
    planId: subscription.planId,
    name: subscription.planName || `Plan ${subscription.planId}`,
    price: subscription.priceAmount ?? 0,
    currency: subscription.priceCurrency ?? "RWF",
    billingCycle: subscription.billingCycleCode || "month",
    billingCycleId: subscription.billingCycleId,
    durationValue: undefined as number | undefined,
    durationUnit: undefined as "DAY" | "MONTH" | undefined,
    description: undefined as string | undefined,
  };
}

const ActivateSubscriptionModal: React.FC<ActivateSubscriptionModalProps> = ({
  open,
  onClose,
  subscription,
}) => {
  const navigate = useNavigate();
  const { t } = useKivunovaTranslation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};

  const handleContinueToPayment = () => {
    const plan = planDataFromSubscription(subscription);
    onClose();
    navigate(localizedPath(ROUTE_ORDER_SUMMARY, language, defaultLang), {
      state: { plan },
    });
  };

  const planName = subscription.planName || subscription.planId;
  const descriptionTemplate = t(
    "subscription-activate-description",
    "Complete payment to activate your subscription to {{planName}}.",
    { planName: "{{planName}}" },
  );
  const parts = descriptionTemplate.split("{{planName}}");
  const before = parts[0];
  const after = parts.length > 1 ? parts[1] : "";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          {t("subscription-activate-title", "Activate subscription")}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          {before}
          <strong>{planName}</strong>
          {after}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t(
            "subscription-activate-payment-options",
            "You will see the same payment options as on the order summary page (MTN Momo, Airtel Money, card, PayPal).",
          )}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          {t("cancel", "Cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleContinueToPayment}
          sx={{
            backgroundColor: BRAND_COLOR,
            "&:hover": { backgroundColor: BRAND_HOVER },
            fontWeight: "bold",
          }}
        >
          {t("subscription-continue-to-payment", "Continue to payment")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ActivateSubscriptionModal;
