import { expect, test } from "vitest";
import { getPlacement } from "./placement";

const viewport = { top: 0, bottom: 600, left: 0, width: 800 };
const field = (top: number, left = 100, width = 300) => ({ top, bottom: top + 40, left, width });

test("opens down when it fits", () => {
  expect(getPlacement(field(100), viewport, 200, 0)).toEqual({
    direction: "down", left: 100, width: 300, maxHeight: 492,
  });
});

test("opens up near the bottom", () => {
  expect(getPlacement(field(540), viewport, 200, 0).direction).toBe("up");
});

test("stays down and limits height when neither side fits but below is larger", () => {
  const result = getPlacement(field(200), viewport, 900, 0);
  expect(result.direction).toBe("down");
  expect(result.maxHeight).toBe(392);
});

test("widens a narrow field and keeps it on screen", () => {
  const result = getPlacement(field(100, 700, 80), viewport, 200, 280);
  expect(result.width).toBe(280);
  expect(result.left).toBe(512);
});
