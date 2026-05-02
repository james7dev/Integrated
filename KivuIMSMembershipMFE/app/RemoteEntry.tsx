import React from "react";
import { Routes, Route } from "react-router-dom";
import {
  ROUTE_DEF_HOME,
  ROUTE_DEF_PLANS,
  ROUTE_DEF_SUBSCRIPTIONS,
  ROUTE_DEF_PAYMENTS,
  ROUTE_DEF_ORDER_SUMMARY,
  ROUTE_DEF_CHECKOUT,
  ROUTE_DEF_SUCCESS,
} from "./constants/routes";
import MembershipHome from "./components/Membership/MembershipHome";
import PlanListView from "./components/Plans/PlanListView";
import SubscriptionView from "./components/Subscriptions/SubscriptionView";
import PaymentList from "./components/Payments/PaymentList";
import OrderSummary from "./components/Checkout/OrderSummary";
import CheckoutOrchestrator from "./components/Checkout/CheckoutOrchestrator";
import SubscriptionSuccess from "./components/Checkout/SubscriptionSuccess";
import MembershipRoleGate from "./components/Membership/MembershipRoleGate";

/**
 * MembershipManagementMFE Remote Entry Point
 *
 * This component is exposed via Module Federation and handles all membership-related routes.
 * The Container mounts this at `/membership/*`, so we handle relative paths here.
 *
 * Route definitions are relative to the mount point.
 * Navigation uses absolute paths from constants/routes.ts
 */
const RemoteEntry = () => {
  return (
    <Routes>
      <Route path={ROUTE_DEF_HOME} element={<MembershipHome />} />
      <Route
        path={ROUTE_DEF_PLANS}
        element={
          <MembershipRoleGate>
            <PlanListView />
          </MembershipRoleGate>
        }
      />
      <Route
        path={ROUTE_DEF_SUBSCRIPTIONS}
        element={
          <MembershipRoleGate>
            <SubscriptionView />
          </MembershipRoleGate>
        }
      />
      <Route
        path={ROUTE_DEF_PAYMENTS}
        element={
          <MembershipRoleGate>
            <PaymentList />
          </MembershipRoleGate>
        }
      />
      <Route
        path={ROUTE_DEF_ORDER_SUMMARY}
        element={
          <MembershipRoleGate>
            <OrderSummary />
          </MembershipRoleGate>
        }
      />
      <Route
        path={ROUTE_DEF_CHECKOUT}
        element={
          <MembershipRoleGate>
            <CheckoutOrchestrator />
          </MembershipRoleGate>
        }
      />
      <Route
        path={ROUTE_DEF_SUCCESS}
        element={
          <MembershipRoleGate>
            <SubscriptionSuccess />
          </MembershipRoleGate>
        }
      />
    </Routes>
  );
};

export default RemoteEntry;
