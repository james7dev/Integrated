import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  listPaymentsQuery,
  getPaymentQuery,
  createMembershipPaymentMutation,
  createIremboInvoiceMutation,
  reconcileIremboPaymentMutation,
  initiateIremboMobileMoneyMutation,
} from "../../Graphql/querries/paymentQuery";
import {
  ListPaymentsResponse,
  GetPaymentResponse,
  ListPaymentsInput,
  GetPaymentInput,
  CreateMembershipPaymentResponse,
  CreateMembershipPaymentInput,
  CreateIremboInvoiceGraphqlResponse,
  CreateIremboInvoiceInput,
  ReconcileIremboPaymentResponse,
  ReconcileIremboPaymentInput,
  InitiateIremboMobileMoneyResponse,
  InitiateIremboMobileMoneyInput,
} from "../../Graphql/types/payment";

export const useGetPaymentList = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<ListPaymentsResponse, Error, ListPaymentsInput>({
    mutationKey: ["listPayments"],
    mutationFn: (input) => fetchGraphQL(listPaymentsQuery, { input }, setAlert),
  });
};

export const useGetPaymentDetail = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<GetPaymentResponse, Error, GetPaymentInput>({
    mutationKey: ["getPayment"],
    mutationFn: (input) => fetchGraphQL(getPaymentQuery, { input }, setAlert),
  });
};

export const useCreateMembershipPayment = () => {
  const { setAlert } = useContext(AlertBannerContext);
  return useMutation<
    CreateMembershipPaymentResponse,
    Error,
    CreateMembershipPaymentInput
  >({
    mutationKey: ["createMembershipPayment"],
    mutationFn: (input) =>
      fetchGraphQL(createMembershipPaymentMutation, { input }, setAlert),
  });
};

export const useCreateIremboInvoice = () => {
  const { setAlert } = useContext(AlertBannerContext);
  return useMutation<
    CreateIremboInvoiceGraphqlResponse,
    Error,
    CreateIremboInvoiceInput
  >({
    mutationKey: ["createIremboInvoice"],
    mutationFn: (input) =>
      fetchGraphQL(createIremboInvoiceMutation, { input }, setAlert),
  });
};

export const useReconcileIremboPayment = () => {
  const { setAlert } = useContext(AlertBannerContext);
  return useMutation<
    ReconcileIremboPaymentResponse,
    Error,
    ReconcileIremboPaymentInput
  >({
    mutationKey: ["reconcileIremboPayment"],
    mutationFn: (input) =>
      fetchGraphQL(reconcileIremboPaymentMutation, { input }, setAlert),
  });
};

export const useInitiateIremboMobileMoney = () => {
  const { setAlert } = useContext(AlertBannerContext);
  return useMutation<
    InitiateIremboMobileMoneyResponse,
    Error,
    InitiateIremboMobileMoneyInput
  >({
    mutationKey: ["initiateIremboMobileMoney"],
    mutationFn: (input) =>
      fetchGraphQL(initiateIremboMobileMoneyMutation, { input }, setAlert),
  });
};

/** Poll payment status after Irembo checkout until COMPLETED / FAILED or disabled. */
export const usePollMembershipPayment = (
  paymentId: string | undefined,
  enabled: boolean,
) => {
  const { setAlert } = useContext(AlertBannerContext);
  return useQuery({
    queryKey: ["membershipPaymentStatus", paymentId],
    enabled: Boolean(enabled && paymentId),
    queryFn: () =>
      fetchGraphQL<GetPaymentResponse, { input: { paymentId: string } }>(
        getPaymentQuery,
        { input: { paymentId: paymentId! } },
        setAlert,
      ),
    refetchInterval: (query) => {
      const res = query.state.data?.getPayment;
      if (!res || res.code !== "OK") return false;
      const status = res.payment?.paymentStatus;
      if (status === "COMPLETED" || status === "FAILED") return false;
      return 3000;
    },
  });
};
