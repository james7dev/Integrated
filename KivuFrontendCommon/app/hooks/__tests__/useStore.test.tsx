const actualReact = jest.requireActual("react");
const mockedUseContext = jest.fn();

jest.mock("react", () => ({
  ...actualReact,
  useContext: mockedUseContext
}));

import React from "react";
import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGetCompanyStores } from "../useStore";
import { AlertBannerContext } from "../../context";

// Mock dependencies
jest.mock("react-redux", () => ({
  useDispatch: jest.fn()
}));

jest.mock("../../graphql", () => ({
  fetchGraphQL: jest.fn()
}));

jest.mock("../../store/slices/storeSlice", () => ({
  setStoreList: jest.fn()
}));

import { useDispatch } from "react-redux";
import { fetchGraphQL } from "../../graphql";
import { setStoreList } from "../../store/slices/storeSlice";

const mockDispatch = jest.mocked(useDispatch);
const mockSetAlert = jest.fn();
const mockResetAlert = jest.fn();
const mockFetchGraphQL = jest.mocked(fetchGraphQL);
const mockSetStoreList = jest.mocked(setStoreList);

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: {
        retry: false
      }
    }
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = "TestWrapper";

  return Wrapper;
};

describe("useGetCompanyStores", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDispatch.mockReturnValue(jest.fn());
    mockedUseContext.mockImplementation((context) => {
      if (context === AlertBannerContext) {
        return { setAlert: mockSetAlert, resetAlert: mockResetAlert };
      }
      return actualReact.useContext(context);
    });
  });

  it("should call fetchGraphQL with correct parameters", async () => {
    mockFetchGraphQL.mockResolvedValue({
      listStores: {
        code: "OK",
        stores: [{ id: "1", name: "Store 1" }]
      }
    });

    const { result } = renderHook(() => useGetCompanyStores(), {
      wrapper: createWrapper()
    });

    const input = { companyId: "123" };
    await act(async () => {
      await result.current.mutateAsync(input);
    });

    expect(mockFetchGraphQL).toHaveBeenCalledWith(
      expect.any(String), // query
      { input },
      mockSetAlert
    );
  });

  it("should dispatch setStoreList and return response on success", async () => {
    const mockStores = [{ id: "1", name: "Store 1" }];
    const mockResponse = {
      listStores: {
        code: "OK",
        stores: mockStores
      }
    };
    mockFetchGraphQL.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useGetCompanyStores(), {
      wrapper: createWrapper()
    });

    const input = { companyId: "123" };
    let mutationResult;
    await act(async () => {
      mutationResult = await result.current.mutateAsync(input);
    });

    expect(mockSetStoreList).toHaveBeenCalledWith(mockStores);
    expect(mutationResult).toBe(mockResponse);
  });

  it("should set alert and throw error on non-OK response code", async () => {
    const mockResponse = {
      listStores: {
        code: "ERROR",
        stores: []
      }
    };
    mockFetchGraphQL.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useGetCompanyStores(), {
      wrapper: createWrapper()
    });

    const input = { companyId: "123" };
    await expect(
      act(async () => {
        await result.current.mutateAsync(input);
      })
    ).rejects.toThrow("Get company stores failed with code: ERROR");
  });

  it("should handle fetchGraphQL error", async () => {
    const error = new Error("Network error");
    mockFetchGraphQL.mockRejectedValue(error);

    const { result } = renderHook(() => useGetCompanyStores(), {
      wrapper: createWrapper()
    });

    const input = { companyId: "123" };
    await expect(
      act(async () => {
        await result.current.mutateAsync(input);
      })
    ).rejects.toThrow("Network error");
  });
});
