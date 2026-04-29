// Additional tests for useQueryParams to increase coverage

import { renderHook } from "@testing-library/react";
import { useLocation } from "react-router-dom";
import useQueryParams from "../useQueryParams";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: jest.fn()
}));

describe("useQueryParams - additional tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should handle complex query string", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?page=2&limit=25&sort=desc&filter=status:active"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({
      page: "2",
      limit: "25",
      sort: "desc",
      filter: "status:active"
    });
  });

  it("should handle query params with special characters", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?name=John%20Doe&email=john%40example.com"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({
      name: "John Doe",
      email: "john@example.com"
    });
  });

  it("should handle boolean-like values", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?enabled=true&visible=false"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({
      enabled: "true",
      visible: "false"
    });
  });

  it("should handle empty query string gracefully", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: ""
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({});
  });

  it("should handle only question mark", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({});
  });
});
