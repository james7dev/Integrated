import React, { useContext, useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Chip,
  Stack,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { Subscription } from "../../Graphql/types/subscription";
import SubscribeModal from "./SubscribeModal";
import CancelSubscriptionModal from "./CancelSubscriptionModal";
import { getSubscriptionDetailPath } from "../../constants/routes";
import { useGetSubscriptionList } from "../../hooks/api/useSubscription";
import type { RootState } from "../../store/store";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";

const SubscriptionList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useKivunovaTranslation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const { subscriptionList } = useSelector(
    (state: RootState) => state.subscriptions,
  );
  const [openSubscribeModal, setOpenSubscribeModal] = useState(false);
  const [openCancelModal, setOpenCancelModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));

  const [search, setSearch] = useState("");

  const getSubscriptionListMutation = useGetSubscriptionList();

  useEffect(() => {
    getSubscriptionListMutation.mutateAsync({}).catch(() => {});
  }, []);

  const filteredList = useMemo(() => {
    if (!search.trim()) return subscriptionList;
    return subscriptionList.filter((sub) =>
      Object.values(sub).join(" ").toLowerCase().includes(search.toLowerCase()),
    );
  }, [subscriptionList, search]);

  const getStatusColor = (
    status: string,
  ):
    | "default"
    | "primary"
    | "secondary"
    | "error"
    | "info"
    | "success"
    | "warning" => {
    switch (status) {
      case "ACTIVE":
        return "success";
      case "PAST_DUE":
        return "warning";
      case "EXPIRED":
        return "error";
      case "CANCELLED":
        return "default";
      default:
        return "default";
    }
  };

  const handleCancel = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setOpenCancelModal(true);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        color: "black",
        mt: 1,
      }}
    >
      <Box gap={4} flexDirection="column" display="flex">
        {/* Toolbar Section */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
          gap={2}
          flexDirection={matchMD ? "column" : "row"}
        >
          <Typography
            variant="h5"
            fontWeight="bold"
            textAlign={matchMD ? "center" : "left"}
            color="textPrimary"
          >
            {t("subscription-list-title", "My Subscriptions")}
          </Typography>

          <Box
            display="flex"
            alignItems="center"
            gap={2}
            flexDirection={matchMD ? "column" : "row"}
            width={matchMD ? "100%" : "auto"}
          >
            <TextField
              placeholder={t(
                "subscription-search-placeholder",
                "Search subscriptions...",
              )}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ width: matchMD ? "100%" : "300px" }}
            />
            <Button
              variant="contained"
              onClick={() => setOpenSubscribeModal(true)}
              sx={{
                backgroundColor: BRAND_COLOR,
                "&:hover": {
                  backgroundColor: BRAND_HOVER,
                },
              }}
            >
              {t("subscription-subscribe-button", "Subscribe to Plan")}
            </Button>
          </Box>
        </Box>

        {/* Table Section */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t("subscription-col-plan", "Plan")}</TableCell>
                <TableCell>{t("subscription-col-status", "Status")}</TableCell>
                <TableCell>{t("subscription-col-amount", "Amount")}</TableCell>
                <TableCell>
                  {t("subscription-col-start-date", "Start Date")}
                </TableCell>
                <TableCell>
                  {t("subscription-col-end-date", "End Date")}
                </TableCell>
                <TableCell>
                  {t("subscription-col-next-billing", "Next Billing")}
                </TableCell>
                <TableCell align="right">
                  {t("subscription-col-actions", "Actions")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      {t("subscription-empty", "No subscriptions found")}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredList.map((subscription) => (
                  <TableRow key={subscription.subscriptionId} hover>
                    <TableCell>
                      <Typography fontWeight="medium">
                        {subscription.planName || subscription.planId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={subscription.status}
                        color={getStatusColor(subscription.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {subscription.priceAmount != null
                        ? `${subscription.priceCurrency ?? ""} ${subscription.priceAmount.toFixed(2)}`
                        : t("subscription-trial", "Trial")}
                    </TableCell>
                    <TableCell>
                      {subscription.subscriptionStartsAt
                        ? new Date(
                            subscription.subscriptionStartsAt,
                          ).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell>
                      {subscription.subscriptionEndsAt
                        ? new Date(
                            subscription.subscriptionEndsAt,
                          ).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell>
                      {subscription.nextBillingAt
                        ? new Date(
                            subscription.nextBillingAt,
                          ).toLocaleDateString()
                        : t("subscription-na", "N/A")}
                    </TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={1}
                        justifyContent="flex-end"
                      >
                        {subscription.status === "ACTIVE" &&
                          !subscription.cancelAtPeriodEnd && (
                            <Button
                              size="small"
                              color="error"
                              onClick={() => handleCancel(subscription)}
                            >
                              {t("subscription-cancel-action", "Cancel")}
                            </Button>
                          )}
                        <Button
                          size="small"
                          onClick={() =>
                            navigate(
                              localizedPath(
                                getSubscriptionDetailPath(
                                  subscription.subscriptionId,
                                ),
                                language,
                                defaultLang,
                              ),
                            )
                          }
                        >
                          {t("subscription-view-action", "View")}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Modals */}
      <SubscribeModal
        open={openSubscribeModal}
        onClose={() => setOpenSubscribeModal(false)}
        onSuccess={() =>
          getSubscriptionListMutation.mutateAsync({}).catch(() => {})
        }
      />
      {selectedSubscription && (
        <CancelSubscriptionModal
          open={openCancelModal}
          onClose={() => {
            setOpenCancelModal(false);
            setSelectedSubscription(null);
          }}
          subscription={selectedSubscription}
          onSuccess={() =>
            getSubscriptionListMutation.mutateAsync({}).catch(() => {})
          }
        />
      )}
    </Box>
  );
};

export default SubscriptionList;
