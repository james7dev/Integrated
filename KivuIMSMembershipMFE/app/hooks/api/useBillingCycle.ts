import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import {
  listBillingCyclesQuery,
  getBillingCycleQuery,
} from "../../Graphql/querries/billingCycleQuery";
import {
  ListBillingCyclesResponse,
  GetBillingCycleResponse,
  ListBillingCyclesInput,
  GetBillingCycleInput,
} from "../../Graphql/types/billingCycle";

export const useGetBillingCycleList = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<
    ListBillingCyclesResponse,
    Error,
    ListBillingCyclesInput | void
  >({
    mutationKey: ["listBillingCycles"],
    mutationFn: (input) =>
      fetchGraphQL(listBillingCyclesQuery, { input: input ?? {} }, setAlert),
  });
};

export const useGetBillingCycleDetail = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<GetBillingCycleResponse, Error, GetBillingCycleInput>({
    mutationKey: ["getBillingCycle"],
    mutationFn: (input) =>
      fetchGraphQL(getBillingCycleQuery, { input }, setAlert),
  });
};
