import AppProviders from "./AppProviders";
import React from "react";
import RemoteEntry from "./RemoteEntry";
import ErrorBoundary from "./ErrorBoundary/ErrorBoundary";

const MembershipManagementMFE = () => {
  return (
    <ErrorBoundary>
      <AppProviders>
        <RemoteEntry />
      </AppProviders>
    </ErrorBoundary>
  );
};

export default MembershipManagementMFE;
