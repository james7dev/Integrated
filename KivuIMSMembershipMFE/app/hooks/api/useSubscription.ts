import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  listSubscriptionsQuery,
  getSubscriptionQuery,
  createSubscriptionMutation,
  cancelSubscriptionMutation,
} from "../../Graphql/querries/subscriptionQuery";
import {
  ListSubscriptionsResponse,
  GetSubscriptionResponse,
  CreateSubscriptionResponse,
  CancelSubscriptionResponse,
  ListSubscriptionsInput,
  GetSubscriptionInput,
  CreateSubscriptionInput,
  CancelSubscriptionInput,
} from "../../Graphql/types/subscription";
import { useDispatch } from "react-redux";
import {
  setSubscriptionList,
  setSubscriptionDetail,
} from "../../store/slices/subscriptionSlice";

export const useGetSubscriptionList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<ListSubscriptionsResponse, Error, ListSubscriptionsInput>({
    mutationKey: ["listSubscriptions"],
    mutationFn: (input) =>
      fetchGraphQL(listSubscriptionsQuery, { input }, setAlert),
    onSuccess: (response) => {
      dispatch(
        setSubscriptionList(response.listSubscriptions.subscriptionList ?? []),
      );
    },
  });
};

export const useGetSubscriptionDetail = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<GetSubscriptionResponse, Error, GetSubscriptionInput>({
    mutationKey: ["getSubscription"],
    mutationFn: (input) =>
      fetchGraphQL(getSubscriptionQuery, { input }, setAlert),
    onSuccess: (response) => {
      dispatch(
        setSubscriptionDetail(response.getSubscription.subscription ?? null),
      );
    },
  });
};

export const useCreateSubscription = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<
    CreateSubscriptionResponse,
    Error,
    CreateSubscriptionInput
  >({
    mutationKey: ["createSubscription"],
    mutationFn: (input) =>
      fetchGraphQL(createSubscriptionMutation, { input }, setAlert),
  });
};

export const useCancelSubscription = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<
    CancelSubscriptionResponse,
    Error,
    CancelSubscriptionInput
  >({
    mutationKey: ["cancelSubscription"],
    mutationFn: (input) =>
      fetchGraphQL(cancelSubscriptionMutation, { input }, setAlert),
    onSuccess: (response) => {
      if (response.cancelSubscription.subscription) {
        dispatch(
          setSubscriptionDetail(response.cancelSubscription.subscription),
        );
      }
    },
  });
};
