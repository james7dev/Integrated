import React, { useEffect, useMemo } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { motion } from "framer-motion";
import { useDashboardData } from "../../hooks/api/useDashboardData";
import DashboardHeader from "./DashboardHeader";
import SalesVsInventoryChart from "./charts/SalesVsInventoryChart";
import ProductItemsByStateBarChart from "./charts/ProductItemsByStateBarChart";
import DistributionPieChart from "./charts/DistributionPieChart";
import DashboardSectionAccordion from "./DashboardSectionAccordion";
import useMediaQuery from "@mui/material/useMediaQuery";
import MetricLedger from "../common/MetricLedger/MetricLedger";
import MetricCard from "../common/MetricLedger/MetricCard";
import CommonLoader from "../common/CommonLoader/CommonLoader";
import { getMetricPeriodLabel } from "./utils/metricsUtils";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/store";
import {
  setDashboardStoreId,
  setMetricTimeRange
} from "../../store/slices/dashboardSlice";
import { MetricTimeRange } from "./types/dashboardTypes";
import { UserRole } from "../Profile/enums/profileEnums";
import { useGetCompanyStores } from "../../hooks/api/useStore";
import { captureSentryException } from "@kivunova/kivufrontendcommon";

const chartVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.1 + i * 0.08,
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  })
};

const DashboardPage: React.FC = () => {
  const dispatch = useDispatch();
  const userDetails = useSelector((state: RootState) => state.user.userDetails);
  const storeList = useSelector((state: RootState) => state.store.storeList);
  const dashboardStoreId = useSelector(
    (state: RootState) => state.dashboard.dashboardStoreId
  );
  const isCompanyAdmin =
    String(userDetails?.role ?? "").trim() === UserRole.COMPANY_ADMIN;
  /** Company admin picked one store in the header filter — analytics below should be store-scoped where APIs support it. */
  const companyAdminStoreFilterActive =
    isCompanyAdmin && Boolean(dashboardStoreId?.trim());
  const getCompanyStores = useGetCompanyStores();

  useEffect(() => {
    if (!isCompanyAdmin || !userDetails?.companyId) return;
    (async () => {
      try {
        await getCompanyStores.mutateAsync({
          companyId: userDetails.companyId
        });
      } catch (e) {
        captureSentryException(
          "DashboardPage: failed to load stores for filter",
          e,
          userDetails?.id,
          userDetails?.companyId,
          userDetails?.storeId
        );
      }
    })();
  }, [isCompanyAdmin, userDetails?.companyId]);

  const storeFilterOptions = useMemo(
    () =>
      (storeList ?? []).map((s) => ({
        id: s.id,
        name: s.name
      })),
    [storeList]
  );

  const { data, isLoading, error } = useDashboardData();
  const {
    kpis = [],
    subscriptionKpis = [],
    storeKpis = [],
    supplierKpis = [],
    customerKpis = [],
    employeeKpis = [],
    productKpis = [],
    categoryKpis = [],
    movement = [],
    employeesByStatus = [],
    employeesByRole = [],
    storesByStatus = [],
    suppliersByStatus = [],
    customersByType = [],
    productsByStatus = [],
    categoriesByStatus = [],
    salesAndInventoryTrend = []
  } = data ?? {};
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));

  const metricTimeRangeFromState = useSelector(
    (state: RootState) => state.dashboard
  ).metricTimeRange;

  const metricTimeRange: MetricTimeRange = useMemo(
    () => ({
      startDate: new Date(metricTimeRangeFromState.startDate),
      endDate: new Date(metricTimeRangeFromState.endDate)
    }),
    [metricTimeRangeFromState.startDate, metricTimeRangeFromState.endDate]
  );

  const periodLabel = getMetricPeriodLabel(
    metricTimeRange.startDate,
    metricTimeRange.endDate
  );

  if (isLoading) {
    return <CommonLoader loadingMessage="Loading dashboard..." />;
  }

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 320,
          p: 3,
          textAlign: "center"
        }}
      >
        <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
          Unable to load your dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Please refresh the page or try again in a moment.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        width: "100%",
        maxWidth: 1200,
        mx: "auto",
        p: matchMD ? 2 : 3,
        pt: { xs: 2, sm: 3 },
        overflowX: "hidden",
        boxSizing: "border-box"
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5 }}>
            Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Overview of your business metrics
          </Typography>
        </Box>
        <DashboardHeader
          onRangeChange={(r) => dispatch(setMetricTimeRange(r))}
          metricRange={metricTimeRange}
          storeFilter={
            isCompanyAdmin && storeFilterOptions.length > 0
              ? {
                  stores: storeFilterOptions,
                  value: dashboardStoreId,
                  onChange: (id) => dispatch(setDashboardStoreId(id))
                }
              : undefined
          }
        />
      </motion.div>

      <MetricLedger kpis={kpis} period={periodLabel} />

      <DashboardSectionAccordion title="Subscription" defaultExpanded={true}>
        <MetricLedger
          kpis={subscriptionKpis}
          period={periodLabel}
          columns={{ xs: 1, sm: 2, md: 3, lg: 3 }}
        />
      </DashboardSectionAccordion>

      {!companyAdminStoreFilterActive && (
        <DashboardSectionAccordion title="Stores">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)"
              },
              gap: 2,
              alignItems: "flex-start"
            }}
          >
            {storeKpis.slice(0, 1).map((kpi, i) => (
              <MetricCard
                key={kpi.id}
                kpiMetric={kpi}
                period={periodLabel}
                index={i}
              />
            ))}
            <DistributionPieChart
              title="Stores by status"
              data={storesByStatus}
              emptyMessage="No store status data"
            />
          </Box>
        </DashboardSectionAccordion>
      )}

      <DashboardSectionAccordion title="Employees">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)"
            },
            gap: 2,
            alignItems: "flex-start"
          }}
        >
          {employeeKpis.slice(0, 1).map((kpi, i) => (
            <MetricCard
              key={kpi.id}
              kpiMetric={kpi}
              period={periodLabel}
              index={i}
            />
          ))}
          <DistributionPieChart
            title="Employees by status"
            data={employeesByStatus}
            emptyMessage="No employee status data"
          />
          <DistributionPieChart
            title="Employees by role"
            data={employeesByRole}
            emptyMessage="No role data"
          />
        </Box>
      </DashboardSectionAccordion>

      <DashboardSectionAccordion title="Suppliers">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)"
            },
            gap: 2,
            alignItems: "flex-start"
          }}
        >
          {supplierKpis.slice(0, 1).map((kpi, i) => (
            <MetricCard
              key={kpi.id}
              kpiMetric={kpi}
              period={periodLabel}
              index={i}
            />
          ))}
          <DistributionPieChart
            title="Suppliers by status"
            data={suppliersByStatus}
            emptyMessage="No supplier status data"
          />
        </Box>
      </DashboardSectionAccordion>

      <DashboardSectionAccordion title="Customers">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)"
            },
            gap: 2,
            alignItems: "flex-start"
          }}
        >
          {(customerKpis.length >= 6
            ? [customerKpis[0], customerKpis[1], customerKpis[5]]
            : customerKpis.slice(0, 3)
          ).map((kpi, i) => (
            <MetricCard
              key={kpi.id}
              kpiMetric={kpi}
              period={periodLabel}
              index={i}
            />
          ))}
          <DistributionPieChart
            title="Customers by type"
            data={customersByType}
            emptyMessage="No customer type data"
          />
        </Box>
      </DashboardSectionAccordion>

      <DashboardSectionAccordion title="Products">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)"
            },
            gap: 2,
            alignItems: "flex-start"
          }}
        >
          {productKpis.slice(0, 2).map((kpi, i) => (
            <MetricCard
              key={kpi.id}
              kpiMetric={kpi}
              period={periodLabel}
              index={i}
            />
          ))}
          <DistributionPieChart
            title="Product items by state"
            data={movement.filter((d) => d.value > 0)}
            emptyMessage="No product item data"
          />
          <DistributionPieChart
            title="Products by status"
            data={productsByStatus}
            emptyMessage="No product status data"
          />
        </Box>
      </DashboardSectionAccordion>

      <DashboardSectionAccordion title="Categories">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)"
            },
            gap: 2,
            alignItems: "flex-start"
          }}
        >
          {categoryKpis.slice(0, 1).map((kpi, i) => (
            <MetricCard
              key={kpi.id}
              kpiMetric={kpi}
              period={periodLabel}
              index={i}
            />
          ))}
          <DistributionPieChart
            title="Categories by status"
            data={categoriesByStatus}
            emptyMessage="No category data"
          />
        </Box>
      </DashboardSectionAccordion>

      <DashboardSectionAccordion title="Sales &amp; inventory">
        <motion.div
          custom={0}
          variants={chartVariants}
          initial="hidden"
          animate="visible"
          style={{ width: "100%" }}
        >
          <SalesVsInventoryChart
            metricData={salesAndInventoryTrend}
            metricRange={metricTimeRange}
          />
        </motion.div>
      </DashboardSectionAccordion>

      <DashboardSectionAccordion title="Product items by state">
        <motion.div
          custom={1}
          variants={chartVariants}
          initial="hidden"
          animate="visible"
          style={{ width: "100%" }}
        >
          <ProductItemsByStateBarChart data={movement} />
        </motion.div>
      </DashboardSectionAccordion>
    </Box>
  );
};

export default DashboardPage;
