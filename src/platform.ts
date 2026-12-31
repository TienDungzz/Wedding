import * as T from "three";
import {
  part,
  group,
  limb,
  ball,
  cylinder,
  gold,
  ring,
  flower,
  bud,
} from "./model";
import { aura, contact } from "./light";

const enamel = 0x1d3a31;
const lanternShape = new T.CylinderGeometry(0.122, 0.078, 0.29, 6);
const cap = new T.CylinderGeometry(0.039, 0.164, 0.106, 6);
const bulb = new T.MeshBasicMaterial({ color: 0xfff5c5, toneMapped: false });
const vase = new T.CylinderGeometry(0.153, 0.093, 0.242, 16);

function lamp(hall: T.Group, frame: T.Group, x: number, z: number) {
  const pole = group(frame, x, 0.54, z);
  part(pole, enamel, 0, 1.08, 0, 0.06, 2.16, 0.06, cylinder);
  for (const [h, w, l] of [
    [0.04, 0.23, 0.08],
    [0.18, 0.135, 0.22],
    [0.32, 0.168, 0.058],
    [0.38, 0.101, 0.08],
    [1.91, 0.102, 0.07],
    [2, 0.159, 0.1],
  ]) {
    part(pole, gold, 0, h, 0, w, l, w, cylinder);
  }
  part(pole, gold, 0, 2.39, 0, 1, 1, 1, cap);
  part(pole, gold, 0, 2.47, 0, 0.072, 0.12, 0.072, ball);
  for (let i = 0; i < 6; i++) {
    const dx = Math.cos((i * Math.PI) / 3),
      dz = Math.sin((i * Math.PI) / 3);
    limb(
      pole,
      gold,
      [dx * 0.08, 2.05, dz * 0.08],
      [dx * 0.125, 2.34, dz * 0.125],
      0.015,
    );
  }
  const light = new T.Mesh(lanternShape, bulb);
  light.position.set(x, 2.736, z);
  hall.add(light);
  aura(hall, x, 2.74, z + 0.08, 1.12, 0xffbc48);
}

function bench(frame: T.Group, x: number, z: number, s: number) {
  const seat = group(frame, x, 0.54, z);
  seat.rotation.y = (-s * Math.PI) / 2;
  for (let i = 0; i < 5; i++) {
    const color = i % 2 ? 0xa25122 : 0xc97c36;
    part(seat, color, 0, 0.292, i * 0.071 - 0.143, 1.44, 0.046, 0.064);
    part(
      seat,
      color,
      0,
      0.36 + i * 0.067,
      -0.17 - i * 0.015,
      1.44,
      0.061,
      0.034,
    ).rotation.x = -0.21;
  }
  for (const dir of [-1, 1]) {
    const u = dir * 0.628;
    for (const k of [-1, 1]) {
      limb(seat, enamel, [u, 0, k * 0.19], [u, 0.29, k * 0.122], 0.049);
      part(seat, gold, u, 0.03, k * 0.19, 0.068, 0.047, 0.068, cylinder);
    }
    limb(seat, enamel, [u, 0.27, -0.18], [u, 0.67, -0.27], 0.042);
    const arm = part(seat, enamel, u, 0.39, 0, 0.176, 0.131, 0.39, ring);
    arm.rotation.y = Math.PI / 2;
    part(seat, gold, u, 0.509, 0, 0.045, 0.034, 0.374);
    part(seat, enamel, u, 0.254, 0, 0.055, 0.054, 0.372);
  }
}

function planter(frame: T.Group, x: number, z: number) {
  const pot = group(frame, x, 0.54, z);
  part(pot, 0xffecd2, 0, 0.126, 0, 1, 1, 1, vase);
  part(pot, gold, 0, 0.228, 0, 0.327, 0.035, 0.327, cylinder);
  for (let i = 0; i < 11; i++) {
    const u = Math.sin(i * 2.4),
      v = Math.cos(i * 2.4);
    const r = 0.182 * Math.sqrt(i / 11);
    const y = 0.473 - r * 0.85;
    part(
      pot,
      i % 2 ? 0x385932 : 0x6d802c,
      u * r,
      y - 0.066,
      v * r,
      0.139,
      0.174,
      0.15,
      bud,
    );
    const bloom = flower(pot, u * r, y, v * r, 0.128);
    bloom.rotation.order = "YXZ";
    bloom.rotation.set(-1.46 + r * 7, i * 2.4, i);
  }
}

export function furniture(hall: T.Group, frame: T.Group) {
  for (const side of [-1, 1]) {
    const x = side * 1.64;
    for (const z of [-5.8, -0.38, 6.78, 11.54]) {
      lamp(hall, frame, x, z);
      bench(frame, x, z + 1, side);
      planter(frame, x, z + 2.04);
      const shade = group(hall, x, 0.547, z + 1);
      contact(shade, 1.5, 3.97, 0);
    }
  }
}
