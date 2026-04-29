import React, { useEffect, useState } from "react";
import { Box, Button, Grid, Paper, Typography, useTheme } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import { setStoreDetails } from "../../../store/slices/storeSlice";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  API_RESPONSE_CODE,
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import UpdateStoreModal from "../UpdateStoreModal";
import DeleteStoreModal from "../DeleteStoreModal";
import UpdateStoreManagerModal from "../UpdateStoreManangerModal";
import NoStoreDetailFound from "../NoStoreDetailFound";
import { useGetEmployeeDetail } from "../../../hooks/api/useEmployee";
import { Employee } from "../../Employees/types/employees";
import { useGetStoreDetails } from "../../../hooks/api/useStore";
import { CompanyStore } from "../types/storeType";
import CommonLoader from "../../common/CommonLoader/CommonLoader";
import { UserRole } from "../../Profile/enums/profileEnums";

interface Props {
  storeId: string;
}

const StoreDetailsTab: React.FC<Props> = ({ storeId }) => {
  const theme = useTheme();
  const matchMD = useMediaQuery(theme.breakpoints.down("md"));
  const { t } = useKivunovaTranslation();

  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openUpdateManager, setOpenUpdateManager] = useState(false);
  const [storeManager, setStoreManager] = useState<Employee | null>(null);
  const [awaitingStoreDetails, setAwaitingStoreDetails] = useState(true);

  const dispatch = useDispatch();
  const storeDetailsRedux = useSelector(
    (state: RootState) => state.store.storeDetails
  );
  const userDetails = useSelector((state: RootState) => state.user.userDetails);

  const userRole = userDetails?.role;
  const canEditStore =
    userRole === UserRole.COMPANY_ADMIN || userRole === UserRole.STORE_ADMIN;
  const canUpdateManager = userRole === UserRole.COMPANY_ADMIN;
  const canDeleteStore = userRole === UserRole.COMPANY_ADMIN;

  const getStoreDetailsMutation = useGetStoreDetails();

  const storeDetail =
    storeDetailsRedux?.id === storeId ? storeDetailsRedux : null;

  const currentStoreManagerId = storeDetail?.managerId;

  const getManagerDetailMutation = useGetEmployeeDetail();

  useEffect(() => {
    let active = true;
    setAwaitingStoreDetails(true);
    getStoreDetailsMutation.reset();
    getStoreDetailsMutation
      .mutateAsync({ storeId })
      .then((response) => {
        if (!active) return;
        const { code, store } = response.getStoreDetails;
        if (code === API_RESPONSE_CODE.OK && store && store.id === storeId) {
          dispatch(setStoreDetails(store as CompanyStore));
        }
      })
      .catch((err) => {
        console.error("Failed to fetch store details", err);
      })
      .finally(() => {
        if (active) setAwaitingStoreDetails(false);
      });
    return () => {
      active = false;
    };
  }, [storeId]);

  useEffect(() => {
    (async () => {
      try {
        if (currentStoreManagerId) {
          const storeManagerRes = await getManagerDetailMutation.mutateAsync({
            userId: currentStoreManagerId
          });
          setStoreManager(storeManagerRes.getUser.user);
        } else {
          setStoreManager(null);
        }
      } catch (e) {
        console.error("Failed to fetch employee details", e);
      }
    })();
  }, [currentStoreManagerId]);

  if (getStoreDetailsMutation.isPending || awaitingStoreDetails) {
    return (
      <CommonLoader
        loadingMessage={t("store-fetching-details", "Loading store...")}
      />
    );
  }

  if (!storeDetail) {
    return <NoStoreDetailFound />;
  }

  const managerDisplayValue = storeManager
    ? `${storeManager.firstName} ${storeManager.lastName}`
    : "No manager assigned";

  const fields = [
    ["Store ID", storeDetail.id],
    ["Store Name", storeDetail.name],
    ["Store Manager", managerDisplayValue],
    ["Status", storeDetail.status],
    ["Email", storeDetail.contactEmail],
    ["Phone", storeDetail.contactPhone],
    ["Country", storeDetail.address?.country],
    ["Province", storeDetail.address?.province],
    ["District", storeDetail.address?.district],
    ["Sector", storeDetail.address?.sector],
    ["Cell", storeDetail.address?.cell],
    ["Village", storeDetail.address?.village],
    ["Street Address", storeDetail.address?.streetAddress]
  ];

  return (
    <Box>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        flexDirection={matchMD ? "column" : "row"}
        alignItems="center"
        mb={3}
      >
        <Typography variant="h6" fontWeight="bold">
          {storeDetail.name}
        </Typography>

        <Box display="flex" gap={2} mt={matchMD ? 2 : 0}>
          {canUpdateManager && (
            <Button
              startIcon={<PersonOutlineOutlinedIcon />}
              onClick={() => setOpenUpdateManager(true)}
              sx={{
                color: BRAND_COLOR,
                textTransform: "none",
                "&:hover": { backgroundColor: BRAND_HOVER, color: "white" }
              }}
            >
              Update Manager
            </Button>
          )}

          {canEditStore && (
            <Button
              startIcon={<EditOutlinedIcon />}
              onClick={() => setOpenEdit(true)}
              sx={{
                color: BRAND_COLOR,
                textTransform: "none",
                "&:hover": { backgroundColor: BRAND_HOVER, color: "white" }
              }}
            >
              Edit
            </Button>
          )}

          {canDeleteStore && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlineOutlinedIcon />}
              onClick={() => setOpenDelete(true)}
              sx={{ textTransform: "none" }}
            >
              Delete
            </Button>
          )}
        </Box>
      </Box>

      <Paper elevation={1}>
        <Grid container>
          {fields.map(([label, value]) => (
            <Grid key={label} sx={{ width: "100%", display: "flex" }}>
              <Box sx={{ flex: 1, p: 1.5 }}>
                <Typography fontWeight={600}>{label}</Typography>
              </Box>
              <Box sx={{ flex: 2, p: 1.5 }}>
                <Typography
                  sx={{
                    color:
                      label === "Store Manager" &&
                      value === "No manager assigned"
                        ? "text.secondary"
                        : "text.primary",
                    fontStyle:
                      label === "Store Manager" &&
                      value === "No manager assigned"
                        ? "italic"
                        : "normal"
                  }}
                >
                  {value ?? "-"}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <UpdateStoreModal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        store={storeDetail}
      />
      <DeleteStoreModal
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        store={storeDetail}
      />
      <UpdateStoreManagerModal
        open={openUpdateManager}
        onClose={() => setOpenUpdateManager(false)}
        storeId={storeDetail.id}
        currentManagerId={storeDetail?.managerId}
      />
    </Box>
  );
};

export default StoreDetailsTab;
