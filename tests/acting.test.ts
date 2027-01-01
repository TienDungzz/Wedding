import { describe, expect, it } from "vitest";
import { Group, Matrix4, PlaneGeometry, Vector3 } from "three";
import { acting, blink } from "../src/acting";
import { articulate, drape, sleeve } from "../src/rig";

describe("Gesture timing", () => {
  it("lets the groom turn and offer the ring before the bride reacts", () => {
    const yaw = (bride: boolean, p: number) =>
      acting("meeting", bride, p, 1).yaw;
    expect(yaw(false, 0.2)).toBeGreaterThan(yaw(false, 0));
    expect(yaw(true, 0.2)).toBe(yaw(true, 0));
    expect(acting("proposal", false, 0.34, 1).lift).toBeGreaterThan(-0.12);
    expect(acting("proposal", true, 0.34, 1).lift).toBe(0);
    expect(acting("proposal", true, 0.9, 1).lift).toBeGreaterThan(0);
  });

  it("blinks independently and keeps eyes shut after the last lean", () => {
    expect(blink(1.23, true)).toBeCloseTo(1);
    expect(blink(1.23, false)).toBe(0);
    expect(blink(2.6, true)).toBe(0);
    expect(blink(2.6, false)).toBeCloseTo(1);
    for (const bride of [true, false]) {
      expect(acting("ending", bride, 0, 1).lids).toBe(0);
      expect(acting("ending", bride, 1, 1).lids).toBe(1);
    }
  });

  it("holds each reduced-motion pose while scrolling in either direction", () => {
    for (const chapter of [
      "meeting",
      "summer",
      "rain",
      "proposal",
      "ceremony",
      "ending",
    ] as const) {
      for (const bride of [true, false]) {
        const still = acting(chapter, bride, 1, 0);
        expect(acting(chapter, bride, 0, 0)).toEqual(still);
        expect(still.breath).toBe(0);
        expect(still.lids).toBe(chapter === "ending" ? 1 : 0);
      }
    }
  });

  it("keeps the two grips together even when their heads move separately", () => {
    for (const chapter of ["rain", "ending"] as const) {
      for (let i = 0; i <= 100; i++) {
        const left = acting(chapter, false, i / 100, i / 25 + 1);
        const right = acting(chapter, true, i / 100, i / 25 + 1);
        expect(left.lift).toBe(right.lift);
      }
    }
  });
});

describe("Actor rig", () => {
  it("follows the shoulder without sliding the cuff or accumulating offsets", () => {
    const cloth = new PlaneGeometry(1, 1, 1, 3);
    const positions = cloth.attributes.position;
    const rest = positions.array.slice();
    const deform = sleeve(cloth);
    const offset = new Matrix4().makeTranslation(1, 0, 0);
    deform(offset);
    deform(offset);
    expect(positions.getX(0)).toBeCloseTo(rest[0] + 1);
    expect(positions.getX(6)).toBeCloseTo(rest[18]);
    deform(new Matrix4());
    expect(positions.array).toEqual(rest);
    cloth.dispose();
  });

  it("anchors the skirt at the sash while the chest leans forward", () => {
    const chest = new Group(),
      skirt = new Group();
    chest.position.y = 0.804;
    chest.rotation.x = 0.18;
    chest.updateMatrix();
    drape(skirt, chest, 0);
    expect(skirt.position).toEqual(
      new Vector3(0, 0.177, 0).applyMatrix4(chest.matrix),
    );
    expect(Math.abs(skirt.rotation.x)).toBeLessThan(0.04);
  });

  it("restores the exact head, shoulder and grip pose when scrubbing back", () => {
    const chest = new Group(),
      head = new Group(),
      arms = new Group();
    chest.position.y = 0.804;
    head.position.y = 0.96;
    chest.add(head);
    const pose = articulate("ending", false, chest, head, arms, [], () => {});
    const snapshot = () => {
      chest.updateMatrixWorld();
      return [head, chest, arms].map((node) => node.matrix.clone());
    };
    pose(0.3, 2);
    const before = snapshot();
    pose(0.9, 4);
    expect(snapshot()).not.toEqual(before);
    pose(0.3, 2);
    expect(snapshot()).toEqual(before);
  });
});
