export interface Rect {
  top: number;
  bottom: number;
  left: number;
  width: number;
}

export interface Placement {
  direction: "down" | "up";
  left: number;
  width: number;
  maxHeight: number;
}

/**
 * Works out where the expanded editor goes. It always covers the field, opens
 * upwards only when there is more room there, and never leaves the viewport.
 */
export function getPlacement(
  field: Rect,
  viewport: Rect,
  editorHeight: number,
  minWidth: number,
  margin = 8,
): Placement {
  const below = viewport.bottom - margin - field.top;
  const above = field.bottom - viewport.top - margin;
  const direction = editorHeight <= below || below >= above ? "down" : "up";

  const maxWidth = viewport.width - 2 * margin;
  const width = Math.min(Math.max(field.width, minWidth), maxWidth);
  const farthestLeft = viewport.left + viewport.width - margin - width;
  const left = Math.max(
    viewport.left + margin,
    Math.min(field.left, farthestLeft),
  );

  return {
    direction,
    left,
    width,
    maxHeight: Math.max(0, direction === "down" ? below : above),
  };
}
