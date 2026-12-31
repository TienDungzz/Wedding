import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  part,
  ball,
  group,
  limb,
  gold,
  ivory,
  bud,
  ring,
  cylinder,
  wine,
  type Point,
} from "./model";
import { skin } from "./portrait";

const leather = new RoundedBoxGeometry(0.204, 0.366, 0.552, 3, 0.033);
const velvet = new RoundedBoxGeometry(0.243, 0.093, 0.23, 3, 0.022);
const lid = new RoundedBoxGeometry(0.241, 0.201, 0.045, 3, 0.017);
const palm = new T.CapsuleGeometry(0.05, 0.048, 6, 12);
const straps = new RoundedBoxGeometry(0.21, 0.372, 0.038, 2, 0.009);

export function luggage(torso: T.Group) {
  const bag = group(torso, -0.319, -0.274, 0.114);
  part(bag, 0x85412a, 0, 0, 0, 1, 1, 1, leather);
  part(bag, 0x512417, 0.031, 0, 0, 0.007, 1.01, 1.01, leather);
  part(bag, 0x4c2219, 0, 0.192, 0, 0.078, 0.071, 0.083, ring).rotation.y =
    Math.PI / 2;
  for (const s of [-1, 1]) {
    part(bag, 0x4b2118, 0, 0, s * 0.164, 1, 1, 1, straps);
    part(bag, gold, -0.109, 0.072, s * 0.164, 0.012, 0.061, 0.048);
    part(bag, 0x4b2118, -0.116, 0.072, s * 0.164, 0.01, 0.039, 0.033);
    part(bag, gold, 0, 0.185, s * 0.073, 0.053, 0.026, 0.047);
    part(bag, gold, 0, 0.19, s * 0.208, 0.033, 0.022, 0.044);
    for (const d of [-1, 1]) {
      part(
        bag,
        0x52291c,
        -0.077,
        0.154 * s,
        0.243 * d,
        0.066,
        0.056,
        0.08,
        ball,
      );
      part(bag, gold, -0.106, 0.154 * s, 0.243 * d, 0.018, 0.017, 0.017, bud);
      for (let j = 0; j < 14; j++)
        part(
          bag,
          0xdf9952,
          -0.103,
          s * 0.146,
          j * 0.034 - 0.22,
          0.003,
          0.003,
          0.014,
        );
    }
  }
}

export function ringBox(torso: T.Group) {
  const box = group(torso, 0, 0.563, 0.563);
  part(box, wine, 0, 0, 0, 1, 1, 1, velvet);
  part(box, gold, 0, 0.039, 0, 1.015, 0.13, 1.015, velvet);
  part(box, ivory, 0, 0.047, 0, 0.9, 0.17, 0.84, velvet);
  const back = group(box, 0, 0.133, -0.122);
  back.rotation.x = -0.24;
  part(back, wine, 0, 0, 0, 1, 1, 1, lid);
  part(back, gold, 0, 0, 0.024, 0.935, 0.921, 0.18, lid);
  part(back, 0x52182a, 0, 0, 0.029, 0.893, 0.867, 0.18, lid);
  part(box, gold, 0, 0.11, 0.02, 0.061, 0.061, 0.143, ring).rotation.y = -0.41;
  part(box, ivory, 0, 0.179, 0.021, 0.045, 0.052, 0.047, bud);
}

const band = new T.TorusGeometry(0.019, 0.0065, 10, 32);
const gem = new T.OctahedronGeometry(0.013);

function fingers(parent: T.Group, bride: boolean) {
  for (let i = 0; i < 4; i++) {
    const length = [0.063, 0.071, 0.067, 0.052][i];
    const x = (i - 1.5) * 0.028 * (bride ? -1 : 1);
    const finger = group(parent, x, 0.032, 0.011);
    finger.rotation.z = 0.04 * (1.5 - i);
    part(finger, skin, 0, length * 0.35, 0, 0.033, length * 0.96, 0.037, ball);
    const tip = group(finger, 0, length * 0.69, 0);
    tip.rotation.x = -0.49;
    part(tip, skin, 0, 0.014, 0, 0.031, 0.056, 0.033, ball);
    part(tip, 0xffc0a8, 0, 0.021, 0.014, 0.019, 0.022, 0.005, ball);
    if (i !== 2) continue;
    part(finger, gold, 0, 0.027, 0, 1, 1, 1, band).rotation.x = Math.PI / 2;
    if (bride) part(finger, ivory, 0, 0.027, 0.025, 1, 1, 1, gem);
  }
}

function joinedHand(parent: T.Group, hand: Point, bride: boolean) {
  const base = group(parent, ...hand);
  const y = new T.Vector3(0, bride ? 0.59 : 0.37, 1).normalize();
  const z = new T.Vector3(bride ? 1 : -1, 0, 0);
  const x = y.clone().cross(z);
  base.setRotationFromMatrix(new T.Matrix4().makeBasis(x, y, z));

  part(base, skin, 0, 0.001, 0, 0.133, 0.122, 0.072, ball);
  part(
    base,
    skin,
    bride ? 0.053 : -0.053,
    0.009,
    -0.01,
    0.059,
    0.099,
    0.054,
    ball,
  ).rotation.z = 0.52;
  fingers(base, bride);
}

export function wrist(
  parent: T.Group,
  elbow: Point,
  hand: Point,
  s: number,
  bride: boolean,
  relaxed: boolean,
  joined: boolean,
) {
  const axis = new T.Vector3(...hand).sub(new T.Vector3(...elbow));
  const base = group(parent, ...hand);
  base.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
  const w = bride ? 0.86 : 1;
  base.scale.setScalar(w);
  if (!bride) {
    part(base, ivory, 0, -0.064, 0, 0.123, 0.053, 0.123, cylinder);
    part(base, gold, s * 0.061, -0.048, 0, 0.022, 0.022, 0.022, bud);
  } else
    part(base, gold, 0, -0.064, 0, 0.066, 0.066, 0.074, ring).rotation.x =
      Math.PI / 2;
  if (!bride) sleeveButtons(base, s);
  if (joined) return joinedHand(parent, hand, bride);
  part(base, skin, 0, 0.012, 0, 0.94, 0.89, 1.15, palm);
  part(
    base,
    skin,
    -s * 0.042,
    0.009,
    0.037,
    0.055,
    0.088,
    0.052,
    ball,
  ).rotation.z = s * 0.47;
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.024;
    part(
      base,
      skin,
      x,
      0.047,
      0.014,
      0.03,
      relaxed ? 0.078 : 0.059,
      0.059,
      ball,
    );
  }
}

function sleeveButtons(base: T.Group, s: number) {
  for (let i = 0; i < 3; i++) {
    const y = -0.085 - i * 0.024;
    part(base, 0x3c261c, s * 0.067, y, 0.011, 0.014, 0.019, 0.019, bud);
    part(base, gold, s * 0.073, y, 0.011, 0.006, 0.009, 0.009, bud);
  }
}

export function shoes(
  person: T.Group,
  ankle: Point,
  bride: boolean,
  raised: boolean,
) {
  const foot = group(person, ankle[0], 0.078, ankle[2] + 0.054);
  foot.rotation.y = ankle[0] * 0.72;
  if (raised) {
    foot.rotation.x = 1.26;
    foot.position.y = 0.15;
    foot.position.z -= 0.11;
  }
  const leather = bride ? ivory : 0x4c2418;
  part(foot, leather, 0, 0, 0.014, 0.181, 0.132, 0.302, ball);
  part(foot, leather, 0, 0.035, -0.041, 0.171, 0.137, 0.177, ball);
  part(
    foot,
    bride ? 0xba8649 : 0x301920,
    0,
    -0.052,
    0.014,
    0.182,
    0.046,
    0.302,
    ball,
  );
  if (bride) {
    for (const d of [-1, 1])
      part(
        foot,
        0xedc283,
        d * 0.027,
        0.059,
        0.082,
        0.066,
        0.036,
        0.044,
        ball,
      ).rotation.y = d * 0.37;
    part(foot, ivory, 0, 0.072, 0.082, 0.032, 0.032, 0.032, ball);
  } else {
    for (let i = 0; i < 3; i++)
      limb(
        foot,
        0xa46a3a,
        [-0.044, 0.081 - i * 0.006, 0.017 * i + 0.019],
        [0.044, 0.081 - i * 0.006, 0.017 * i + 0.019],
        0.008,
      );
  }
}
