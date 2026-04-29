import React, { useContext } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Button
} from "@mui/material";
import { motion } from "framer-motion";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import { useNavigate, useLocation } from "react-router-dom";
import {
  KivuI18nContext,
  localizedPath,
  PAGE_PORTAL_DASHBOARD,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import LanguageSelector from "../LanguageSelector/LanguageSelector";
import CustomProgressBar from "../common/CustomProgressBar/CustomProgressBar";
import AlertBannerText from "../common/AlertBanner/AlertBanner";

interface TopbarProps {
  isAuthFlow?: boolean;
  openFlyOver?: () => void;
  showMenuIcon?: boolean;
  isMembership?: boolean;
}

const Topbar: React.FC<TopbarProps> = ({
  isAuthFlow,
  openFlyOver,
  showMenuIcon,
  isMembership
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const pageTitle =
    location.pathname.split("/").filter(Boolean).pop() || "Home";
  const displayTitle = pageTitle === PAGE_PORTAL_DASHBOARD ? "Home" : pageTitle;

  const portalPath =
    language && defaultLang
      ? localizedPath(
          `${PORTAL_PREFIX}/${PAGE_PORTAL_DASHBOARD}`,
          language,
          defaultLang
        )
      : `${PORTAL_PREFIX}`;

  return (
    <AppBar
      position="relative"
      elevation={0}
      sx={{
        backgroundColor: "background.paper",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
        backdropFilter: "saturate(180%) blur(12px)",
        WebkitBackdropFilter: "saturate(180%) blur(12px)",
        // Capacitor / iOS notch & status bar — WebView is edge-to-edge; pad below system UI
        paddingTop: "env(safe-area-inset-top, 0px)"
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: isAuthFlow ? "end" : "space-between",
          minHeight: { xs: 56, sm: 64 },
          px: { xs: 1.5, sm: 2 }
        }}
      >
        {!isAuthFlow && isMembership && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Button
              startIcon={<DashboardIcon fontSize="small" />}
              onClick={() => navigate(portalPath)}
              size="small"
              sx={{
                color: "text.primary",
                textTransform: "none",
                fontWeight: 600,
                "&:hover": { backgroundColor: "action.hover" }
              }}
            >
              Back to portal
            </Button>
          </Box>
        )}
        {!isAuthFlow && !isMembership && (
          <>
            {!showMenuIcon ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <IconButton
                    onClick={() => navigate(-1)}
                    size="small"
                    sx={{
                      color: "text.primary",
                      "&:hover": { backgroundColor: "action.hover" }
                    }}
                  >
                    <ArrowBackIcon fontSize="small" />
                  </IconButton>
                </motion.div>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ textTransform: "capitalize", letterSpacing: "-0.01em" }}
                >
                  {displayTitle}
                </Typography>
              </Box>
            ) : (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <IconButton
                  edge="start"
                  color="inherit"
                  aria-label="menu"
                  sx={{ mr: 1 }}
                  onClick={() => openFlyOver?.()}
                >
                  <MenuIcon />
                </IconButton>
              </motion.div>
            )}
          </>
        )}
        <LanguageSelector />
      </Toolbar>
      <CustomProgressBar />
      <Box>
        <AlertBannerText />
      </Box>
    </AppBar>
  );
};

export default Topbar;
