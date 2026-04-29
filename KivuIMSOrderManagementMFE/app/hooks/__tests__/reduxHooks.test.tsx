import { renderHook } from "@testing-library/react";
import { useAppDispatch, useAppSelector } from "../reduxHooks";
import { configureStore } from "@reduxjs/toolkit";
import React from "react";
import { Provider } from "react-redux";

// Create a mock store
const createMockStore = () =>
  configureStore({
    reducer: {
      test: (state = { value: "test" }) => state
    }
  });

describe("reduxHooks", () => {
  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    store = createMockStore();
  });

  // eslint-disable-next-line react/react-in-jsx-scope
  type WrapperProps = {
    children: React.ReactNode;
  };

  const wrapper = ({ children }: WrapperProps) => (
    <Provider store={store}>{children}</Provider>
  );

  describe("useAppDispatch", () => {
    it("should return a dispatch function", () => {
      const { result } = renderHook(() => useAppDispatch(), { wrapper });
      expect(typeof result.current).toBe("function");
    });
  });

  describe("useAppSelector", () => {
    it("should select state from the store", () => {
      const { result } = renderHook(
        () =>
          useAppSelector((state: { test: { value: string } }) => state.test),
        { wrapper }
      );
      expect(result.current).toEqual({ value: "test" });
    });

    it("should return different state slices", () => {
      // Create store with multiple slices
      const multiSliceStore = configureStore({
        reducer: {
          counter: (state = { count: 0 }) => state,
          user: (state = { name: "John" }) => state
        }
      });

      // eslint-disable-next-line react/react-in-jsx-scope
      const multiWrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={multiSliceStore}>{children}</Provider>
      );

      const { result: counterResult } = renderHook(
        () =>
          useAppSelector(
            (state: { counter: { count: number }; user: { name: string } }) =>
              state.counter
          ),
        { wrapper: multiWrapper }
      );

      const { result: userResult } = renderHook(
        () =>
          useAppSelector(
            (state: { counter: { count: number }; user: { name: string } }) =>
              state.user
          ),
        { wrapper: multiWrapper }
      );

      expect(counterResult.current).toEqual({ count: 0 });
      expect(userResult.current).toEqual({ name: "John" });
    });
  });
});
