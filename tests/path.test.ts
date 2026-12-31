import { test, expect } from "vitest";
import { route } from "../src/path";
test("both tracks keep clearance and coaches follow at fixed arc distance", () => {
  const left = route(1),
    right = route(-1);
  for (let d = 11; d <= 48; d += 0.1) {
    expect(left(d).position.z - right(d).position.z).toBeGreaterThan(4);
    for (const track of [left, right]) {
      const gap = track(d).position.distanceTo(track(d - 3.66).position);
      expect(gap).toBeGreaterThan(3.64);
      expect(gap).toBeLessThan(3.68);
      expect(Math.abs(track(d).yaw - track(d - 0.1).yaw)).toBeLessThan(0.004);
    }
  }
});
