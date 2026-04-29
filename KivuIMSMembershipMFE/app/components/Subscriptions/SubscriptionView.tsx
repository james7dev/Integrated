import React, { useContext, useEffect, useState } from "react";
import { Box, Typography, Container, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { Subscription } from "../../Graphql/types/subscription";
import SubscriptionCard from "./SubscriptionCard";
import SubscribeModal from "./SubscribeModal";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";
import { ROUTE_PLANS } from "../../constants/routes";
import AnimatedContainer from "../common/AnimatedContainer";
import { useGetSubscriptionList } from "../../hooks/api/useSubscription";
import type { RootState } from "../../store/store";

const SubscriptionView: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useKivunovaTranslation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const { subscriptionList } = useSelector(
    (state: RootState) => state.subscriptions,
  );
  const [openSubscribeModal, setOpenSubscribeModal] = useState(false);

  const getSubscriptionListMutation = useGetSubscriptionList();

  useEffect(() => {
    getSubscriptionListMutation.mutateAsync({}).catch(() => {});
  }, []);

  const subscriptions: Subscription[] = subscriptionList ?? [];

  const activeSubscriptions = subscriptions.filter(
    (sub) => sub.status === "ACTIVE",
  );
  const pastSubscriptions = subscriptions.filter(
    (sub) => sub.status !== "ACTIVE",
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #6f49c9 50%, #5b36b0 75%, #4c2a85 100%)",
        position: "relative",
        overflow: "hidden",
        py: 6,
        px: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Animated background elements */}
      <Box
        sx={{
          position: "absolute",
          top: "-30%",
          right: "-15%",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
          animation: "float 20s ease-in-out infinite",
          "@keyframes float": {
            "0%, 100%": {
              transform: "translate(0, 0) rotate(0deg)",
            },
            "50%": {
              transform: "translate(-30px, -30px) rotate(180deg)",
            },
          },
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "-20%",
          left: "-10%",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
          animation: "float 15s ease-in-out infinite reverse",
          "@keyframes float": {
            "0%, 100%": {
              transform: "translate(0, 0) rotate(0deg)",
            },
            "50%": {
              transform: "translate(30px, 30px) rotate(-180deg)",
            },
          },
        }}
      />
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mb: 6,
            flexDirection: "column",
            gap: 2,
            textAlign: "center",
          }}
        >
          <AnimatedContainer
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Box>
              <Typography
                fontWeight="bold"
                sx={{
                  fontSize: {
                    xs: "1.25rem",
                    sm: "1.60rem",
                    md: "2.65rem",
                    lg: "2.75rem",
                  },
                  lineHeight: 1.3,
                  mb: 2,
                  color: "white",
                  letterSpacing: { xs: "0.01em", md: "0.02em" },
                  textShadow: "0 2px 10px rgba(0,0,0,0.2)",
                }}
              >
                {t("subscription-view-title", "My Subscription")}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  fontSize: { xs: "1rem", sm: "1.125rem", md: "1.25rem" },
                  lineHeight: 1.7,
                  color: "rgba(255, 255, 255, 0.9)",
                  fontWeight: 400,
                }}
              >
                {t(
                  "subscription-view-subtitle",
                  "Manage your subscription and billing",
                )}
              </Typography>
            </Box>
          </AnimatedContainer>
        </Box>

        {/* Active Subscriptions */}
        {activeSubscriptions.length > 0 && (
          <Box
            sx={{
              mb: 6,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{
                mb: 3,
                textAlign: "center",
                color: "white",
                textShadow: "0 2px 10px rgba(0,0,0,0.2)",
              }}
            >
              {t("subscription-current-section", "Current subscription")}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 4,
                justifyContent: "center",
                width: "100%",
              }}
            >
              {activeSubscriptions.map((subscription) => {
                let planName = "Standard plan";
                let features: Array<{ name: string; included: boolean }> = [];

                if (subscription.priceAmount === 0) {
                  planName = "Free tier";
                  features = [
                    { name: "Product Management", included: true },
                    { name: "Item Level Tracking", included: false },
                    { name: "QR Code Scanning", included: false },
                    { name: "Basic Reporting", included: true },
                    { name: "Advanced Analytics", included: false },
                    { name: "Multi-Store Support", included: false },
                  ];
                } else if (subscription.priceAmount === 25000) {
                  planName = "Standard plan";
                  features = [
                    { name: "Product Management", included: true },
                    { name: "Item Level Tracking", included: true },
                    { name: "QR Code Scanning", included: false },
                    { name: "Basic Reporting", included: true },
                    { name: "Advanced Analytics", included: false },
                    { name: "Multi-Store Support", included: true },
                  ];
                } else if (subscription.priceAmount === 30000) {
                  planName = "Premium plan";
                  features = [
                    { name: "Product Management", included: true },
                    { name: "Item Level Tracking", included: true },
                    { name: "QR Code Scanning", included: true },
                    { name: "Basic Reporting", included: true },
                    { name: "Advanced Analytics", included: true },
                    { name: "Multi-Store Support", included: true },
                  ];
                }

                const isPrimary =
                  subscription.priceAmount === 25000 &&
                  subscription.status === "ACTIVE";

                return (
                  <Box
                    key={subscription.subscriptionId}
                    sx={{
                      display: "flex",
                      width: {
                        xs: "100%",
                        sm: "calc(50% - 16px)",
                        lg: "calc(33.333% - 22px)",
                      },
                      maxWidth: { xs: "100%", sm: "none", lg: "400px" },
                    }}
                  >
                    <SubscriptionCard
                      subscription={subscription}
                      planName={planName}
                      isPrimary={isPrimary}
                      features={features}
                      onCancel={(sub) => {
                        console.log("Cancel subscription:", sub.subscriptionId);
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Past Subscriptions */}
        {pastSubscriptions.length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{
                mb: 3,
                textAlign: "center",
                color: "white",
                textShadow: "0 2px 10px rgba(0,0,0,0.2)",
              }}
            >
              {t("subscription-previous-section", "Previous subscriptions")}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 4,
                justifyContent: "center",
                width: "100%",
              }}
            >
              {pastSubscriptions.map((subscription) => {
                let planName = "Standard plan";
                let features: Array<{ name: string; included: boolean }> = [];

                if (subscription.priceAmount === 0) {
                  planName = "Free tier";
                  features = [
                    { name: "Product Management", included: true },
                    { name: "Item Level Tracking", included: false },
                    { name: "QR Code Scanning", included: false },
                    { name: "Basic Reporting", included: true },
                    { name: "Advanced Analytics", included: false },
                    { name: "Multi-Store Support", included: false },
                  ];
                } else if (subscription.priceAmount === 25000) {
                  planName = "Standard plan";
                  features = [
                    { name: "Product Management", included: true },
                    { name: "Item Level Tracking", included: true },
                    { name: "QR Code Scanning", included: false },
                    { name: "Basic Reporting", included: true },
                    { name: "Advanced Analytics", included: false },
                    { name: "Multi-Store Support", included: true },
                  ];
                } else if (subscription.priceAmount === 30000) {
                  planName = "Premium plan";
                  features = [
                    { name: "Product Management", included: true },
                    { name: "Item Level Tracking", included: true },
                    { name: "QR Code Scanning", included: true },
                    { name: "Basic Reporting", included: true },
                    { name: "Advanced Analytics", included: true },
                    { name: "Multi-Store Support", included: true },
                  ];
                }

                return (
                  <Box
                    key={subscription.subscriptionId}
                    sx={{
                      display: "flex",
                      width: {
                        xs: "100%",
                        sm: "calc(50% - 16px)",
                        lg: "calc(33.333% - 22px)",
                      },
                      maxWidth: { xs: "100%", sm: "none", lg: "400px" },
                    }}
                  >
                    <SubscriptionCard
                      subscription={subscription}
                      planName={planName}
                      features={features}
                    />
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* No Subscriptions */}
        {activeSubscriptions.length === 0 && pastSubscriptions.length === 0 && (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              bgcolor: "background.paper",
              borderRadius: 3,
              boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
              mb: 6,
            }}
          >
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
              {t("subscription-empty-title", "No subscriptions")}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              {t(
                "subscription-empty-description",
                "Subscribe to a plan to unlock all features",
              )}
            </Typography>
            <Button
              variant="contained"
              onClick={() =>
                navigate(localizedPath(ROUTE_PLANS, language, defaultLang))
              }
              sx={{
                backgroundColor: BRAND_COLOR,
                "&:hover": {
                  backgroundColor: BRAND_HOVER,
                },
                py: 1.5,
                px: 4,
                borderRadius: 2,
                fontWeight: "bold",
              }}
            >
              {t("subscription-browse-plans-button", "Browse plans")}
            </Button>
          </Box>
        )}
      </Container>

      {/* Subscribe Modal */}
      <SubscribeModal
        open={openSubscribeModal}
        onClose={() => setOpenSubscribeModal(false)}
        onSuccess={() =>
          getSubscriptionListMutation.mutateAsync({}).catch(() => {})
        }
      />
    </Box>
  );
};

export default SubscriptionView;
