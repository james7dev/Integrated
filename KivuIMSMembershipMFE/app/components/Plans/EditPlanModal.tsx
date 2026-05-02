import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControlLabel,
  Switch,
  Typography,
} from "@mui/material";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";
import type { Plan } from "../../Graphql/types/plan";
import { PlanFormData } from "./types/planTypes";
import { useUpdatePlan } from "../../hooks/api/usePlan";
import { dialogTitleCenterSx } from "../common/dialogTitleCenterSx";

interface EditPlanModalProps {
  open: boolean;
  onClose: () => void;
  plan: Plan;
  onSuccess?: () => void;
}

const EditPlanModal: React.FC<EditPlanModalProps> = ({
  open,
  onClose,
  plan,
  onSuccess,
}) => {
  const { t } = useKivunovaTranslation();
  const [formData, setFormData] = useState<PlanFormData>({
    name: plan.name,
    description: plan.description || "",
    isActive: plan.isActive,
  });
  const updatePlan = useUpdatePlan();

  useEffect(() => {
    setFormData({
      name: plan.name,
      description: plan.description || "",
      isActive: plan.isActive,
    });
  }, [plan]);

  const handleChange =
    (field: keyof PlanFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = field === "isActive" ? e.target.checked : e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
    };

  const handleSubmit = async () => {
    try {
      await updatePlan.mutateAsync({
        planId: plan.planId,
        input: {
          name: formData.name.trim(),
          description: formData.description?.trim() || undefined,
          isActive: formData.isActive,
        },
      });
      onSuccess?.();
      onClose();
    } catch {
      // Error handled by fetchGraphQL / setAlert
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={dialogTitleCenterSx}>
        <Typography variant="h6" fontWeight="bold">
          {t("plan-edit-title", "Edit Plan")}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}>
          <TextField
            label={t("plan-name", "Plan Name")}
            value={formData.name}
            onChange={handleChange("name")}
            fullWidth
            required
          />
          <TextField
            label={t("plan-description", "Description")}
            value={formData.description}
            onChange={handleChange("description")}
            fullWidth
            multiline
            rows={3}
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.isActive}
                onChange={handleChange("isActive")}
                color="primary"
              />
            }
            label={t("plan-active", "Active")}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("cancel", "Cancel")}</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!formData.name.trim() || updatePlan.isPending}
          sx={{
            backgroundColor: BRAND_COLOR,
            "&:hover": {
              backgroundColor: BRAND_HOVER,
            },
          }}
        >
          {updatePlan.isPending
            ? t("processing", "processing...")
            : t("plan-save-changes", "Save Changes")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditPlanModal;
