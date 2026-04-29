import React, { useState, useEffect } from "react";
import { Box, Card, CardContent, Divider, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";
import CompanyEditFormModal from "./CompanyEditForm";
import AppButton from "../common/AppButton";
import { EditOutlined } from "@mui/icons-material";
import { useGetCompanyDetails } from "../../hooks/api/useCompany";
import NoCompanyDetailFound from "./NoCompanyDetailFound";
import CommonLoader from "../common/CommonLoader/CommonLoader";
const CompanyView: React.FC = () => {
  const { t } = useKivunovaTranslation();
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleCloseModal = () => setOpenEditModal(false);

  const companyData = useSelector(
    (state: RootState) => state.profile.companyData
  );

  const { mutate: getCompanyDetails, isPending } = useGetCompanyDetails();

  useEffect(() => {
    getCompanyDetails();
  }, [getCompanyDetails]);

  if (isPending) {
    return <CommonLoader loadingMessage="Fetching company detail..." />;
  }

  if (!companyData) return <NoCompanyDetailFound />;

  const renderField = (label: string, value?: string) => (
    <Box sx={{ flex: "1 1 45%", mb: 2 }}>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: 500 }}
      >
        {t(label, label.replace(/-/g, " "))}
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: value ? "text.primary" : "text.disabled",
          fontWeight: 500
        }}
      >
        {value || "N/A"}
      </Typography>
    </Box>
  );

  return (
    <>
      <Card
        data-testid="company-view-card"
        sx={{
          borderRadius: 3,
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          p: { xs: 2, sm: 3 },
          pt: { xs: 2.5, sm: 3 },
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
        }}
      >
        <CardContent sx={{ pt: 2, "&:first-of-type": { pt: 1 } }}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              mb: 3,
              mt: 1
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              {t("company-information", "Company Information")}
            </Typography>

            <AppButton
              variant="primary"
              onClick={() => setOpenEditModal(true)}
              startIcon={<EditOutlined />}
              sx={{ mt: { xs: 2, sm: 0 } }}
              data-testid="company-edit-button"
            >
              {t("edit-company", "Edit Company")}
            </AppButton>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Info Section */}
          <Typography
            variant="subtitle1"
            fontWeight={600}
            sx={{ mb: 2 }}
            color="text.primary"
          >
            {t("company-details", "Company Details")}
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3
            }}
          >
            {renderField("name", companyData.name)}
            {renderField("business-type", companyData.businessType)}
            {renderField("currency-code", companyData.currencyCode)}
            {renderField("registration-number", companyData.registrationNumber)}
          </Box>

          {/* Address Section */}
          <Typography
            variant="subtitle1"
            fontWeight={600}
            sx={{ mt: 3, mb: 2 }}
            color="text.primary"
          >
            {t("company-address", "Company Address")}
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3
            }}
          >
            {renderField("country", companyData.address.country)}
            {renderField("province", companyData.address.province)}
            {renderField("district", companyData.address.district)}
            {renderField("sector", companyData.address.sector)}
            {renderField("cell", companyData.address.cell)}
            {renderField("village", companyData.address.village)}
            {renderField("street-address", companyData.address.streetAddress)}
          </Box>

          <Divider sx={{ mb: 3 }} />

          {renderField("description", companyData.description)}
        </CardContent>
      </Card>

      {/* Edit Modal using the new component */}
      <CompanyEditFormModal open={openEditModal} onClose={handleCloseModal} />
    </>
  );
};

export default CompanyView;
