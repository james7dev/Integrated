import React from "react";
import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGetSupplierList } from "../useSupplier";
import { AlertBannerContext } from "../../context";

// Mock dependencies
jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn()
}));

jest.mock("../../graphql", () => ({
  fetchGraphQL: jest.fn(),
  isGraphQLHandledAlertError: jest.fn()
}));

jest.mock("../../store/slices/supplier", () => ({
  setSupplierList: jest.fn()
}));

jest.mock("../../sentry", () => ({
  sendSentryLog: jest.fn(),
  captureSentryException: jest.fn(),
  SENTRY_LOG_LEVEL: {
    INFO: "INFO",
    ERROR: "ERROR",
    WARNING: "WARNING",
    TRACE: "TRACE",
    FATAL: "FATAL"
  }
}));

import { useDispatch, useSelector } from "react-redux";
import { fetchGraphQL } from "../../graphql";
import { setSupplierList } from "../../store/slices/supplier";

const mockDispatch = jest.mocked(useDispatch);
const mockUseSelector = jest.mocked(useSelector);
const mockSetAlert = jest.fn();
const mockResetAlert = jest.fn();
const mockFetchGraphQL = jest.mocked(fetchGraphQL);
const mockSetSupplierList = jest.mocked(setSupplierList);

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: {
        retry: false
      }
    }
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <AlertBannerContext.Provider
      value={{ setAlert: mockSetAlert, resetAlert: mockResetAlert }}
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </AlertBannerContext.Provider>
  );
  Wrapper.displayName = "TestWrapper";

  return Wrapper;
};

describe("useGetSupplierList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDispatch.mockReturnValue(jest.fn());
    mockUseSelector.mockImplementation((selector) =>
      selector({
        user: {
          userDetails: {
            id: "user123",
            companyId: "company123",
            storeId: "store123"
          }
        }
      })
    );
  });

  it("should call fetchGraphQL with correct parameters", async () => {
    mockFetchGraphQL.mockResolvedValue({
      listAllSuppliers: {
        code: "OK",
        suppliers: [{ id: "1", name: "Supplier 1" }]
      }
    });

    const { result } = renderHook(() => useGetSupplierList(), {
      wrapper: createWrapper()
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(mockFetchGraphQL).toHaveBeenCalledWith(
      expect.any(String), // query
      {},
      mockSetAlert
    );
  });

  it("should dispatch setSupplierList and return suppliers on success", async () => {
    const mockSuppliers = [{ id: "1", name: "Supplier 1" }];
    const mockResponse = {
      listAllSuppliers: {
        code: "OK",
        suppliers: mockSuppliers
      }
    };
    mockFetchGraphQL.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useGetSupplierList(), {
      wrapper: createWrapper()
    });

    let mutationResult;
    await act(async () => {
      mutationResult = await result.current.mutateAsync();
    });

    expect(mockSetSupplierList).toHaveBeenCalledWith(mockSuppliers);
    expect(mutationResult).toBe(mockSuppliers);
  });

  it("should throw error on missing listAllSuppliers", async () => {
    mockFetchGraphQL.mockResolvedValue({});

    const { result } = renderHook(() => useGetSupplierList(), {
      wrapper: createWrapper()
    });

    await expect(
      act(async () => {
        await result.current.mutateAsync();
      })
    ).rejects.toThrow("Get supplier list failed: missing listAllSuppliers");
  });

  it("should throw error on null suppliers", async () => {
    mockFetchGraphQL.mockResolvedValue({
      listAllSuppliers: { suppliers: null }
    });

    const { result } = renderHook(() => useGetSupplierList(), {
      wrapper: createWrapper()
    });

    await expect(
      act(async () => {
        await result.current.mutateAsync();
      })
    ).rejects.toThrow(
      "Get supplier list failed: missing suppliers on listAllSuppliers"
    );
  });

  it("should handle fetchGraphQL error", async () => {
    const error = new Error("Network error");
    mockFetchGraphQL.mockRejectedValue(error);

    const { result } = renderHook(() => useGetSupplierList(), {
      wrapper: createWrapper()
    });

    await expect(
      act(async () => {
        await result.current.mutateAsync();
      })
    ).rejects.toThrow("Network error");
  });
});
