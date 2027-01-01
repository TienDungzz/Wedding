import { describe, expect, it } from "vitest";
import { PlaneGeometry, Vector3 } from "three";
import { sculpt } from "../src/faceShape";
import { smoothSeam, turned } from "../src/fabric";

describe("Portrait silhouette", () => {
  it.each([true, false])(
    "keeps the jaw closed and only blinks around the eyes (bride %s)",
    (bride) => {
      const open = sculpt(bride, false);
      const closed = sculpt(bride, true);
      const { position, uv } = open.attributes;
      const last = position.count - 1;
      const chin = new Vector3().fromBufferAttribute(position, last);
      let change = 0;
      for (let i = 0; i < position.count; i++) {
        const a = new Vector3().fromBufferAttribute(position, i);
        const b = new Vector3().fromBufferAttribute(
          closed.attributes.position,
          i,
        );
        const v = (0.5 - uv.getY(i)) * 576;
        if (v > 287.99) expect(chin.distanceTo(a)).toBeLessThan(1e-7);
        if (Math.abs(v - 14) >= 70 && !a.equals(b))
          throw Error("Blink moved a vertex outside the eye band");
        change = Math.max(change, a.distanceTo(b));
      }
      expect(change).toBeGreaterThan(0.003);
      expect(change).toBeLessThan(0.0041);
      open.dispose();
      closed.dispose();
    },
  );
});

describe("Clothing surfaces", () => {
  it("matches normals along the weave seam even after bending", () => {
    const shape = new PlaneGeometry(1, 1, 32, 10);
    const { position, uv, normal } = shape.attributes;
    for (let i = 0; i < position.count; i++) {
      const a = uv.getX(i) * Math.PI * 2;
      const t = uv.getY(i);
      position.setXYZ(i, Math.cos(a) * 0.08 + t * t, t, 0.09 * Math.sin(a));
    }
    smoothSeam(shape);
    for (let i = 0; i < position.count; i += 33) {
      const n = new Vector3().fromBufferAttribute(normal, i);
      expect(n.length()).toBeCloseTo(1, 6);
      expect(
        n.distanceTo(new Vector3().fromBufferAttribute(normal, i + 32)),
      ).toBe(0);
    }
  });
  it("gathers the puff sleeve without moving its end rings", () => {
    const rows = [
      [0.24, -0.48],
      [0.474, -0.07],
      [0.163, 0.47],
    ];
    const shape = turned(rows, 0.076);
    const { position, uv } = shape.attributes;
    const widths = [];
    for (let i = 0; i < position.count; i++) {
      const r = Math.hypot(position.getX(i), position.getZ(i));
      if (uv.getY(i) === 0) expect(r).toBeCloseTo(0.24);
      if (uv.getY(i) === 1) expect(r).toBeCloseTo(0.163);
      if (uv.getY(i) === 0.5) widths.push(r);
    }
    expect(Math.max(...widths) - Math.min(...widths)).toBeGreaterThan(0.05);
  });
});
