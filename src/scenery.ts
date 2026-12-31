import { aura } from "./light";
import * as T from "three";
import {
  group,
  part,
  limb,
  batch,
  ball,
  bud,
  cylinder,
  ring,
  flower,
  ivory,
  wine,
  pine,
  gold,
} from "./model";
import { stationFacade } from "./station";
import type { starts } from "./journey";
type Chapter = keyof typeof starts;
const canopy = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const band = new T.TorusGeometry(1, 0.138, 16, 72);
const diamond = new T.OctahedronGeometry(0.03);

function arch(parent: T.Group) {
  const gate = group(parent, 0, 0, -0.74);
  for (const s of [-1, 1]) {
    part(gate, gold, s * 1.59, 1, 0, 0.086, 2, 0.086, cylinder);
    for (let i = 0; i <= 14; i++) {
      const a = (i * Math.PI) / 28;
      const x = s * 1.59 * Math.cos(a),
        y = 1.81 + 1.59 * Math.sin(a);
      part(gate, pine, x, y, 0, 0.48, 0.426, 0.355, bud);
      flower(gate, x, y, 0.158, 0.3);
      flower(gate, x + 0.085 * s, y + 0.16, 0.175, 0.193);
    }
    for (let i = 0; i < 8; i++) {
      const x = s * (1.59 + 0.07 * Math.sin(i * 2));
      part(gate, pine, x, 0.233 * i, 0, 0.36, 0.41, 0.32, bud);
      flower(gate, x, 0.233 * i, 0.152, 0.216);
    }
    part(
      gate,
      gold,
      s * 0.254,
      3.416,
      0.254,
      0.586,
      0.253,
      0.18,
      ball,
    ).rotation.z = s * 0.51;
  }
}

function picnic(parent: T.Group) {
  part(parent, ivory, 0, 0.003, 0, 3.45, 0.008, 1.91);
  for (let i = -7; i <= 7; i++)
    part(parent, 0xe09564, i * 0.22, 0.009, 0, 0.071, 0.002, 1.89);
  for (let i = -4; i <= 4; i++)
    part(parent, 0xeaab80, 0, 0.011, i * 0.211, 3.45, 0.002, 0.06);
  part(parent, 0x90512b, 1.281, 0.164, -0.16, 0.51, 0.321, 0.409, cylinder);
  part(parent, 0xbf7740, 1.281, 0.337, -0.16, 0.234, 0.232, 0.374, ring);
  for (let i = 0; i < 5; i++)
    part(
      parent,
      gold,
      1.281,
      0.068 * i + 0.036,
      -0.16,
      0.512,
      0.011,
      0.415,
      cylinder,
    );
  for (let i = 0; i < 5; i++) {
    const x = 1.274 + Math.sin(i * 3) * 0.16;
    part(
      parent,
      i % 2 ? wine : 0xffba32,
      x,
      0.347,
      -0.13 + Math.cos(i * 4) * 0.098,
      0.14,
      0.133,
      0.133,
      ball,
    );
  }
  const mill = group(parent, 4.55, 0.1, -8);
  part(mill, ivory, 0, 0.94, 0, 0.95, 1.89, 0.95, cylinder);
  part(mill, wine, 0, 1.98, 0, 1.1, 0.72, 1.1, ball);
  for (let i = 0; i < 2; i++)
    part(mill, 0x774728, 0, 1.73, 0.594, 0.207, 2.78, 0.054).rotation.z =
      0.58 + (i * Math.PI) / 2;
  part(mill, gold, 0, 1.73, 0.611, 0.24, 0.24, 0.192, ball);
}

function rainBridge(parent: T.Group) {
  for (let i = -20; i <= 13; i++)
    part(
      parent,
      i % 2 ? 0x796058 : 0x9b8075,
      0,
      -0.077,
      i * 0.312,
      3.4,
      0.15,
      0.304,
    );
  for (const s of [-1, 1]) {
    for (let i = -5; i < 4; i++) {
      part(parent, 0xb18a6c, s * 1.64, 0.355, i * 1.073, 0.211, 0.853, 0.211);
      part(parent, gold, s * 1.64, 0.79, i * 1.073, 0.207, 0.207, 0.207, ball);
    }
    part(parent, 0xc09162, s * 1.64, 0.61, 0, 0.147, 0.124, 10);
  }
  part(parent, 0x43222e, 0, 1.786, 0.247, 0.035, 1.396, 0.035, cylinder);
  part(parent, wine, 0, 2.283, 0.247, 1.234, 0.402, 1.144, canopy);
  part(parent, gold, 0, 2.682, 0.247, 0.064, 0.118, 0.064, cylinder);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    part(
      parent,
      wine,
      Math.sin(a) * 0.99,
      2.283,
      0.247 + Math.cos(a) * 0.912,
      0.653,
      0.173,
      0.495,
      ball,
    ).rotation.y = a;
  }
}

function trees(parent: T.Group, autumn: boolean, s: number) {
  for (let i = 0; i < 19; i++) {
    const x = s * (3.94 + Math.abs(Math.sin(i * 29)) * 10);
    const z = -1 - i * 0.57;
    part(
      parent,
      autumn ? 0x9e603b : 0x577642,
      x,
      -0.32,
      z,
      4.64,
      1.385,
      4.9,
      bud,
    );
    const h = 1.7 + 1.6 * Math.sin(i * 4) ** 2;
    part(parent, 0x693821, x, h * 0.26, z, 0.19, h, 0.19, cylinder);
    part(
      parent,
      autumn ? 0xb15025 : 0x35583b,
      x,
      h * 0.656,
      z,
      1.78,
      h * 0.926,
      1.82,
      bud,
    );
    part(
      parent,
      autumn ? 0xe38b32 : 0x688045,
      x + 0.25,
      h * 0.75,
      z,
      1.39,
      h * 0.754,
      1.41,
      bud,
    );
  }
}

function garden(parent: T.Group, chapter: Chapter) {
  const autumn = chapter === "rain",
    summer = chapter === "summer";
  for (const s of [-1, 1]) {
    trees(parent, autumn, s);
    for (let i = 0; i < 43; i++) {
      const z = 2.52 - (i % 13) * 0.511;
      const x =
        s * (1.75 + Math.sin(i * 32) * 0.35 + Math.floor(i / 13) * 0.433);
      const h = 0.26 + 0.42 * Math.sin(i * 1.71) ** 2;
      part(
        parent,
        i % 3 ? 0x466336 : 0x688040,
        x,
        0.032,
        z,
        0.754,
        h * 1.41,
        0.66,
        bud,
      );
      if (autumn) continue;
      limb(parent, pine, [x, 0.079, z], [x, h, z], 0.025);
      flower(
        parent,
        x,
        h,
        z,
        summer ? 0.309 : 0.169,
        summer ? 0xffb717 : ivory,
      );
    }
  }
}

function hills(parent: T.Group, chapter: Chapter) {
  const night = chapter === "proposal";
  const lake = night || chapter === "summer" || chapter === "rain";
  const grass = night ? 0x394b36 : 0x82a44b;
  const stone = 0xd6ab85;
  part(parent, night ? 0x1c3357 : 0x4d969c, 0, -0.19, -4, 50, 0.15, 36);
  for (let i = -8; i <= 8; i++) {
    const height = 2.7 + 4 * Math.cos(i * 2.5) ** 2;
    part(
      parent,
      lake ? 0x64814e : 0x567d52,
      i * 2.5,
      -0.19,
      -12 + Math.sin(i) * 2,
      7,
      height,
      5,
      bud,
    );
  }
  if (chapter === "rain") return;
  part(
    parent,
    lake ? grass : stone,
    0,
    -0.144,
    lake ? 2.84 : 0,
    20,
    0.285,
    lake ? 8.74 : 13,
  );
  if (!lake)
    for (let i = -10; i <= 7; i++)
      part(parent, ivory, 0, 0.001, i * 0.5, 2.55, 0.002, 0.49);
  if (night) {
    for (const x of [-1.317, 1.421]) {
      part(parent, gold, x, 0.231, 0.63, 0.205, 0.381, 0.209);
      part(parent, 0xffba42, x, 0.231, 0.639, 0.212, 0.261, 0.22);
      part(parent, 0x533327, x, 0.454, 0.63, 0.25, 0.12, 0.25, ball);
    }
  }
}

export function surroundings(parent: T.Object3D, chapter: Chapter) {
  const set = group(parent);
  hills(set, chapter);
  garden(set, chapter);
  if (chapter === "summer") picnic(set);
  if (chapter === "rain") rainBridge(set);
  if (chapter === "ceremony" || chapter === "ending") arch(set);
  batch(set);
  if (["meeting", "ceremony", "ending"].includes(chapter)) {
    const station = stationFacade(parent);
    station.position.z = -4.5;
  }
  if (chapter === "proposal") {
    for (const x of [-1.317, 1.421])
      aura(parent, x, 0.23, 0.79, 1.14, 0xffa72c);
    aura(parent, -1.94, 3.41, -5, 2.85, 0xffe3ac);
    const moon = new T.Mesh(
      ball,
      new T.MeshBasicMaterial({
        color: 0xffeabe,
        toneMapped: false,
        fog: false,
      }),
    );
    moon.position.set(-1.94, 3.41, -5);
    moon.scale.setScalar(0.816);
    parent.add(moon);
  }
}

export function weddingBands(parent: T.Object3D) {
  const pair = group(parent, 0, 1.278, 0.312);
  for (const s of [-1, 1]) {
    const hoop = part(pair, gold, s * 0.053, 0, 0, 0.083, 0.083, 0.113, band);
    hoop.rotation.y = s * 0.435;
    hoop.rotation.x = s * 0.3;
  }
  part(pair, ivory, 0.06, 0.092, 0.021, 1, 1, 1, diamond);
  return pair;
}
