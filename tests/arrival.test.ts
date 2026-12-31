import { PerspectiveCamera, Vector3 } from "three";
import { expect, it } from "vitest";
import { enterHall, signDepth } from "../src/arrival";
import { arrivalStop, starts } from "../src/journey";

it.each([320 / 844, 390 / 844, 1, 1280 / 720, 844 / 390])(
  "frames the clock and signs at aspect %f",
  (aspect) => {
    const camera = new PerspectiveCamera(40, aspect, 0.1, 110);
    function frame(p: number, reduced = false) {
      enterHall(camera, new Vector3(), 0, p, reduced);
      camera.updateMatrixWorld();
      return camera.position.clone();
    }
    const stopped = frame(arrivalStop);
    for (const [x, y] of [
      [0, 6.72],
      [-1.71, 4.58],
      [1.71, 4.58],
      [-3.48, 3.89],
      [3.48, 3.89],
    ]) {
      const ndc = new Vector3(-signDepth, y, x).project(camera);
      expect(Math.abs(ndc.x)).toBeLessThan(0.95);
      expect(ndc.y).toBeLessThan(0.7);
      expect(ndc.y).toBeGreaterThan(-0.25);
    }
    expect(frame(starts.meeting - 0.001).x).toBeGreaterThan(0);
    expect(frame(arrivalStop)).toEqual(stopped);
    expect(frame(starts.meeting - 0.001, true)).toEqual(stopped);
  },
);
