import { expect, it, vi } from "vitest";
import { InstancedMesh, Matrix4, Scene, Vector3 } from "three";
import { weather } from "../src/weather";

vi.mock("../src/light", () => ({ glow: null }));

it("keeps each firefly moving continuously when crossing the foreground", () => {
  const scene = new Scene();
  const update = weather(scene, "proposal");
  const swarm = scene.children[0] as InstancedMesh;
  const previous = Array.from({ length: swarm.count }, () => new Vector3());
  const matrix = new Matrix4();
  const current = new Vector3();
  let largestStep = 0;
  for (let frame = 0; frame <= 240; frame++) {
    update(frame / 30);
    previous.forEach((last, index) => {
      swarm.getMatrixAt(index, matrix);
      current.setFromMatrixPosition(matrix);
      if (frame) largestStep = Math.max(largestStep, current.distanceTo(last));
      last.copy(current);
    });
  }
  expect(largestStep).toBeGreaterThan(0.005);
  expect(largestStep).toBeLessThan(0.015);
});
