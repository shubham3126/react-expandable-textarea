import { useEffect, useLayoutEffect, type RefObject } from "react";
import { getPlacement, type Rect } from "./placement";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// The visual viewport shrinks when a mobile keyboard opens.
function getViewport(): Rect {
  const vv = window.visualViewport;
  const top = vv?.offsetTop ?? 0;
  return {
    top,
    bottom: top + (vv?.height ?? window.innerHeight),
    left: vv?.offsetLeft ?? 0,
    width: vv?.width ?? document.documentElement.clientWidth,
  };
}

/**
 * While `expanded`, lifts `surface` above the page and keeps it over `field`.
 *
 * The Popover API puts the element in the browser's top layer, so a parent
 * with `overflow: hidden` or a high z-index can't clip or cover it. The DOM
 * node never moves, so focus, caret and undo history are kept. Older browsers
 * fall back to plain `position: fixed`.
 */
export function useExpandedLayer(
  expanded: boolean,
  field: RefObject<HTMLElement | null>,
  surface: RefObject<HTMLElement | null>,
  minWidth: number,
): void {
  useIsomorphicLayoutEffect(() => {
    const fieldEl = field.current;
    const surfaceEl = surface.current;
    if (!expanded || !fieldEl || !surfaceEl) return;

    const usePopover = typeof surfaceEl.showPopover === "function";
    if (usePopover) {
      surfaceEl.setAttribute("popover", "manual");
      surfaceEl.showPopover();
    }

    const place = () => {
      const rect = fieldEl.getBoundingClientRect();
      const { style } = surfaceEl;
      style.maxHeight = "none";
      const next = getPlacement(
        rect,
        getViewport(),
        surfaceEl.offsetHeight,
        minWidth,
      );
      style.left = `${next.left}px`;
      style.width = `${next.width}px`;
      style.maxHeight = `${next.maxHeight}px`;
      style.top =
        next.direction === "down"
          ? `${rect.top}px`
          : `${rect.bottom - surfaceEl.offsetHeight}px`;
    };

    place();
    // Capture phase, because scroll events from inner containers don't bubble.
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && surfaceEl.contains(event.target)) return;
      place();
    };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);

    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
      if (usePopover) surfaceEl.removeAttribute("popover");
      surfaceEl.removeAttribute("style");
    };
  }, [expanded, field, surface, minWidth]);
}
