import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { Box3, Group, Raycaster, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mountDrive } from "../src/drive";

let model: Group;
let setDistance: (value: number) => void;
const node = (id: string) => model.getObjectByName(id)!;
beforeAll(async () => {
  const bytes = readFileSync("public/engine-v3.glb");
  const gltf = await new GLTFLoader().parseAsync(
    new Uint8Array(bytes).buffer,
    "",
  );
  model = gltf.scene;
  setDistance = mountDrive(model);
});

it("matches V3 dimensions, wheel contacts, smoke outlet and hitch", () => {
  setDistance(0);
  const size = new Box3().setFromObject(model, true).getSize(new Vector3());
  for (const [index, expected] of [7.4, 2.78, 2.05].entries())
    expect(Math.abs(size.getComponent(index) / expected - 1)).toBeLessThan(
      0.03,
    );
  expect(
    node("Exhaust").position.distanceTo(new Vector3(5.9, 2.78, 0)),
  ).toBeLessThan(1e-5);
  expect(node("Hitch").position.y).toBeCloseTo(0.65);
  for (const [i, x] of [1.55, 2.61, 3.67, 5, 6.12].entries()) {
    for (const side of [-1, 1]) {
      const wheel = node("Wheel_" + i + "_" + side);
      expect(wheel.position.x).toBeCloseTo(x);
      expect(wheel.position.y).toBeCloseTo(i < 3 ? 0.5 : 0.25);
      expect(wheel.position.z).toBeCloseTo(-side * 0.64);
      expect(new Box3().setFromObject(wheel, true).min.y).toBeCloseTo(0, 4);
    }
  }
});

it.each([-1, 1])(
  "keeps both crank mechanisms engaged when travelling in direction %i",
  (direction) => {
    const slides: number[] = [];
    for (let degree = 0; degree <= 360; degree += 5) {
      const distance = (direction * degree * Math.PI) / 360;
      setDistance(distance);
      for (const side of [-1, 1]) {
        const link = node("Link_" + side);
        const rod = node("Rod_" + side);
        const slider = node("Slider_" + side);
        for (let i = 0; i < 5; i++) {
          const wheel = node("Wheel_" + i + "_" + side);
          const offset = side === 1 && i < 3 ? Math.PI / 2 : 0;
          expect((wheel.rotation.z - offset) * wheel.position.y).toBeCloseTo(
            -distance,
            6,
          );
          if (i >= 3) continue;
          const pin = wheel.localToWorld(new Vector3(0.18, 0, 0));
          expect(pin.x).toBeCloseTo(link.position.x + i * 1.06, 5);
          expect(pin.y).toBeCloseTo(link.position.y, 5);
          if (i === 2) {
            expect(pin.x).toBeCloseTo(rod.position.x, 5);
            expect(pin.y).toBeCloseTo(rod.position.y, 5);
          }
        }
        const end = rod.localToWorld(new Vector3(1.1, 0, 0));
        expect(end.x).toBeCloseTo(slider.position.x, 5);
        expect(end.y).toBeCloseTo(slider.position.y - 0.255, 5);
        slides.push(slider.position.x);
      }
    }
    expect(Math.max(...slides) - Math.min(...slides)).toBeCloseTo(0.36, 6);
  },
);

it("keeps nine separate pilot bars, open slots and clearance above the rail", () => {
  const body = node("Body");
  body.updateWorldMatrix(true, true);
  const ray = new Raycaster(new Vector3(), new Vector3(-1, 0, 0), 0, 1.4);
  function hit(z: number, height: number) {
    ray.ray.origin.set(8, height, z);
    return ray.intersectObject(body, true)[0]?.point.x;
  }
  for (let i = -4; i <= 4; i++) {
    const z = i * 0.208;
    expect(hit(z, 0.447)).toBeDefined();
    if (i < 4) expect(hit(z + 0.104, 0.447)).toBeUndefined();
  }
  // Probe the underside directly over both rail heads and at the center.
  const up = new Raycaster(new Vector3(), new Vector3(0, 1, 0));
  for (const z of [-0.64, 0, 0.64]) {
    up.ray.origin.set(7.33 - 0.29 * Math.abs(z) / 0.96, 0, z);
    expect(up.intersectObject(body, true)[0]?.distance).toBeCloseTo(0.135, 5);
  }
  for (let i = -45; i <= 45; i++) {
    const z = i * 0.02;
    expect(hit(z, 0.183)).toBeDefined();
    expect(hit(z, 0.134)).toBeUndefined();
  }
  expect(hit(0, 0.183)! - hit(0.9, 0.183)!).toBeGreaterThan(0.24);
});
