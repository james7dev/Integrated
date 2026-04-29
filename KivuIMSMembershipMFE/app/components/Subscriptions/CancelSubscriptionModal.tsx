import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Alert,
} from "@mui/material";
import type { Subscription } from "../../Graphql/types/subscription";
import { useCancelSubscription } from "../../hooks/api/useSubscription";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";

interface CancelSubscriptionModalProps {
  open: boolean;
  onClose: () => void;
  subscription: Subscription;
  onSuccess?: () => void;
}

const CancelSubscriptionModal: React.FC<CancelSubscriptionModalProps> = ({
  open,
  onClose,
  subscription,
  onSuccess,
}) => {
  const { t } = useKivunovaTranslation();
  const cancelSubscription = useCancelSubscription();

  const handleCancel = async () => {
    try {
      await cancelSubscription.mutateAsync({
        subscriptionId: subscription.subscriptionId,
      });
      onSuccess?.();
      onClose();
    } catch {
      // Error handled by fetchGraphQL / setAlert
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          {t("cancel-subscription-modal-title", "Cancel subscription")}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <Alert severity="info">
            {t(
              "cancel-subscription-modal-active-until",
              "Your subscription will remain active until {{date}}. You will continue to have access to all features until then.",
              {
                date: new Date(
                  subscription.subscriptionEndsAt,
                ).toLocaleDateString(),
              },
            )}
          </Alert>
          <Typography>
            {t(
              "cancel-subscription-modal-confirm-message",
              "Are you sure you want to cancel this subscription? You will lose access to premium features after the current billing period ends.",
            )}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {t("cancel-subscription-modal-keep-button", "Keep subscription")}
        </Button>
        <Button
          onClick={handleCancel}
          variant="contained"
          color="error"
          disabled={cancelSubscription.isPending}
          sx={{
            backgroundColor: "#d32f2f",
            "&:hover": {
              backgroundColor: "#b71c1c",
            },
          }}
        >
          {t("cancel-subscription-modal-cancel-button", "Cancel subscription")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CancelSubscriptionModal;
