import React from "react";
import FilterListIcon from "@mui/icons-material/FilterList";
import AddIcon from "@mui/icons-material/Add";
import AppButton from "../common/AppButton";

export const FilterButton = () => (
  <AppButton variant="secondary" startIcon={<FilterListIcon />}>
    Filters
  </AppButton>
);

export const AddMetricButton = () => (
  <AppButton variant="secondary" startIcon={<AddIcon />}>
    Add Metric
  </AppButton>
);
