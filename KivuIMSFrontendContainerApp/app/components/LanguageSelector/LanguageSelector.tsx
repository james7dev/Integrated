import React, { useContext } from "react";
import { Box, InputAdornment, MenuItem, Select } from "@mui/material";
import PublicIcon from "@mui/icons-material/Public";
import {
  KivuI18nContext,
  LANGUAGE_MAP,
  LOCALE,
  SUPPORTED_LOCALE
} from "@kivunova/kivufrontendcommon";

const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useContext(KivuI18nContext);

  if (!language || !setLanguage) return null;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        minWidth: "120px",
        zIndex: 10
      }}
    >
      <Select
        value={language}
        onChange={(e) => setLanguage(e.target.value as LOCALE)}
        variant="outlined"
        size="small"
        sx={{
          fontSize: "small",
          bgcolor: "background.paper",
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center"
          },
          "& .MuiOutlinedInput-notchedOutline": {
            border: "none"
          }
        }}
        startAdornment={
          <InputAdornment position="start">
            <PublicIcon fontSize="small" sx={{ color: "#a78bfa" }} />
          </InputAdornment>
        }
      >
        {Object.entries(LANGUAGE_MAP)
          .filter(([code]) => SUPPORTED_LOCALE.includes(code as LOCALE))
          .map(([code, label]) => (
            <MenuItem key={code} value={code} style={{ fontSize: "small" }}>
              {label}
            </MenuItem>
          ))}
      </Select>
    </Box>
  );
};

export default LanguageSelector;
