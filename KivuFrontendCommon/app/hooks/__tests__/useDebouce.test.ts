import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "../useDebounce";

jest.useFakeTimers();

describe("useDebounce", () => {
  it("should return initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("hello", 300));
    // FIX: hook initializes debouncedValue to the passed value ("hello"), not "world"
    expect(result.current).toBe("hello");
  });

  it("should update value after delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      {
        initialProps: { value: "hello" }
      }
    );

    rerender({ value: "world" });
    expect(result.current).toBe("hello");

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toBe("world");
  });

  it("should reset timer if value changes before delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      {
        initialProps: { value: "hello" }
      }
    );

    rerender({ value: "wor" });
    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe("hello");

    rerender({ value: "world" });
    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe("hello");

    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(result.current).toBe("world");
  });

  it("should fire immediately on first burst in leading mode", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300, { leading: true }),
      {
        initialProps: { value: "hello" }
      }
    );

    // Mount value is the leading-edge emit — useState(value) sets this immediately.
    expect(result.current).toBe("hello");

    // Subsequent changes within the window are suppressed (inLeadingWindow = true on mount).
    rerender({ value: "world" });
    expect(result.current).toBe("hello");

    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Timer fired → window re-opens. Next change fires immediately.
    rerender({ value: "new window" });
    expect(result.current).toBe("new window");

    // Still within the new window — suppressed.
    rerender({ value: "ignored" });
    expect(result.current).toBe("new window");
  });
});
