import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../Graphql/utils";
import { useDispatch } from "react-redux";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import {
  CreateEmployeeResponse,
  EmployeeFormData,
  GetCompanyEmployeeListRequest,
  GetCompanyEmployeeListResponse,
  GetEmployeeDetailRequest,
  GetEmployeeDetailResponse,
  GetStoreEmployeeListRequest,
  GetStoreEmployeeListResponse,
  UpdateEmployeeRequest,
  DeleteEmployeeRequest,
  UpdateEmployeeResponse,
  DeleteEmployeeResponse
} from "../../components/Employees/types/employees";
import {
  createEmployeeQuery,
  getCompanyEmployeeListQuery,
  getEmployeeDetailQuery,
  getStoreEmployeeListQuery,
  updateEmployeeQuery,
  deleteEmployeeQuery
} from "../../Graphql/querries/employees";
import {
  setEmployeeDetail,
  setEmployeeList
} from "../../store/slices/employeeSlice";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import { sendSentryLog } from "@kivunova/kivufrontendcommon";
import { SENTRY_LOG_LEVEL } from "@kivunova/kivufrontendcommon";

/**
 * useGetStoreEmployeeList
 * Fetch store employee List
 */
export const useGetStoreEmployeeList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<
    GetStoreEmployeeListResponse,
    Error,
    GetStoreEmployeeListRequest
  >({
    mutationKey: ["getStoreEmployeeList"],
    mutationFn: (input) => {
      return fetchGraphQL(getStoreEmployeeListQuery, { input }, setAlert);
    },
    onSuccess: (response) => {
      dispatch(setEmployeeList(response.listStoreUsers.users));
    }
  });
};

/**
 * useGetCompanyEmployeeList
 * Fetch company employee List
 */
export const useGetCompanyEmployeeList = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<
    GetCompanyEmployeeListResponse,
    Error,
    GetCompanyEmployeeListRequest
  >({
    mutationKey: ["getCompanyEmployeeList"],
    mutationFn: (input) => {
      return fetchGraphQL(getCompanyEmployeeListQuery, { input }, setAlert);
    },
    onSuccess: (response) => {
      dispatch(setEmployeeList(response.listCompanyUsers.users));
    }
  });
};

/**
 * useCreateEmployee
 * Fetch created employee
 */
export const useCreateEmployee = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<CreateEmployeeResponse, Error, EmployeeFormData>({
    mutationKey: ["createEmployee"],
    mutationFn: (input) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Creating employee",
        undefined,
        undefined,
        undefined,
        {
          role: input.role,
          companyId: input.companyId,
          storeId: input.storeId
        }
      );
      return fetchGraphQL(createEmployeeQuery, { input }, setAlert);
    },
    onSuccess: (response) => {
      const { code, user } = response.createUser;
      const { id, companyId, storeId } = user || {};

      if (code !== API_RESPONSE_CODE.OK || !user) {
        sendSentryLog(
          SENTRY_LOG_LEVEL.ERROR,
          "Create employee failed",
          id,
          undefined,
          undefined,
          {
            code,
            hook: "useCreateEmployee"
          }
        );

        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: code as unknown as ALERT_BANNER_CODE
        });
      } else {
        sendSentryLog(
          SENTRY_LOG_LEVEL.INFO,
          "Created employee successfully",
          id,
          companyId,
          storeId,
          {
            code,
            hook: "useCreateEmployee"
          }
        );
      }
    }
  });
};

/**
 * useGetEmployeeDetail
 * get employee details by id
 */
export const useGetEmployeeDetail = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<
    GetEmployeeDetailResponse,
    Error,
    GetEmployeeDetailRequest
  >({
    mutationKey: ["getEmployeeDetail"],
    mutationFn: (input) => {
      sendSentryLog(
        SENTRY_LOG_LEVEL.INFO,
        "Fetching employee detail",
        input.userId
      );
      return fetchGraphQL(getEmployeeDetailQuery, { input }, setAlert);
    },
    onSuccess: (response) => {
      dispatch(setEmployeeDetail(response.getUser.user));
      return response.getUser.user;
    }
  });
};

/**
 * useUpdateEmployee
 * Update existing employee information
 */
export const useUpdateEmployee = () => {
  const { setAlert } = useContext(AlertBannerContext);
  const dispatch = useDispatch();

  return useMutation<UpdateEmployeeResponse, Error, UpdateEmployeeRequest>({
    mutationKey: ["updateEmployee"],
    mutationFn: (input) => {
      return fetchGraphQL(updateEmployeeQuery, { input }, setAlert);
    },
    onSuccess: (response) => {
      dispatch(setEmployeeDetail(response.updateUser.user));
    }
  });
};

/**
 * useDeleteEmployee
 * Delete existing employee information
 */
export const useDeleteEmployee = () => {
  const { setAlert } = useContext(AlertBannerContext);

  return useMutation<DeleteEmployeeResponse, Error, DeleteEmployeeRequest>({
    mutationKey: ["deleteEmployee"],
    mutationFn: (input) =>
      fetchGraphQL(deleteEmployeeQuery, { input }, setAlert)
  });
};
