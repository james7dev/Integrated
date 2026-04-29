import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { useDispatch } from "react-redux";
import { useMutation } from "@tanstack/react-query";
import { fetchGraphQL } from "../../Graphql/utils";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  addToStore,
  setStoreList,
  setStoreUsers
} from "../../store/slices/storeSlice";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";

import {
  addStoreSupplierMutation,
  assignStoreAdminMutation,
  changeStoreManagerQuery,
  createStoreMutation,
  deleteStoreMutation,
  getCompanyStoresQuery,
  getStoreDetailsQuery,
  listStoresUsersQuery,
  removeStoreSupplierMutation,
  updateStoreMutation,
  updateStoreStatusMutation
} from "../../Graphql/querries/storeQuery";

import {
  AddStoreSupplierRequest,
  AddStoreSupplierResponse,
  AssignStoreAdminRequest,
  AssignStoreAdminResponse,
  ChangeStoreManagerRequest,
  ChangeStoreManagerResponse,
  CompanyStore,
  CreateStoreRequest,
  CreateStoreResponse,
  DeleteStoreResponse,
  GetCompanyStoreRequest,
  GetCompanyStoreResponse,
  GetStoreDetailsRequest,
  GetStoreDetailsResponse,
  ListStoreUsersRequest,
  ListStoreUsersResponse,
  RemoveStoreSupplierRequest,
  RemoveStoreSupplierResponse,
  UpdateStoreRequest,
  UpdateStoreResponse,
  UpdateStoreStatusRequest,
  UpdateStoreStatusResponse
} from "../../components/Store/types/storeType";

import { captureSentryException } from "@kivunova/kivufrontendcommon";

// 🏬 Get all stores of a company
export const useGetCompanyStores = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<GetCompanyStoreResponse, Error, GetCompanyStoreRequest>({
    mutationKey: ["lstCompanyStore"],
    mutationFn: (input) =>
      fetchGraphQL(getCompanyStoresQuery, { input }, setAlert),
    onSuccess: (response) => {
      const { code, stores } = response.listStores;

      if (code === API_RESPONSE_CODE.OK) {
        dispatch(setStoreList(stores));
      } else {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
      }
    }
  });
};

/** Single store by id (GraphQL getStoreDetails). */
export const useGetStoreDetails = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<GetStoreDetailsResponse, Error, GetStoreDetailsRequest>({
    mutationKey: ["getStoreDetails"],
    mutationFn: (input) =>
      fetchGraphQL(getStoreDetailsQuery, { input }, setAlert)
  });
};

// ➕ Create a new store
export const useCreateStore = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch(); // ✅ move outside

  return useMutation<CreateStoreResponse, Error, CreateStoreRequest>({
    mutationKey: ["createStore"],
    mutationFn: (input) =>
      fetchGraphQL(createStoreMutation, { input }, setAlert),
    onSuccess: (response) => {
      const { code, store } = response.createStore;
      if (code === API_RESPONSE_CODE.OK && store) {
        // immediately add new store to Redux
        dispatch(addToStore(store as CompanyStore));

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: ALERT_BANNER_CODE.STORE_CREATED
        });
      } else {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
      }
    }
  });
};

// ✏️ Update store details
export const useUpdateStore = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<UpdateStoreResponse, Error, UpdateStoreRequest>({
    mutationKey: ["updateStore"],
    mutationFn: (input) =>
      fetchGraphQL(updateStoreMutation, { input }, setAlert),
    onSuccess: (response) => {
      const { code } = response.updateStore;

      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        throw new Error(code);
      } else {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
          code: code as unknown as ALERT_BANNER_CODE
        });
      }
    }
  });
};

// 🔄 Update store status
export const useUpdateStoreStatus = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<
    UpdateStoreStatusResponse,
    Error,
    UpdateStoreStatusRequest
  >({
    mutationKey: ["updateStoreStatus"],
    mutationFn: (input) =>
      fetchGraphQL(updateStoreStatusMutation, { input }, setAlert),
    onSuccess: (response) => {
      const { code } = response.updateStoreStatus;
      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        throw new Error(code);
      }
    },
    onError: (error) => {
      captureSentryException("Update store status failed", error);

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: error.message
          ? (error.message as ALERT_BANNER_CODE)
          : ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

// 👤 Assign store admin
export const useAssignStoreAdmin = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<AssignStoreAdminResponse, Error, AssignStoreAdminRequest>({
    mutationKey: ["assignStoreAdmin"],
    mutationFn: (input) =>
      fetchGraphQL(assignStoreAdminMutation, { input }, setAlert),
    onSuccess: (response) => {
      const { code } = response.assignStoreAdmin;
      if (code !== API_RESPONSE_CODE.OK) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
        throw new Error(code);
      }
    }
  });
};

// ➕ Add store supplier
export const useAddStoreSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<AddStoreSupplierResponse, Error, AddStoreSupplierRequest>({
    mutationKey: ["addStoreSupplier"],
    mutationFn: (input) =>
      fetchGraphQL(addStoreSupplierMutation, { input }, setAlert),
    onSuccess: (response) => {
      const { id } = response.addStoreSupplier;
      if (!id) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw new Error("Failed to add supplier");
      }
    }
  });
};

// ❌ Remove store supplier
export const useRemoveStoreSupplier = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<
    RemoveStoreSupplierResponse,
    Error,
    RemoveStoreSupplierRequest
  >({
    mutationKey: ["removeStoreSupplier"],
    mutationFn: (input) =>
      fetchGraphQL(removeStoreSupplierMutation, { input }, setAlert),
    onSuccess: (response) => {
      const { id } = response.removeStoreSupplier;
      if (!id) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        throw new Error("Failed to remove supplier");
      }
    }
  });
};

// 👥 List users in a store
/**
 * useListStoreUsers
 * Fetches and stores list of users for a store
 */
export const useListStoreUsers = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<ListStoreUsersResponse, Error, ListStoreUsersRequest>({
    mutationKey: ["listStoresUsers"],

    mutationFn: async (input) => {
      return fetchGraphQL<
        ListStoreUsersResponse,
        { input: ListStoreUsersRequest }
      >(listStoresUsersQuery, { input }, setAlert);
    },

    onSuccess: (response) => {
      const result = response?.listStoresUsers;
      const { code, users } = result || {};

      if (code !== API_RESPONSE_CODE.OK || !users || !result) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_ERROR
        });
        return;
      }

      dispatch(setStoreUsers(users));
    },

    onError: (error, input) => {
      captureSentryException(
        "Failed to fetch store users",
        error,
        undefined,
        undefined,
        JSON.stringify({ storeIds: input.storeIds }),
        {
          storeId: input.storeIds[0]
        }
      );

      setAlert({
        severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
        code: ALERT_BANNER_CODE.INTERNAL_ERROR
      });
    }
  });
};

/**
 * useDeleteStore
 * Delete existing Store information
 */
export const useDeleteStore = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<DeleteStoreResponse, Error, string>({
    mutationKey: ["deleteStore"],
    mutationFn: (storeId) =>
      fetchGraphQL(deleteStoreMutation, { input: { storeId } }, setAlert)
  });
};

export const useChangeStoreManager = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<
    ChangeStoreManagerResponse,
    Error,
    ChangeStoreManagerRequest
  >({
    mutationKey: ["changeStoreManager"],
    mutationFn: (input) =>
      fetchGraphQL(changeStoreManagerQuery, { input }, setAlert)
  });
};
