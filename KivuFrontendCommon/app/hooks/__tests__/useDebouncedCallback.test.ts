import { renderHook, act } from "@testing-library/react";
import { useDebouncedCallback } from "../useDebouncedCallback";

jest.useFakeTimers();

describe("useDebouncedCallback", () => {
  it("should return a stable function reference", () => {
    const { result, rerender } = renderHook(
      ({ callback }) => useDebouncedCallback(callback, 300),
      {
        initialProps: { callback: () => {} }
      }
    );

    const firstRef = result.current;

    // Rerender with new callback
    rerender({ callback: () => {} });

    // Function reference should be stable
    expect(result.current).toBe(firstRef);
  });

  it("should call callback after delay", () => {
    const mockCallback = jest.fn();
    const { result } = renderHook(() =>
      useDebouncedCallback(mockCallback, 300)
    );

    // Call debounced function
    act(() => {
      result.current();
    });

    // Should not call immediately
    expect(mockCallback).not.toHaveBeenCalled();

    // Advance time
    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Should call after delay
    expect(mockCallback).toHaveBeenCalledTimes(1);
  });

  it("should reset timer when called multiple times", () => {
    const mockCallback = jest.fn();
    const { result } = renderHook(() =>
      useDebouncedCallback(mockCallback, 300)
    );

    // Call multiple times quickly
    act(() => {
      result.current();
    });
    act(() => {
      jest.advanceTimersByTime(200);
    });

    act(() => {
      result.current();
    });
    act(() => {
      jest.advanceTimersByTime(200);
    });

    // Should not have called yet
    expect(mockCallback).not.toHaveBeenCalled();

    // Advance remaining time
    act(() => {
      jest.advanceTimersByTime(100);
    });

    // Should call once
    expect(mockCallback).toHaveBeenCalledTimes(1);
  });

  it("should call the latest callback version", () => {
    let callCount = 0;
    const { result, rerender } = renderHook(
      ({ callback }) => useDebouncedCallback(callback, 300),
      {
        initialProps: { callback: () => callCount++ }
      }
    );

    // Call debounced function
    act(() => {
      result.current();
    });

    // Update callback
    rerender({ callback: () => (callCount += 10) });

    // Advance time
    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Should call the latest callback
    expect(callCount).toBe(10);
  });

  it("should pass arguments to callback", () => {
    const mockCallback = jest.fn();
    const { result } = renderHook(() =>
      useDebouncedCallback(mockCallback, 300)
    );

    // Call with arguments
    act(() => {
      result.current("arg1", "arg2", 123);
    });

    // Advance time
    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Should call with arguments
    expect(mockCallback).toHaveBeenCalledWith("arg1", "arg2", 123);
  });

  it("should handle different delays", () => {
    const mockCallback = jest.fn();
    const { result } = renderHook(() =>
      useDebouncedCallback(mockCallback, 500)
    );

    act(() => {
      result.current();
    });

    // Advance partial time
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(mockCallback).not.toHaveBeenCalled();

    // Advance remaining time
    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(mockCallback).toHaveBeenCalledTimes(1);
  });
});
