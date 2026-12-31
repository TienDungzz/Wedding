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

test("all three cars stay aligned with both rails up to the terminus", () => {
  const tracks = [route(1), route(-1)];
  for (let step = 0; step <= 360; step++) {
    const head = 12 + step / 10;
    for (const car of [0, 1, 2]) {
      const d = head - car * 3.66;
      const [a, b] = tracks.map((path) => path(d));
      expect(a.position.x).toBeCloseTo(b.position.x, 6);
      expect(a.position.z - b.position.z).toBeCloseTo(6.6, 6);
      expect(a.yaw).toBeCloseTo(b.yaw, 6);
      for (const axle of [-1.2, 1.2]) {
        const rail = tracks[0](d + axle).position;
        expect(
          Math.abs(a.position.z - Math.sin(a.yaw) * axle - rail.z),
        ).toBeLessThan(0.04);
      }
    }
  }
  expect(tracks[0](48).yaw).toBeCloseTo(0);
});
