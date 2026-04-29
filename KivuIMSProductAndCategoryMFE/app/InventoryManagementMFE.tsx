import AppProviders from "./AppProviders";
import React from "react";
import RemoteEntry from "./RemoteEntry";

const InventoryManagementMFE = () => {
  return (
    <AppProviders wrapWithAlertBanner={false}>
      <RemoteEntry />
    </AppProviders>
  );
};

export default InventoryManagementMFE;
