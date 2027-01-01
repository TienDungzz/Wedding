import { describe, expect, it } from "vitest";
import { crossing, footfall, stillPose } from "../src/gait";

describe("Walking under the umbrella", () => {
  it.each([1.055, 0.939])(
    "holds each support foot on the stone at scale %s",
    (scale) => {
      const planted = [NaN, NaN];
      for (let i = 0; i <= 1000; i++) {
        const body = crossing(i / 1000);
        const feet = [true, false].map((lead) => footfall(body, scale, lead));
        expect(feet.some((f) => f.planted)).toBe(true);
        feet.forEach((foot, j) => {
          const z = body.advance + foot.z * scale;
          const y = body.bounce + foot.rise * scale;
          expect(y).toBeGreaterThanOrEqual(-1e-12);
          if (!foot.planted) {
            planted[j] = NaN;
            return;
          }
          if (Number.isFinite(planted[j]))
            expect(z).toBeCloseTo(planted[j], 10);
          expect(y).toBeCloseTo(0, 10);
          expect(foot.pitch).toBe(0);
          planted[j] = z;
        });
      }
    },
  );

  it("returns to the same footprint after two alternating steps", () => {
    const rest = crossing(stillPose);
    for (const scale of [1.055, 0.939]) {
      for (const lead of [true, false]) {
        const initial = footfall(rest, scale, lead);
        for (const direction of [-1, 1]) {
          const repeat = footfall(
            crossing(stillPose + direction * 0.5),
            scale,
            lead,
          );
          expect(repeat.z).toBeCloseTo(initial.z, 10);
          expect(repeat.rise).toBeCloseTo(initial.rise, 10);
        }
      }
    }
  });
});
