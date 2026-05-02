import React, { useState } from "react";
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
import { PlanFormData } from "./types/planTypes";
import { useCreatePlan } from "../../hooks/api/usePlan";
import { dialogTitleCenterSx } from "../common/dialogTitleCenterSx";

interface AddPlanModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const AddPlanModal: React.FC<AddPlanModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const { t } = useKivunovaTranslation();
  const [formData, setFormData] = useState<PlanFormData>({
    name: "",
    description: "",
    isActive: true,
  });
  const createPlan = useCreatePlan();

  const handleChange =
    (field: keyof PlanFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = field === "isActive" ? e.target.checked : e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
    };

  const handleSubmit = async () => {
    try {
      await createPlan.mutateAsync({
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
        isActive: formData.isActive,
      });
      onSuccess?.();
      onClose();
      setFormData({ name: "", description: "", isActive: true });
    } catch {
      // Error handled by fetchGraphQL / setAlert
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={dialogTitleCenterSx}>
        <Typography variant="h6" fontWeight="bold">
          {t("plan-create-title", "Create New Plan")}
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
            placeholder={t(
              "plan-name-placeholder",
              "e.g., Basic Plan, Premium Plan",
            )}
          />
          <TextField
            label={t("plan-description", "Description")}
            value={formData.description}
            onChange={handleChange("description")}
            fullWidth
            multiline
            rows={3}
            placeholder={t(
              "plan-description-placeholder",
              "Describe what this plan includes...",
            )}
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
          disabled={!formData.name.trim() || createPlan.isPending}
          sx={{
            backgroundColor: BRAND_COLOR,
            "&:hover": {
              backgroundColor: BRAND_HOVER,
            },
          }}
        >
          {createPlan.isPending
            ? t("processing", "processing...")
            : t("plan-create", "Create Plan")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddPlanModal;
