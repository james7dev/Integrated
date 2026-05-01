import { useState, useCallback } from "react";

export const useToggleVisibility = (initialVisible = false) => {
  const [isVisible, setIsVisible] = useState(initialVisible);

  const toggle = useCallback(() => setIsVisible((prev) => !prev), []);
  const show = useCallback(() => setIsVisible(true), []);
  const hide = useCallback(() => setIsVisible(false), []);

  return { isVisible, toggle, show, hide };
};
