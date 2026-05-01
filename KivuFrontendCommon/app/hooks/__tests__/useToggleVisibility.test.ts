import { renderHook, act } from "@testing-library/react";
import { useToggleVisibility } from "../useToggleVisibility";

describe("useToggleVisibility", () => {
  it("should initialize with default false visibility", () => {
    const { result } = renderHook(() => useToggleVisibility());
    expect(result.current.isVisible).toBe(false);
  });

  it("should initialize with provided initial visibility", () => {
    const { result } = renderHook(() => useToggleVisibility(true));
    expect(result.current.isVisible).toBe(true);
  });

  it("should toggle visibility from false to true", () => {
    const { result } = renderHook(() => useToggleVisibility(false));

    expect(result.current.isVisible).toBe(false);

    act(() => {
      result.current.toggle();
    });

    expect(result.current.isVisible).toBe(true);
  });

  it("should toggle visibility from true to false", () => {
    const { result } = renderHook(() => useToggleVisibility(true));

    expect(result.current.isVisible).toBe(true);

    act(() => {
      result.current.toggle();
    });

    expect(result.current.isVisible).toBe(false);
  });

  it("should show visibility", () => {
    const { result } = renderHook(() => useToggleVisibility(false));

    expect(result.current.isVisible).toBe(false);

    act(() => {
      result.current.show();
    });

    expect(result.current.isVisible).toBe(true);
  });

  it("should hide visibility", () => {
    const { result } = renderHook(() => useToggleVisibility(true));

    expect(result.current.isVisible).toBe(true);

    act(() => {
      result.current.hide();
    });

    expect(result.current.isVisible).toBe(false);
  });

  it("should return stable function references", () => {
    const { result, rerender } = renderHook(() => useToggleVisibility());

    const initialToggle = result.current.toggle;
    const initialShow = result.current.show;
    const initialHide = result.current.hide;

    // Trigger rerender
    rerender();

    // Functions should be stable
    expect(result.current.toggle).toBe(initialToggle);
    expect(result.current.show).toBe(initialShow);
    expect(result.current.hide).toBe(initialHide);
  });

  it("should handle multiple toggle calls", () => {
    const { result } = renderHook(() => useToggleVisibility(false));

    act(() => {
      result.current.toggle();
    });
    expect(result.current.isVisible).toBe(true);

    act(() => {
      result.current.toggle();
    });
    expect(result.current.isVisible).toBe(false);

    act(() => {
      result.current.toggle();
    });
    expect(result.current.isVisible).toBe(true);
  });
});
