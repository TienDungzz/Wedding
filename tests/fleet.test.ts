import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { Box3, Group, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { assemble, diameter as D } from "../src/fleet";
import { route, station, platformStart, platformHalfWidth } from "../src/path";

async function model(name: string) {
  const data = new Uint8Array(readFileSync("public/" + name + ".glb"));
  return (await new GLTFLoader().parseAsync(data.buffer, "")).scene;
}
let coach: Group, engine: Group;
beforeAll(async () => {
  [engine, coach] = await Promise.all([model("engine-v3"), model("coach")]);
});
it("exports the correct coach dimensions, hinged doors, wheels and couplers", () => {
  const size = new Box3().setFromObject(coach, true).getSize(new Vector3());
  [7.8, 2.6, 2.05].forEach((n, i) =>
    expect(size.getComponent(i)).toBeCloseTo(n, 1),
  );
  for (const k of [-1, 1]) {
    const hitch = coach.getObjectByName(k === 1 ? "Front" : "Rear")!;
    expect(
      hitch.position.distanceTo(new Vector3(k * 3.9, 0.65, 0)),
    ).toBeLessThan(0.0001);
    for (const i of [-1, 1]) {
      const door = coach.getObjectByName("Door_" + k + "_" + i)!;
      expect(
        door.position.distanceTo(new Vector3(k * 3.65, 0.75, -i * 0.78)),
      ).toBeLessThan(0.0001);
      const axle = coach.getObjectByName("Axle_" + k + "_" + i)!;
      expect(axle.position.x).toBeCloseTo(k * 1.95 + i * 0.45);
      expect(new Box3().setFromObject(axle, true).min.y).toBeCloseTo(0, 4);
    }
  }
});
it("articulates both pairs of couplers without body overlap and reverses the wheels", () => {
  const path = route(-1);
  const train = assemble(engine, coach, path);
  let clearance = Infinity;
  let drift = 0;
  const wheel = train.cars[1].body.getObjectByName("Axle_1_1")!;
  for (let i = 0; i <= 720; i++) {
    const d = 48 - Math.abs(i - 360) * 0.1;
    train.place(d);
    const travel = (d - 1.1) / D - 8 + 2.4;
    expect(wheel.rotation.z).toBeCloseTo(-travel / 0.31, 4);
    for (const j of [0, 1]) {
      const a = train.cars[j].pivot;
      const b = train.cars[j + 1].pivot;
      for (const side of [-1, 1]) {
        const p = b.localToWorld(new Vector3(3.9, 0, side * 1.025));
        clearance = Math.min(clearance, -a.worldToLocal(p).x - (j ? 3.9 : 3.7));
      }
      for (const k of [-1, 1]) {
        for (const m of [-1, 1]) {
          const axle = b.getObjectByName("Axle_" + k + "_" + m)!;
          const location = axle.getWorldPosition(new Vector3());
          const rail = path(
            d - 1.1 + D * ((j ? -16.2 : -8) + 1.95 * k + 0.45 * m),
          ).position;
          rail.y = 0.015 + D * 0.31;
          drift = Math.max(drift, location.distanceTo(rail));
        }
      }
    }
  }
  expect(clearance).toBeGreaterThan(0.15);
  expect(drift).toBeLessThan(0.01);
  console.log({ clearance, drift });
});

it.each([-1, 1] as const)(
  "clears the island and stops beside both doors on track %i",
  (side) => {
    const path = route(side);
    const train = assemble(engine, coach, path);
    const origin = path(station).position.x;
    const entry = origin - platformStart;
    const boxes = train.cars.map(({ pivot }) =>
      new Box3().setFromObject(pivot, true),
    );
    let gap = Infinity;
    for (let i = 0; i <= 400; i++) {
      const distance = station - Math.abs(i - 200) * 0.1;
      train.place(distance);
      train.cars.forEach(({ pivot }, j) => {
        // Sample both long edges, including the portion leaving the curve.
        const { min, max } = boxes[j];
        for (let k = 0; k <= 48; k++) {
          for (const z of [min.z, max.z]) {
            const point = new Vector3(min.x + ((max.x - min.x) * k) / 48, 0, z);
            point.applyQuaternion(pivot.quaternion).add(pivot.position);
            if (point.x >= entry - 0.12)
              gap = Math.min(
                gap,
                side * point.z - platformHalfWidth - 0.023,
                4.2 - side * point.z,
              );
          }
        }
      });
    }
    expect(gap).toBeGreaterThan(0.04);
    train.place(station);
    const box = new Box3().setFromObject(train.group, true);
    expect(box.min.x).toBeGreaterThan(entry);
    expect(box.max.x).toBeLessThan(origin + 2);
    for (const { body } of train.cars.slice(1)) {
      for (const k of [-1, 1]) {
        const p = body
          .getObjectByName("Door_" + k + "_" + side)!
          .getWorldPosition(new Vector3());
        expect(p.x).toBeGreaterThan(entry);
        expect(p.x).toBeLessThan(origin + 2);
        expect(p.y).toBeCloseTo(0.54, 1);
      }
    }
    console.log({
      side,
      gap,
      front: origin + 2 - box.max.x,
      rear: box.min.x - entry,
    });
  },
);
