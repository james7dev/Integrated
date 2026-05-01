import { renderHook, act } from "@testing-library/react";
import { useThrottle } from "../useThrottle";

jest.useFakeTimers();

describe("useThrottle", () => {
  it("should return initial value immediately", () => {
    const { result } = renderHook(() => useThrottle("hello", 300));
    expect(result.current).toBe("hello");
  });

  it("should update value immediately on first change after cooldown (leading edge)", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      {
        initialProps: { value: "hello" }
      }
    );

    // Initial value
    expect(result.current).toBe("hello");

    // Advance time to clear cooldown
    act(() => {
      jest.advanceTimersByTime(300);
    });

    // First change after cooldown should update immediately
    rerender({ value: "world" });
    expect(result.current).toBe("world");
  });

  it("should schedule trailing update when value changes during cooldown", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      {
        initialProps: { value: "hello" }
      }
    );

    // Initial value
    expect(result.current).toBe("hello");

    // Change value during cooldown
    rerender({ value: "world" });
    expect(result.current).toBe("hello"); // Still old value

    // Advance time to trigger trailing update
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toBe("world");
  });

  it("should replace trailing timer when value changes multiple times during cooldown", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      {
        initialProps: { value: "hello" }
      }
    );

    // Change value multiple times during cooldown
    rerender({ value: "world" });
    expect(result.current).toBe("hello");

    rerender({ value: "foo" });
    expect(result.current).toBe("hello");

    // Advance time to trigger the final trailing update
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toBe("foo"); // Should be the last value
  });

  it("should not update immediately during cooldown period", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useThrottle(value, 300),
      {
        initialProps: { value: "hello" }
      }
    );

    // Change value during cooldown
    rerender({ value: "world" });
    expect(result.current).toBe("hello");

    // Advance partial time, should not update yet
    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(result.current).toBe("hello");
  });

  it("should handle delay changes correctly", () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useThrottle(value, delay),
      {
        initialProps: { value: "hello", delay: 300 }
      }
    );

    // Initial
    expect(result.current).toBe("hello");

    // Change value
    rerender({ value: "world", delay: 300 });
    expect(result.current).toBe("hello");

    // Advance time with new delay
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toBe("world");
  });
});
