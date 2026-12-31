import * as T from "three";
import {
  ball,
  group,
  flower,
  limb,
  part,
  ivory,
  batch,
  type Point,
} from "./model";
import { fitted } from "./tailoring";
import { shoes } from "./details";
import { contact } from "./light";
import { skin } from "./portrait";

export const spacing = 0.329;
export const turn = 0.265;

// Locate the hands in the same coordinate system as the umbrella and the shared grip.
export function rainHands(
  bride: boolean,
  side: number,
  elbow: Point,
  hand: Point,
) {
  const sign = bride ? 1 : -1;
  if (side === sign) {
    if (bride) {
      elbow.splice(0, 3, 0.293, 0.204, 0.096);
      hand.splice(0, 3, 0.082, 0.231, 0.32);
      return;
    }
    elbow.splice(0, 3, -0.237, 0.291, 0.23);
  } else elbow.splice(0, 3, side * 0.253, 0.208, 0.005);
  const target =
    side === sign
      ? new T.Vector3(-0.091, 1.329, 0.314)
      : new T.Vector3(-0.018 + sign * 0.019, 0.832 + sign * 0.002, 0.089);
  target.x -= sign * spacing;
  target.divideScalar(bride ? 0.939 : 1.055);
  target.applyAxisAngle(new T.Vector3(0, 1, 0), sign * turn);
  hand.splice(0, 3, target.x, target.y - 0.804, target.z);
}

export function autumnFlowers(torso: T.Group) {
  const spray = group(torso, 0.073, 0.23, 0.305);
  spray.rotation.z = -0.057;
  for (let i = 0; i < 22; i++) {
    const a = 2.4 * i;
    const r = 0.03 * Math.sqrt(i);
    const x = Math.sin(a) * r,
      y = Math.cos(a) * r;
    const z = 0.089 - r * 0.45;
    limb(
      spray,
      0x465a18,
      [-x * 0.23, -0.147, -0.024],
      [x, 0.163 + y, z],
      0.012,
    );
    const bloom = flower(
      spray,
      x,
      0.163 + y,
      z,
      0.056 + (i % 4) * 0.009,
      i % 6 ? ivory : 0xffce52,
    );
    bloom.rotation.set(-y * 4, x * 4, a);
    if (i % 2)
      part(
        spray,
        0x526823,
        x * 1.15,
        0.144 + y * 1.14,
        z - 0.025,
        0.045,
        0.107,
        0.021,
        ball,
      ).rotation.z = -a;
  }
}

const brown = 0x502b1a;
function stride(person: T.Group, bride: boolean, side: number) {
  const leg = group(person);
  leg.name = "stride";
  const x = side * (bride ? 0.081 : 0.098);
  fitted(
    leg,
    bride ? skin : brown,
    [x, bride ? 0.801 : 0.946, 0],
    [x, 0.457, 0.012],
    [x, 0.099, 0],
    true,
  );
  const mesh = leg.children[0] as T.Mesh;
  const pos = mesh.geometry.getAttribute("position");
  const rest = pos.clone();
  leg.rotation.y = bride ? turn : -turn;
  const foot = group(leg);
  foot.name = "stride-shoe";
  shoes(foot, [0, 0, 0], bride, false);
  batch(foot);
  const shade = group(leg);
  contact(shade, 0.53, 0.68, 0.003);
  return (phase: number) => {
    const step = side * (bride ? -1 : 1);
    const z = step * Math.sin(phase) * (bride ? 0.138 : 0.178);
    const lift = Math.max(0, step * Math.cos(phase)) ** 2;
    const rise = lift * 0.081;
    // The knee advances on the recovery stroke while the heel lifts.
    const knee = z * 0.52 + lift * 0.106;
    for (let i = 0; i < pos.count; i++) {
      const y = rest.getY(i);
      const t = T.MathUtils.clamp((0.801 - y) / 0.702, 0, 1);
      const offset = t * z + (knee - z * 0.5) * Math.sin(Math.PI * t);
      pos.setXYZ(
        i,
        rest.getX(i) - x * t * 0.25,
        y + t * rise,
        rest.getZ(i) + offset,
      );
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
    foot.position.set(x * 0.75, rise, z);
    shade.position.set(x * 0.75, 0, z + 0.076);
    foot.rotation.set(lift * 0.31, x * 0.74, 0);
  };
}

export function walkingPair(left: T.Group, right: T.Group) {
  const steps = [-1, 1].flatMap((side) => [
    stride(left, false, side),
    stride(right, true, side),
  ]);
  return (local: number) => {
    const phase = (local - 0.545) * Math.PI * 4 + Math.PI / 2;
    for (const move of steps) move(phase);
  };
}
