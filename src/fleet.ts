import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mountDrive } from "./drive";
import type { route } from "./path";

type Track = ReturnType<typeof route>;
export const diameter = 0.47 / 0.64;
const railTop = 0.015;
const ivory = new Map([
  ["Claret", 0xffedc3],
  ["Merlot", 0xb37d40],
  ["Crimson", 0xe7b059],
]);

function repaint(model: T.Group) {
  const paint = new Map<T.Material, T.MeshStandardMaterial>();
  model.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    const source = mesh.material as T.MeshStandardMaterial;
    const color = ivory.get(source.name);
    if (!color) return;
    if (!paint.has(source)) {
      const copy = source.clone();
      copy.color.setHex(color);
      paint.set(source, copy);
    }
    mesh.material = paint.get(source);
  });
}

function suspension(body: T.Group, path: Track, pivot: T.Group) {
  const trucks = [-1, 1].map((k) => {
    const frame = body.getObjectByName("Bogie_" + k)!;
    const wheels = [-1, 1].map((i) => {
      const axle = body.getObjectByName("Axle_" + k + "_" + i)!;
      frame.attach(axle);
      return axle;
    });
    return { frame, wheels };
  });
  return (distance: number) => {
    for (const { frame, wheels } of trucks) {
      const d = distance + frame.position.x * diameter;
      frame.rotation.y = path(d).yaw - pivot.rotation.y;
      for (const axle of wheels) {
        const travelled = d / diameter + axle.position.x;
        axle.rotation.z = -travelled / 0.31;
      }
    }
  };
}

function car(model: T.Group, path: Track, engine: boolean) {
  const body = model.clone();
  const pivot = new T.Group();
  if (engine) body.position.x = -3.7;
  pivot.add(body);
  const move = engine ? mountDrive(body) : suspension(body, path, pivot);
  pivot.scale.setScalar(diameter);
  function place(d: number) {
    const span = (engine ? 2.285 : 1.95) * diameter;
    const a = path(d - span).position;
    const b = path(d + span).position;
    pivot.position.lerpVectors(a, b, 0.5);
    pivot.position.y = railTop;
    pivot.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    if (engine) move(d / diameter);
    else move(d);
  }
  return { pivot, body, place };
}

function coupling(group: T.Group, a: T.Object3D, b: T.Object3D) {
  const shape = new T.CylinderGeometry(0.046, 0.054, 1, 10);
  const iron = new T.MeshStandardMaterial({ color: 0x463d36, metalness: 0.68 });
  const joint = new T.Mesh(new T.SphereGeometry(0.077, 10, 8), iron);
  const arms = [a, b].map(() => new T.Mesh(shape, iron));
  group.add(joint, ...arms);
  const up = new T.Vector3(0, 1, 0);
  const anchors = [new T.Vector3(), new T.Vector3()];
  return () => {
    a.getWorldPosition(anchors[0]);
    b.getWorldPosition(anchors[1]);
    joint.position.lerpVectors(anchors[0], anchors[1], 0.5);
    arms.forEach((arm, i) => {
      const p = anchors[i];
      arm.position.lerpVectors(p, joint.position, 0.5);
      arm.scale.y = p.distanceTo(joint.position);
      arm.quaternion.setFromUnitVectors(up, p.sub(joint.position).normalize());
    });
  };
}

export function assemble(engine: T.Group, coach: T.Group, path: Track) {
  const group = new T.Group();
  const cars = [
    car(engine, path, true),
    car(coach, path, false),
    car(coach, path, false),
  ];
  group.add(...cars.map((c) => c.pivot));
  const joints = ["Hitch", "Rear"].map((name, i) =>
    coupling(
      group,
      cars[i].body.getObjectByName(name)!,
      cars[i + 1].body.getObjectByName("Front")!,
    ),
  );
  function place(distance: number) {
    // Leave room for the pilot before the cross-platform concourse.
    const head = distance - 1.1;
    cars[0].place(head);
    cars[1].place(head - 8 * diameter);
    cars[2].place(head - 16.2 * diameter);
    joints.forEach((update) => update());
  }
  return { group, cars, place };
}

export async function loadFleet(scene: T.Scene, paths: Track[]) {
  const loader = new GLTFLoader();
  const [engine, coach] = await Promise.all(
    ["engine-v3", "coach"].map((name) =>
      loader.loadAsync(import.meta.env.BASE_URL + name + ".glb"),
    ),
  );
  return paths.map((path, i) => {
    const train = assemble(engine.scene, coach.scene, path);
    if (i === 1) repaint(train.group);
    scene.add(train.group);
    return train;
  });
}
