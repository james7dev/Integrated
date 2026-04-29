import React, { useContext, useState } from "react";
import {
  Avatar,
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import ProfileCard from "./ProfileCard";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ImsLogo } from "../../assets";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import {
  KivuI18nContext,
  localizedPath,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";
import {
  PAGE_PORTAL_COMPANY,
  PAGE_PORTAL_DASHBOARD,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import getSideBarMenuItems from "./constants/SidebarConfig";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { UserRole } from "../Profile/enums/profileEnums";
import { layout } from "../../theme/theme";

const drawerWidth = layout.sidebarWidth;
const listItemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.04,
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  })
};
const collapseVariants = {
  closed: { opacity: 0, height: 0 },
  open: {
    opacity: 1,
    height: "auto",
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

interface SideBarProps {
  setFlyOver?: (open: boolean) => void;
  /** Mobile: use temporary Drawer (slides in, overlays content, portals to body) */
  mobile?: boolean;
  open?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SideBarProps> = ({
  setFlyOver,
  mobile = false,
  open = true,
  onClose
}) => {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();
  const profileData = useSelector(
    (state: RootState) => state.profile.profileData
  );
  const userDetails = useSelector(
    (state: RootState) => state.user?.userDetails
  );
  const { t } = useKivunovaTranslation();
  /** Match PortalHomePage / profile hooks — avoid menu built from stale or half-hydrated profile only. */
  const sidebarRole =
    profileData?.role ?? userDetails?.role ?? UserRole.ANALYST;
  const SideBarMenuItems = getSideBarMenuItems(t, sidebarRole);

  const handleToggle = (menuKey: string) => {
    setOpenMenus((prev) => ({ ...prev, [menuKey]: !prev[menuKey] }));
  };
  const { language, defaultLang } = useContext(KivuI18nContext);

  const isSelected = (path: string): boolean => {
    // Normalize paths for comparison
    const normalizedPath = localizedPath(path, language, defaultLang);
    const currentPath = location.pathname;

    // Build the dashboard path for comparison
    const dashboardPath = `${PORTAL_PREFIX}/${PAGE_PORTAL_DASHBOARD}`;
    const normalizedDashboardPath = localizedPath(
      dashboardPath,
      language,
      defaultLang
    );

    // For dashboard, use exact match only
    const isDashboard = path === dashboardPath;
    if (isDashboard) {
      return currentPath === normalizedDashboardPath;
    }

    // Company page only — not company/stores (separate nav item)
    const companyPath = `${PORTAL_PREFIX}/${PAGE_PORTAL_COMPANY}`;
    if (path === companyPath) {
      return currentPath === localizedPath(companyPath, language, defaultLang);
    }

    // For other routes, check if current path starts with the normalized path
    // (e.g. product list path matches when viewing a product under the same segment)
    // Use path boundary check to avoid false positives (e.g., "portal" shouldn't match "portals")
    return (
      currentPath === normalizedPath ||
      currentPath.startsWith(`${normalizedPath}/`)
    );
  };

  const handleClickItem = (path?: string) => {
    if (path) {
      navigate(localizedPath(path, language, defaultLang));
      setFlyOver?.(false);
    }
  };

  return (
    <Drawer
      variant={mobile ? "temporary" : "permanent"}
      open={mobile ? open : true}
      onClose={mobile ? onClose : undefined}
      data-testid="sidebar-drawer"
      ModalProps={
        mobile
          ? {
              keepMounted: true,
              slotProps: {
                root: { sx: { zIndex: 2147483647 } }
              }
            }
          : undefined
      }
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        ...(mobile && {
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: drawerWidth,
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0,
            border: "none",
            boxShadow: "4px 0 24px rgba(0,0,0,0.15)"
          }
        }),
        ...(!mobile && {
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "none",
            border: "none",
            borderRadius: 0,
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0
          }
        }),
        "& .MuiDrawer-paper": {
          backgroundColor: layout.sidebarBg,
          color: "#fff",
          boxShadow: "4px 0 24px rgba(0,0,0,0.08)",
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        }
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          minHeight: 0,
          overflow: "hidden"
        }}
      >
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <Box
            sx={{
              p: 2,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexShrink: 0,
              "&:hover": { opacity: 0.95 }
            }}
          >
            <Avatar
              src={ImsLogo}
              sx={{ bgcolor: "white", width: 40, height: 40 }}
            />
            <Typography variant="body1" fontWeight={600} fontSize={15}>
              {t("welcome-back", "Welcome back")}
            </Typography>
          </Box>
        </Link>

        <Divider
          sx={{ borderColor: "rgba(255,255,255,0.12)", mx: 1.5, flexShrink: 0 }}
        />

        {/* Main Menu - scrollable on mobile */}
        <List
          sx={{
            py: 0.5,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden"
          }}
        >
          {SideBarMenuItems.map((item, index) => {
            const hasChildren =
              Array.isArray(item.items) && item.items.length > 0;
            const open = openMenus[item.testId] || false;

            return (
              <motion.div
                key={item.testId}
                custom={index}
                variants={listItemVariants}
                initial="hidden"
                animate="visible"
              >
                <ListItemButton
                  data-testid={item.testId}
                  onClick={() =>
                    hasChildren
                      ? handleToggle(item.testId)
                      : handleClickItem(item.path)
                  }
                  component={!hasChildren ? Link : "button"}
                  to={
                    !hasChildren
                      ? localizedPath(item.path, language, defaultLang)
                      : undefined
                  }
                  selected={isSelected(item.path)}
                  sx={{
                    color: "#fff",
                    borderRadius: 0,
                    borderTopLeftRadius: 0,
                    borderBottomLeftRadius: 0,
                    borderLeft: "3px solid transparent",
                    mb: 0,
                    "&.Mui-selected": {
                      backgroundColor: "rgba(255,255,255,0.12)",
                      borderLeftColor: "rgba(255,255,255,0.9)",
                      "&:hover": {
                        backgroundColor: "rgba(255,255,255,0.16)",
                        borderLeftColor: "#fff"
                      }
                    },
                    "&:hover:not(.Mui-selected)": {
                      backgroundColor: "rgba(255,255,255,0.08)"
                    },
                    width: "100%",
                    transition:
                      "background-color 0.2s ease, border-color 0.2s ease"
                  }}
                >
                  <ListItemIcon sx={{ color: "#fff", minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}
                  />
                  {hasChildren && (open ? <ExpandLess /> : <ExpandMore />)}
                </ListItemButton>

                <AnimatePresence initial={false}>
                  {hasChildren && open && (
                    <motion.div
                      key={`collapse-${item.testId}`}
                      variants={collapseVariants}
                      initial="closed"
                      animate="open"
                      exit="closed"
                    >
                      <List
                        component="div"
                        disablePadding
                        sx={{ pl: 2, pr: 1 }}
                      >
                        {item?.items?.map((subItem) => (
                          <ListItemButton
                            key={subItem.testId}
                            data-testid={subItem.testId}
                            component={Link}
                            to={localizedPath(
                              subItem.path,
                              language,
                              defaultLang
                            )}
                            onClick={() => setFlyOver?.(false)}
                            selected={isSelected(subItem.path)}
                            sx={{
                              pl: 3,
                              py: 0.75,
                              borderRadius: 0,
                              borderTopLeftRadius: 0,
                              borderBottomLeftRadius: 0,
                              borderLeft: "3px solid transparent",
                              color: "#fff",
                              "&.Mui-selected": {
                                backgroundColor: "rgba(255,255,255,0.12)",
                                borderLeftColor: "rgba(255,255,255,0.9)",
                                "&:hover": {
                                  backgroundColor: "rgba(255,255,255,0.16)",
                                  borderLeftColor: "#fff"
                                }
                              },
                              "&:hover:not(.Mui-selected)": {
                                backgroundColor: "rgba(255,255,255,0.08)"
                              },
                              transition:
                                "background-color 0.2s ease, border-color 0.2s ease"
                            }}
                          >
                            <ListItemIcon sx={{ color: "#fff", minWidth: 32 }}>
                              {subItem.icon}
                            </ListItemIcon>
                            <ListItemText
                              primary={subItem.label}
                              primaryTypographyProps={{ fontSize: 13 }}
                            />
                          </ListItemButton>
                        ))}
                      </List>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </List>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", flexShrink: 0 }} />
        <ProfileCard />
      </Box>
    </Drawer>
  );
};

export default Sidebar;
