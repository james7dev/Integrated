import { renderHook } from "@testing-library/react";
import { useLocation } from "react-router-dom";
import useQueryParams from "../useQueryParams";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: jest.fn()
}));

describe("useQueryParams", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns empty object when no query params", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: ""
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({});
  });

  it("returns single query param", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?page=1"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({ page: "1" });
  });

  it("returns multiple query params", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?page=1&limit=10&sort=asc"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({
      page: "1",
      limit: "10",
      sort: "asc"
    });
  });

  it("returns query params with special characters", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?search=hello%20world"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({ search: "hello world" });
  });

  it("handles empty values", () => {
    (useLocation as jest.Mock).mockReturnValue({
      search: "?page=&limit=10"
    });

    const { result } = renderHook(() => useQueryParams());
    expect(result.current).toEqual({ page: "", limit: "10" });
  });
});
