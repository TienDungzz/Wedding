import { describe, expect, it } from "vitest";
import { Matrix4, Vector3 } from "three";
import { facePoint, sculpt } from "../src/faceShape";
import { closingAngle, closingGap, closingHand, ringPose } from "../src/pose";

describe("Portrait geometry", () => {
  it.each([true, false])(
    "keeps the face symmetric with a continuous seam (bride %s)",
    (bride) => {
      for (const closed of [true, false]) {
        const mesh = sculpt(bride, closed);
        const { position, normal } = mesh.attributes;
        expect(position.array.every(Number.isFinite)).toBe(true);
        expect(normal.array.every(Number.isFinite)).toBe(true);
        const stride = mesh.parameters.widthSegments + 1;
        for (let i = 0; i < position.count; i += stride) {
          const start = new Vector3().fromBufferAttribute(position, i);
          const end = new Vector3().fromBufferAttribute(
            position,
            i + stride - 1,
          );
          expect(start.distanceTo(end)).toBeLessThan(1e-6);
        }
        const cheek = facePoint(-144, 87, bride, closed);
        cheek.x *= -1;
        expect(
          cheek.distanceTo(facePoint(144, 87, bride, closed)),
        ).toBeLessThan(1e-6);
        mesh.dispose();
      }
    },
  );

  it("lowers the eyelids without moving the chin in the final close-up", () => {
    for (const bride of [true, false]) {
      expect(facePoint(104, 14, bride, true).z).toBeLessThan(
        facePoint(104, 14, bride, false).z,
      );
      expect(facePoint(0, 187, bride, true).z).toBeCloseTo(
        facePoint(0, 187, bride, false).z,
        5,
      );
    }
  });
});

describe("Final hand pose", () => {
  it.each([true, false])(
    "keeps both ring fingers in front, reaching towards the partner (bride %s)",
    (bride) => {
      const sign = bride ? 1 : -1;
      const torso = new Matrix4().makeRotationY(-sign * closingAngle);
      torso.setPosition(sign * closingGap, 0.804, 0);
      const palm = (side: number) =>
        new Vector3(...closingHand(bride, side)).applyMatrix4(torso);
      const front = palm(sign);
      expect(front.z - palm(-sign).z).toBeGreaterThan(0.1);
      const rotation = torso.clone().multiply(ringPose(bride));
      expect(rotation.determinant()).toBeCloseTo(1);
      expect(new Vector3(0, 0, 1).transformDirection(rotation).z).toBeCloseTo(
        1,
      );
      const tip = new Vector3(0, 0.104, 0).applyMatrix4(ringPose(bride));
      tip.add(new Vector3(...closingHand(bride, sign))).applyMatrix4(torso);
      expect(Math.abs(tip.x)).toBeLessThan(0.018);
      expect(tip.y).toBeGreaterThan(front.y);
    },
  );
});
