import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ball, gold, group, ivory, part, type Point } from "./model";
import { ringPose, turn, umbrellaTilt } from "./pose";
import { skin } from "./portrait";
import type { starts } from "./journey";

// Each finger follows its knuckles in a single mesh, with a rounded fingertip.
function finger(points: Point[], radius: number) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const shape = new T.TubeGeometry(path, 14, radius, 10, false);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const t = uv.getX(i);
    const center = path.getPointAt(t);
    const taper = 1 - 0.19 * t + 0.053 * Math.cos(4 * Math.PI * t);
    const cap = Math.sqrt(1 - Math.max(0, (t - 0.77) / 0.23) ** 2);
    const point = new T.Vector3().fromBufferAttribute(position, i);
    point
      .sub(center)
      .multiplyScalar(taper * cap)
      .add(center);
    position.setXYZ(i, ...point.toArray());
  }
  shape.computeVertexNormals();
  return shape;
}

function grip(side: number) {
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const y = (1.5 - i) * 0.029;
    const reach = [0.042, 0.049, 0.043, 0.027][i];
    fingers.push(
      finger(
        [
          [side * 0.052, y, 0.009],
          [side * 0.032, y + 0.004, 0.041],
          [-side * 0.01, y - 0.003, 0.048],
          [-side * reach, y - 0.005, 0.027],
          [-side * reach, y - 0.007, -0.002],
        ],
        0.017,
      ),
    );
  }
  fingers.push(
    finger(
      [
        [side * 0.051, 0.021, -0.016],
        [side * 0.029, 0.055, -0.039],
        [-side * 0.012, 0.058, -0.039],
        [-side * 0.041, 0.04, -0.013],
      ],
      0.022,
    ),
  );
  return mergeGeometries(fingers);
}
const grips = [grip(-1), grip(1)];

function holding(parent: T.Group, hand: Point, bride: boolean) {
  const palm = group(parent, ...hand);
  if (bride) {
    palm.rotation.z = -0.06;
    palm.scale.setScalar(0.86);
  } else {
    // Align the grip with the umbrella shaft in the rotated torso frame.
    palm.rotation.copy(umbrellaTilt);
    palm.rotateOnWorldAxis(new T.Vector3(0, 1, 0), -turn);
  }
  part(palm, skin, bride ? 0.046 : -0.046, 0, 0, 0.071, 0.122, 0.085, ball);
  part(palm, skin, 0, 0, 0, 1, 1, 1, grips[Number(bride)]);
}

function curled(side: number, reach: number) {
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const x = side * (i - 1.5) * 0.028;
    const end = [0.099, 0.111, 0.104, 0.091][i];
    fingers.push(
      finger(
        [
          [x, 0.023, 0],
          [x, end * 0.58, 0.013],
          [x * 0.95, end * 0.86, 0.009],
          [x * 0.93, end, -reach * 0.026],
          [x * 0.87, end - reach * 0.015, -reach * 0.05],
        ],
        0.016,
      ),
    );
  }
  fingers.push(
    finger(
      [
        [-side * 0.037, -0.015, -0.004],
        [-side * 0.062, 0.017, -0.015],
        [-side * 0.064, 0.043, -0.034],
        [-side * 0.048, 0.061, -0.052],
      ],
      0.023,
    ),
  );
  return mergeGeometries(fingers);
}
const folded = [curled(1, 0.93), curled(-1, 0.93)];
const relaxed = [curled(1, 0.41), curled(-1, 0.41)];
const band = new T.TorusGeometry(0.0175, 0.0065, 10, 32);
const gem = new T.OctahedronGeometry(0.011);

function clasp(base: T.Group, mirror: boolean, loose = false) {
  const pose = loose ? relaxed : folded;
  part(base, skin, 0, 0.002, 0, 0.114, 0.128, 0.071, ball);
  part(base, skin, 0, 0, 0, 1, 1, 1, pose[Number(mirror)]);
}

function weddingRings(parent: T.Group, hand: Point, bride: boolean) {
  const palm = group(parent, ...hand);
  palm.setRotationFromMatrix(ringPose(bride));
  clasp(palm, bride);
  const offset = bride ? -0.014 : 0.014;
  part(palm, gold, offset, 0.061, 0.013, 1, 1, 1, band).rotation.x =
    Math.PI / 2;
  if (bride) part(palm, ivory, offset, 0.061, 0.032, 1, 1, 1, gem);
}

export function poseHand(
  parent: T.Group,
  base: T.Group,
  hand: Point,
  side: number,
  bride: boolean,
  chapter: keyof typeof starts,
) {
  if (chapter === "ending" && side === (bride ? 1 : -1))
    return weddingRings(parent, hand, bride);
  if (chapter !== "rain")
    return clasp(base, side === 1, chapter === "meeting" && !bride);
  if (side === (bride ? 1 : -1)) return holding(parent, hand, bride);

  // Place the palms face to face, with fingers curling around the other hand.
  const palm = group(parent, ...hand);
  palm.position.z += bride ? -0.029 : 0.029;
  palm.rotation.set(Math.PI, bride ? 0 : Math.PI, bride ? -0.25 : 0.25, "YXZ");
  palm.scale.setScalar(bride ? 0.84 : 0.94);
  clasp(palm, !bride);
}
