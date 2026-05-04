import { useCallback, useEffect, useState } from "react";

export const BREAKPOINTS = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
} as const;

const TOUCH_BREAKPOINTS = {
  mobileCap:  900,
  tabletCap:  1180,
} as const;

const HIGH_DPI_PHYSICAL_CAP = 2400;

export type FormFactor = "mobile" | "tablet" | "desktop";

export interface ResponsiveState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  isCompact: boolean;
  isWide: boolean;
  formFactor: FormFactor;
  viewportWidth: number;
  spacing: {
    p:   number;
    gap: number;
    px:  number;
    py:  number;
  };
  inputSize: "small" | "medium";
  titleVariant: "h4" | "h5" | "h6";
}

function getViewportWidth(): number {
  if (typeof window === "undefined") return 1024;
  return window.visualViewport?.width ?? window.innerWidth;
}

function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia ? window.matchMedia("(pointer: coarse)").matches : false;
}

function getPixelRatio(): number {
  if (typeof window === "undefined") return 1;
  return window.devicePixelRatio ?? 1;
}

function deriveFormFactor(
  width: number,
  touch: boolean,
  physicalWidth: number
): FormFactor {
  if (touch) {
    if (width < TOUCH_BREAKPOINTS.mobileCap) return "mobile";
    if (width < TOUCH_BREAKPOINTS.tabletCap) return "tablet";
    return physicalWidth > HIGH_DPI_PHYSICAL_CAP ? "tablet" : "desktop";
  }
  if (width < BREAKPOINTS.md) return "mobile";
  if (width < BREAKPOINTS.lg) return "tablet";
  return "desktop";
}

function deriveSpacing(ff: FormFactor): ResponsiveState["spacing"] {
  switch (ff) {
    case "mobile":  return { p: 2,   gap: 1.5, px: 2,   py: 1.5 };
    case "tablet":  return { p: 2.5, gap: 2,   px: 2.5, py: 2   };
    case "desktop": return { p: 3,   gap: 2,   px: 3,   py: 2.5 };
  }
}

function deriveState(): ResponsiveState {
  const width        = getViewportWidth();
  const touch        = isCoarsePointer();
  const dpr          = getPixelRatio();
  const physicalWidth = width * dpr;

  const formFactor   = deriveFormFactor(width, touch, physicalWidth);
  const isMobile     = formFactor === "mobile";
  const isTablet     = formFactor === "tablet";
  const isDesktop    = formFactor === "desktop";

  return {
    isMobile,
    isTablet,
    isDesktop,
    isTouch:       touch,
    isCompact:     isMobile || isTablet,
    isWide:        isTablet || isDesktop,
    formFactor,
    viewportWidth: width,
    spacing:       deriveSpacing(formFactor),
    inputSize:     isMobile ? "small" : "medium",
    titleVariant:  isMobile ? "h6" : isTablet ? "h5" : "h4",
  };
}

export function useResponsive(): ResponsiveState {
  const [state, setState] = useState<ResponsiveState>(deriveState);

  const handleResize = useCallback(() => {
    setState(deriveState());
  }, []);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver(handleResize);
    ro.observe(document.documentElement);
    window.addEventListener("orientationchange", handleResize, { passive: true });
    window.visualViewport?.addEventListener("resize", handleResize);

    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [handleResize]);

  return state;
}

export default useResponsive;
