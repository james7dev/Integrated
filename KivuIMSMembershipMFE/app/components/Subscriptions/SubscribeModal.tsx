import React, { useState, useEffect, useContext } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
} from "@mui/material";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  AlertBannerContext,
  useKivunovaTranslation,
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
} from "@kivunova/kivufrontendcommon";
import { useSelector } from "react-redux";
import type { BillingCycle } from "../../Graphql/types/billingCycle";
import { formatDurationUnitLabel } from "../../Graphql/types/billingCycle";
import { useGetPlanList } from "../../hooks/api/usePlan";
import { useGetBillingCycleList } from "../../hooks/api/useBillingCycle";
import { useCreateSubscription } from "../../hooks/api/useSubscription";
import type { RootState } from "../../store/store";
import { dialogTitleCenterSx } from "../common/dialogTitleCenterSx";
import ContactCompanyAdminModal from "./ContactCompanyAdminModal";
import AlreadyHasSubscriptionModal from "./AlreadyHasSubscriptionModal";

interface SubscribeModalProps {
  open: boolean;
  onClose: () => void;
  preselectedPlanId?: string;
  onSuccess?: () => void;
}

const SubscribeModal: React.FC<SubscribeModalProps> = ({
  open,
  onClose,
  preselectedPlanId,
  onSuccess,
}) => {
  const { t } = useKivunovaTranslation();
  const { setAlert } = useContext(AlertBannerContext);
  const { planList: plans } = useSelector((state: RootState) => state.plans);
  const [selectedPlan, setSelectedPlan] = useState<string>(
    preselectedPlanId || "",
  );
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "MOBILE_MONEY">(
    "CARD",
  );
  const [billingCycles, setBillingCycles] = useState<BillingCycle[]>([]);
  const [showContactAdminModal, setShowContactAdminModal] = useState(false);
  const [showAlreadyHasSubscriptionModal, setShowAlreadyHasSubscriptionModal] =
    useState(false);

  const getPlanListMutation = useGetPlanList();
  const getBillingCycleListMutation = useGetBillingCycleList();
  const createSubscriptionMutation = useCreateSubscription();

  useEffect(() => {
    if (preselectedPlanId) {
      setSelectedPlan(preselectedPlanId);
    }
  }, [preselectedPlanId]);

  useEffect(() => {
    if (open) {
      getPlanListMutation.mutateAsync({ activeOnly: true }).catch(() => {});
      getBillingCycleListMutation
        .mutateAsync({ activeOnly: true })
        .then((res) =>
          setBillingCycles(res.listBillingCycles.billingCycleList ?? []),
        )
        .catch(() => {});
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!selectedPlan || !selectedBillingCycle) return;

    try {
      const res = await createSubscriptionMutation.mutateAsync({
        planId: selectedPlan,
        billingCycleId: selectedBillingCycle,
      });
      const code = res.createSubscription?.code;
      if (code === "OK") {
        onSuccess?.();
        onClose();
        resetForm();
      } else if (code === "UNAUTHORIZED" || code === "FORBIDDEN") {
        setShowContactAdminModal(true);
      } else if (code === "DUPLICATE_ERROR") {
        setShowAlreadyHasSubscriptionModal(true);
      } else {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR,
        });
      }
    } catch {
      // Error handled by fetchGraphQL / setAlert
    }
  };

  const resetForm = () => {
    setSelectedPlan(preselectedPlanId || "");
    setSelectedBillingCycle("");
    setPaymentMethod("CARD");
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={dialogTitleCenterSx}>
        <Typography variant="h6" fontWeight="bold">
          {t("subscribe-modal-title", "Subscribe to a Plan")}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}>
          <FormControl fullWidth required>
            <InputLabel>
              {t("subscribe-modal-select-plan-label", "Select Plan")}
            </InputLabel>
            <Select
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value)}
              label={t("subscribe-modal-select-plan-label", "Select Plan")}
            >
              {(plans ?? [])
                .filter((p) => p.isActive)
                .map((plan) => (
                  <MenuItem key={plan.planId} value={plan.planId}>
                    {plan.name}{" "}
                    {plan.description ? `- ${plan.description}` : ""}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>

          <FormControl fullWidth required>
            <InputLabel>
              {t("subscribe-modal-billing-cycle-label", "Billing Cycle")}
            </InputLabel>
            <Select
              value={selectedBillingCycle}
              onChange={(e) => setSelectedBillingCycle(e.target.value)}
              label={t("subscribe-modal-billing-cycle-label", "Billing Cycle")}
            >
              {(billingCycles ?? [])
                .filter((bc) => bc.isActive)
                .map((cycle) => (
                  <MenuItem
                    key={cycle.billingCycleId}
                    value={cycle.billingCycleId}
                  >
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                      <Typography variant="body1">{cycle.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDurationUnitLabel(cycle.durationUnit)}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
            </Select>
          </FormControl>

          <Divider />

          <Typography variant="subtitle1" fontWeight="bold">
            {t("subscribe-modal-payment-method", "Payment Method")}
          </Typography>
          <FormControl component="fieldset">
            <RadioGroup
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as "CARD" | "MOBILE_MONEY")
              }
            >
              <FormControlLabel
                value="CARD"
                control={<Radio />}
                label={t("subscribe-modal-card", "Credit/Debit Card")}
              />
              <FormControlLabel
                value="MOBILE_MONEY"
                control={<Radio />}
                label={t("subscribe-modal-mobile-money", "Mobile Money")}
              />
            </RadioGroup>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {t("subscribe-modal-cancel-button", "Cancel")}
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={
            !selectedPlan ||
            !selectedBillingCycle ||
            createSubscriptionMutation.isPending
          }
          sx={{
            backgroundColor: BRAND_COLOR,
            "&:hover": {
              backgroundColor: BRAND_HOVER,
            },
          }}
        >
          {t("subscribe-modal-submit-button", "Continue to Payment")}
        </Button>
      </DialogActions>
      <ContactCompanyAdminModal
        open={showContactAdminModal}
        onClose={() => setShowContactAdminModal(false)}
      />
      <AlreadyHasSubscriptionModal
        open={showAlreadyHasSubscriptionModal}
        onClose={() => setShowAlreadyHasSubscriptionModal(false)}
        onViewSubscription={onClose}
      />
    </Dialog>
  );
};

export default SubscribeModal;
