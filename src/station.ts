import * as T from "three";
import {
  group,
  part,
  batch,
  limb,
  ball,
  cylinder,
  ring,
  ivory,
  pine,
  gold,
  wine,
  flower,
} from "./model";

function clock(hall: T.Group) {
  const tower = group(hall, 0, 3.72, 0);
  part(tower, ivory, 0, -1.48, 0, 2.55, 4.48, 2.6);
  for (const s of [-1, 1]) {
    part(tower, ivory, s * 0.52, 0.68, 0, 1.48, 1.48, 2.58).rotation.z =
      Math.PI / 4;
    part(tower, pine, s * 0.74, 1.22, 0, 2.24, 0.2, 3.06).rotation.z =
      -s * 0.65;
    part(tower, gold, s * 0.74, 1.22, 1.54, 2.24, 0.074, 0.09).rotation.z =
      -s * 0.65;
    part(tower, gold, s * 1.21, -1.38, 1.32, 0.09, 4.64, 0.12);
  }
  part(tower, gold, 0, 2.14, 0, 0.083, 1.03, 0.083, cylinder);
  part(tower, gold, 0, 2.35, 0, 0.34, 0.42, 0.34, ball);
  part(tower, pine, 0, 0, 1.32, 2.09, 2.09, 0.12, ball);
  part(tower, ivory, 0, 0, 1.4, 1.85, 1.85, 0.1, ball);
  part(tower, gold, 0, 0, 1.45, 0.94, 0.94, 1.2, ring);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    part(
      tower,
      wine,
      Math.sin(a) * 0.775,
      Math.cos(a) * 0.775,
      1.48,
      0.046,
      0.14,
      0.04,
    ).rotation.z = -a;
  }
  limb(tower, wine, [0, 0, 1.49], [-0.39, 0.29, 1.49], 0.072);
  limb(tower, wine, [0, 0, 1.49], [0.52, 0.49, 1.49], 0.055);
  part(tower, gold, 0, 0, 1.54, 0.15, 0.15, 0.105, ball);
}

function portal(parent: T.Group, x: number, z: number) {
  const door = group(parent, x, 0, z);
  part(door, pine, 0, 0.84, 0, 1.22, 1.68, 0.13);
  part(door, pine, 0, 1.64, 0, 1.22, 1.22, 0.13, ball);
  part(door, 0xffbd58, 0, 1.65, 0.065, 1.01, 1.01, 0.05, ball);
  for (const s of [-1, 1]) {
    part(door, 0xffbe69, s * 0.26, 1.18, 0.086, 0.47, 0.99, 0.04);
    part(door, gold, s * 0.58, 0.86, 0.091, 0.05, 1.72, 0.05);
    part(door, gold, s * 0.26, 0.37, 0.091, 0.4, 0.41, 0.05);
    part(door, wine, s * 0.26, 0.37, 0.116, 0.35, 0.36, 0.03);
  }
  part(door, pine, 0, 1.26, 0.12, 0.05, 1.75, 0.06);
  part(door, pine, 0, 1.65, 0.12, 1.12, 0.074, 0.06);
  part(door, gold, 0, 1.66, 0.085, 0.57, 0.57, 0.5, ring);
}

export function stationFacade(parent: T.Object3D) {
  const hall = group(parent);
  part(hall, 0xf3d6a3, 0, 1.36, 0, 12, 2.72, 2);
  part(hall, ivory, 0, 0.14, 0, 12.4, 0.28, 2.24);
  for (const s of [-1, 1]) {
    part(hall, pine, 0, 3, s * 0.81, 12.69, 0.22, 1.95).rotation.x = s * 0.42;
    for (let i = -28; i <= 28; i++)
      part(
        hall,
        0x427563,
        i * 0.221,
        3.1,
        s * 0.81,
        0.066,
        0.108,
        1.95,
      ).rotation.x = s * 0.42;
    part(hall, gold, 0, 2.61, s * 1.69, 12.79, 0.14, 0.16);
    for (const x of [1.51, 3.11, 4.72, 6.1]) {
      part(hall, pine, s * x, 1.28, 1.56, 0.146, 2.65, 0.146, cylinder);
      for (const h of [0.24, 2.28, 2.5])
        part(hall, gold, s * x, h, 1.56, 0.258, 0.14, 0.258, cylinder);
      for (let i = 0; i < 4; i++)
        flower(hall, s * x + i * 0.12 - 0.16, 2.52 - 0.1 * (i % 2), 1.73, 0.25);
    }
    for (const x of [2.28, 3.89, 5.37]) portal(hall, x * s, 1);
  }
  clock(hall);
  portal(hall, 0, 1.33);
  return batch(hall);
}
