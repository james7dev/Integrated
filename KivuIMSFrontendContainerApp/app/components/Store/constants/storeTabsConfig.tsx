import React from "react";
import { Card } from "@mui/material";

import { ProfileTabConfig } from "../../Profile/types/profileTypes";
import StoreDetailsTab from "../tabs/StoreDetailsTab";
import StoreEmployeesTab from "../tabs/StoreEmployeesTab";
import StoreCustomersTab from "../tabs/StoreCustomersTab";
import StoreSuppliersTab from "../tabs/StoreSuppliersTab";

export const StoreTabsConfig = (storeId: string): ProfileTabConfig[] => {
  return [
    {
      id: 0,
      labelKey: "store-details-tab",
      defaultLabel: "Details",
      ariaControls: "store-details-tabpanel-0",
      content: (
        <Card
          sx={{
            borderRadius: 3,
            p: { xs: 2, sm: 3 },
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
          }}
        >
          <StoreDetailsTab storeId={storeId} />
        </Card>
      )
    },
    {
      id: 1,
      labelKey: "store-employees-tab",
      defaultLabel: "Employees",
      ariaControls: "store-employees-tabpanel-1",
      content: (
        <Card
          sx={{
            borderRadius: 3,
            p: { xs: 2, sm: 3 },
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
          }}
        >
          <StoreEmployeesTab storeId={storeId} />
        </Card>
      )
    },
    {
      id: 2,
      labelKey: "store-customers-tab",
      defaultLabel: "Customers",
      ariaControls: "store-customers-tabpanel-2",
      content: (
        <Card
          sx={{
            borderRadius: 3,
            p: { xs: 2, sm: 3 },
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
          }}
        >
          <StoreCustomersTab storeId={storeId} />
        </Card>
      )
    },
    {
      id: 3,
      labelKey: "store-suppliers-tab",
      defaultLabel: "Suppliers",
      ariaControls: "store-suppliers-tabpanel-3",
      content: (
        <Card
          sx={{
            borderRadius: 3,
            p: { xs: 2, sm: 3 },
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
          }}
        >
          <StoreSuppliersTab storeId={storeId} />
        </Card>
      )
    }
  ];
};
