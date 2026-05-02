import React, { useContext, useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import type { RootState } from "../../store/store";
import { isKnownNonManagerRole } from "../../Utils/membershipRoleUtils";
import MembershipAccessDenied from "./MembershipAccessDenied";
import { useGetSubscriptionList } from "../../hooks/api/useSubscription";
import { KivuI18nContext, localizedPath } from "@kivunova/kivufrontendcommon";
import { ROUTE_SUBSCRIPTIONS } from "../../constants/routes";

interface MembershipRoleGateProps {
  children: React.ReactElement;
}

const MembershipRoleGate: React.FC<MembershipRoleGateProps> = ({
  children,
}) => {
  const role = useSelector((state: RootState) => state.user.userDetails?.role);
  const location = useLocation();
  const navigate = useNavigate();
  const getSubscriptionListMutation = useGetSubscriptionList();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};

  useEffect(() => {
    if (isKnownNonManagerRole(role)) {
      return;
    }

    const requiresBootstrapCheck =
      location.pathname.includes("/membership/plans") ||
      location.pathname.includes("/membership/order-summary");

    if (!requiresBootstrapCheck) {
      return;
    }

    getSubscriptionListMutation
      .mutateAsync({})
      .then((res) => {
        const list = res.listSubscriptions.subscriptionList ?? [];
        // Only block plans/checkout when already ACTIVE. PENDING users may return to
        // plans or order summary to change plan or complete payment.
        const hasActiveSubscription = list.some(
          (sub) => sub.status === "ACTIVE",
        );
        if (
          hasActiveSubscription &&
          !location.pathname.includes("/subscriptions")
        ) {
          navigate(localizedPath(ROUTE_SUBSCRIPTIONS, language, defaultLang), {
            replace: true,
          });
        }
      })
      .catch(() => {});
  }, [location.pathname, role, language, defaultLang]);

  // Do not hard-block when role is unavailable in the MFE store.
  // Block only when we have an explicit known non-manager role.
  if (isKnownNonManagerRole(role)) {
    return <MembershipAccessDenied />;
  }

  return children;
};

export default MembershipRoleGate;
