import AppProviders from "./AppProviders";
import React from "react";
import RemoteEntry from "./remoteEntry";

const OrderManagementMFE = () => {
  return (
    // Do not wrap with AlertBannerProvider — the shell provides it so success/error
    // banners from hooks appear in the host Topbar (see AppProviders `withAlertBanner`).
    <AppProviders>
      <RemoteEntry />
    </AppProviders>
  );
};

export default OrderManagementMFE;
