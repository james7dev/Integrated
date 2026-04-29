import React, { useEffect, useState, useMemo, useContext } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Paper,
  Button,
  TextField,
  Stack,
  TableSortLabel,
  useTheme,
  Chip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { Plan } from "../../Graphql/types/plan";
import AddPlanModal from "./AddPlanModal";
import EditPlanModal from "./EditPlanModal";
import NoPlanFound from "./NoPlanFound";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useGetPlanList } from "../../hooks/api/usePlan";
import { getPlanDetailPath } from "../../constants/routes";
import type { RootState } from "../../store/store";

type Order = "asc" | "desc";

const PlanList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useKivunovaTranslation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const { planList } = useSelector((state: RootState) => state.plans);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));

  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<Order>("asc");
  const [orderBy, setOrderBy] = useState<keyof Plan>("name");

  const getPlanListMutation = useGetPlanList();

  useEffect(() => {
    getPlanListMutation.mutateAsync({ activeOnly: false }).catch(() => {});
  }, []);

  const filteredList = useMemo(() => {
    if (!search.trim()) return planList;
    return planList.filter((plan) =>
      Object.values(plan)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [planList, search]);

  const sortedList = useMemo(() => {
    return [...filteredList].sort((a, b) => {
      const aValue = a[orderBy] ?? "";
      const bValue = b[orderBy] ?? "";
      return order === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [filteredList, order, orderBy]);

  const handleSort = (property: keyof Plan) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleEdit = (plan: Plan) => {
    setSelectedPlan(plan);
    setOpenEditModal(true);
  };

  if (!planList.length) {
    return (
      <>
        <NoPlanFound onAddClick={() => setOpenAddModal(true)} />
        <AddPlanModal
          open={openAddModal}
          onClose={() => setOpenAddModal(false)}
        />
      </>
    );
  }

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
            data-testid="plan-list-title"
          >
            {t("plan-list-title", "Subscription Plans")}
          </Typography>

          <Box
            display="flex"
            alignItems="center"
            gap={2}
            flexDirection={matchMD ? "column" : "row"}
            width={matchMD ? "100%" : "auto"}
          >
            <TextField
              placeholder={t("plan-list-search-placeholder", "Search plans...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ width: matchMD ? "100%" : "300px" }}
              inputProps={{ "data-testid": "plan-search-input" }}
            />
            <Button
              variant="contained"
              onClick={() => setOpenAddModal(true)}
              data-testid="create-plan-button"
              sx={{
                backgroundColor: BRAND_COLOR,
                "&:hover": {
                  backgroundColor: BRAND_HOVER,
                },
              }}
            >
              {t("plan-list-create-plan", "Create Plan")}
            </Button>
          </Box>
        </Box>

        {/* Table Section */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === "name"}
                    direction={orderBy === "name" ? order : "asc"}
                    onClick={() => handleSort("name")}
                  >
                    {t("plan-list-column-name", "Plan Name")}
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  {t("plan-list-column-description", "Description")}
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === "isActive"}
                    direction={orderBy === "isActive" ? order : "asc"}
                    onClick={() => handleSort("isActive")}
                  >
                    {t("plan-list-column-status", "Status")}
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  {t("plan-list-column-created", "Created")}
                </TableCell>
                <TableCell align="right">
                  {t("plan-list-column-actions", "Actions")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedList.map((plan) => (
                <TableRow
                  key={plan.planId}
                  hover
                  data-testid={`plan-row-${plan.planId}`}
                >
                  <TableCell>
                    <Typography fontWeight="medium">{plan.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {plan.description ||
                        t("plan-list-no-description", "No description")}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={
                        plan.isActive
                          ? t("plan-list-status-active", "Active")
                          : t("plan-list-status-inactive", "Inactive")
                      }
                      color={plan.isActive ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {plan.createdAt
                        ? new Date(plan.createdAt).toLocaleDateString()
                        : "—"}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="flex-end"
                    >
                      <IconButton
                        size="small"
                        onClick={() => handleEdit(plan)}
                        sx={{ color: BRAND_COLOR }}
                        data-testid={`edit-plan-${plan.planId}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() =>
                          navigate(
                            localizedPath(
                              getPlanDetailPath(plan.planId),
                              language,
                              defaultLang,
                            ),
                          )
                        }
                        sx={{ color: BRAND_COLOR }}
                        data-testid={`view-plan-${plan.planId}`}
                      >
                        <VisibilityOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Modals */}
      <AddPlanModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onSuccess={() =>
          getPlanListMutation.mutateAsync({ activeOnly: false }).catch(() => {})
        }
      />
      {selectedPlan && (
        <EditPlanModal
          open={openEditModal}
          onClose={() => {
            setOpenEditModal(false);
            setSelectedPlan(null);
          }}
          plan={selectedPlan}
          onSuccess={() =>
            getPlanListMutation
              .mutateAsync({ activeOnly: false })
              .catch(() => {})
          }
        />
      )}
    </Box>
  );
};

export default PlanList;
