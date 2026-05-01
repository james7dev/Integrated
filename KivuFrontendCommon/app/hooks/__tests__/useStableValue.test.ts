import { renderHook } from "@testing-library/react";
import { useStableValue } from "../useStableValue";

describe("useStableValue", () => {
  it("should return initial value", () => {
    const { result } = renderHook(() => useStableValue("hello"));
    expect(result.current).toBe("hello");
  });

  it("should return stable reference when value reference doesn't change", () => {
    const obj = { count: 1 };
    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: obj }
      }
    );

    const firstRef = result.current;

    // Rerender with same object reference
    rerender({ value: obj });

    // Should still be the same reference
    expect(result.current).toBe(firstRef);
    expect(result.current.count).toBe(1);
  });

  it("should update when value changes", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: "hello" }
      }
    );

    const firstRef = result.current;
    expect(firstRef).toBe("hello");

    // Change value
    rerender({ value: "world" });

    // Should update to new value
    expect(result.current).toBe("world");
    expect(result.current).not.toBe(firstRef);
  });

  it("should work with string values", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: "42" }
      }
    );

    expect(result.current).toBe("42");

    // Change to different string
    rerender({ value: "hello" });
    expect(result.current).toBe("hello");
  });

  it("should work with object values", () => {
    const obj1 = { num: 42 };
    const obj2 = { num: 43 };

    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: obj1 }
      }
    );

    expect(result.current).toBe(obj1);

    // Change to different object
    rerender({ value: obj2 });
    expect(result.current).toBe(obj2);
  });

  it("should work with array values", () => {
    const arr1 = [1, 2, 3];
    const arr2 = [4, 5, 6];

    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: arr1 }
      }
    );

    expect(result.current).toBe(arr1);

    // Change to different array
    rerender({ value: arr2 });
    expect(result.current).toBe(arr2);
  });

  it("should not update for equivalent objects using Object.is", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: NaN }
      }
    );

    const firstRef = result.current;
    expect(firstRef).toBe(NaN);

    // NaN === NaN is false, but Object.is(NaN, NaN) is true
    rerender({ value: NaN });

    // Should not update since Object.is considers them the same
    expect(result.current).toBe(firstRef);
    expect(result.current).toBe(NaN);
  });

  it("should update for different NaN instances if not Object.is equal", () => {
    // Note: NaN is Object.is equal to itself, so this test shows the concept
    const { result, rerender } = renderHook(
      ({ value }) => useStableValue(value),
      {
        initialProps: { value: 0 }
      }
    );

    const firstRef = result.current;
    expect(firstRef).toBe(0);

    // 0 and -0 are different in Object.is
    rerender({ value: -0 });

    expect(result.current).toBe(-0);
    expect(result.current).not.toBe(firstRef);
  });
});
