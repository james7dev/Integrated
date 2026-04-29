import React from "react";
import { Box, Typography, Modal, Button } from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import { Customer } from "./types/customer";
import { useDeleteCustomer } from "../../hooks/api/useCustomer";
import { LoadingButton } from "@mui/lab";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

interface DeleteCustomerModalProps {
  open: boolean;
  onClose: () => void;
  customer: Customer;
}

/**
 * Splits a translation template on `{{name}}` and returns an array of strings
 * interspersed with a <strong> element.
 *
 * The template is split BEFORE calling t() so that we never depend on i18next
 * preserving the literal "{{name}}" token in its output — i18next replaces
 * unresolved interpolations with an empty string by default, which would
 * silently drop the customer name from the confirmation message.
 *
 * Splitting the fallback string ourselves keeps full control over where the
 * name appears, which also allows translators to reorder the sentence freely
 * for languages with different word order (Japanese, Arabic, Turkish, etc.).
 */
const interpolateName = (template: string, name: string): React.ReactNode[] =>
  template
    .split("{{name}}")
    .reduce<
      React.ReactNode[]
    >((acc, part, i) => (i === 0 ? [part] : [...acc, <strong key="name">{name}</strong>, part]), []);

const CONFIRMATION_FALLBACK =
  "Are you sure you want to delete {{name}}? This action cannot be undone.";

const DeleteCustomerModal: React.FC<DeleteCustomerModalProps> = ({
  open,
  onClose,
  customer
}) => {
  const { t } = useKivunovaTranslation();
  const deleteCustomer = useDeleteCustomer();

  const userCompanyId = useSelector(
    (state: RootState) => state.user.userDetails?.companyId
  );
  const companyId = useSelector(
    (state: RootState) => state.profile.companyData?.id
  );
  const employeeCompanyId = useSelector(
    (state: RootState) => state.employees.employeeDetail?.companyId
  );
  const storeCompanyId = useSelector(
    (state: RootState) => state.store.storeDetails?.companyId
  );

  const resolvedCompanyId =
    companyId ?? userCompanyId ?? employeeCompanyId ?? storeCompanyId;

  if (!resolvedCompanyId) {
    console.error("❌ No companyId found for deleting customer");
    return null;
  }

  const handleDelete = async () => {
    try {
      await deleteCustomer.mutateAsync({
        customerId: customer.id,
        companyId: resolvedCompanyId
      });

      onClose();
    } catch (err) {
      console.error("❌ Failed to delete customer:", err);
    }
  };

  // Retrieve the translated template with interpolation disabled so i18next
  // returns the raw string including the "{{name}}" token. We then substitute
  // it ourselves via interpolateName so we can wrap the name in <strong>.
  const confirmationTemplate = t(
    "delete-customer-confirmation",
    CONFIRMATION_FALLBACK,
    { interpolation: { prefix: "[[", suffix: "]]" } } // use an impossible delimiter so {{name}} is left untouched
  );

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="modal-styles" color="black">
        <WarningAmberRoundedIcon color="warning" sx={{ fontSize: 48, mb: 2 }} />

        <Typography variant="h6" mb={1} fontSize={18} fontWeight={600}>
          {t("delete-customer", "Delete Customer")}
        </Typography>

        <Typography variant="body2" color="text.secondary" mb={3}>
          {interpolateName(confirmationTemplate, customer.name)}
        </Typography>

        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              backgroundColor: "white",
              color: BRAND_COLOR,
              border: `1px solid ${BRAND_COLOR}`,
              "&:hover": {
                backgroundColor: BRAND_HOVER,
                color: "white"
              },
              textTransform: "none",
              borderRadius: 2
            }}
          >
            {t("no", "No")}
          </Button>

          <LoadingButton
            onClick={handleDelete}
            variant="contained"
            color="error"
            sx={{
              textTransform: "none",
              borderRadius: 2,
              "&:hover": { opacity: 0.9 }
            }}
            loading={deleteCustomer.isPending}
          >
            {deleteCustomer.isPending
              ? t("deleting", "Deleting...")
              : t("yes-delete", "Yes, Delete")}
          </LoadingButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default DeleteCustomerModal;
