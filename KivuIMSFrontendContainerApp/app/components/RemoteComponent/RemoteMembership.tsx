import React from "react";
import { RemoteTenantConfig, TenantId } from "@kivunova/kivufrontendcommon";
import RemoteComponent from "./RemoteComponent";
import { MEMBERSHIP_MODULE } from "../../Enums/routes";
import Topbar from "../Navigation/Topbar";

/**
 * Loads the Membership MFE (membershipManagement module) from the Membership MFE remote.
 * Use this for standalone membership pages outside of AppShell.
 */
const RemoteMembership: React.FC = () => {
  const membershipTenant = RemoteTenantConfig.find(
    (t) => t.appName === TenantId.MEMBERSHIP_MFE
  );
  const membershipRoute = membershipTenant?.routes.find(
    (r) => r.module === MEMBERSHIP_MODULE
  );

  if (!membershipTenant?.remoteUrl || !membershipRoute) {
    return null;
  }

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        height: "auto"
      }}
    >
      <Topbar isMembership openFlyOver={() => undefined} showMenuIcon={false} />
      <RemoteComponent
        url={membershipTenant.remoteUrl}
        scope={membershipRoute.scope}
        module={membershipRoute.module}
      />
    </div>
  );
};

export default RemoteMembership;
