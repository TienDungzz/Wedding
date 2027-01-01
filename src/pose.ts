import * as T from "three";
import type { Point } from "./model";

export const turn = 0.265;
export const umbrellaTilt = new T.Euler(-0.177, 0, -0.131);
export const closingAngle = 0.81;
export const closingGap = 0.305;
const up = new T.Vector3(0, 1, 0);

// The foreground hands share a world-space grip even when the bodies
// turn towards the guests. Keep the other pair behind the rings.
export function closingHand(bride: boolean, side: number): Point {
  const sign = bride ? 1 : -1;
  const front = sign === side;
  const target = new T.Vector3(
    sign * ((front ? 0.082 : 0.052) - closingGap),
    (front ? 0.39 : 0.35) - sign * 0.008,
    front ? 0.278 : 0.134,
  );
  return target.applyAxisAngle(up, sign * closingAngle).toArray();
}

export function ringPose(bride: boolean) {
  const sign = bride ? 1 : -1;
  const y = new T.Vector3(-sign, 0.53, 0).normalize();
  const z = new T.Vector3(0, 0, 1);
  const x = y.clone().cross(z);
  const basis = new T.Matrix4().makeBasis(x, y, z);
  return basis.premultiply(new T.Matrix4().makeRotationY(sign * closingAngle));
}
