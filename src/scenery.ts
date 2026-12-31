import { backdrop, nursery } from "./garden";
import { masonry, meadow, paving, randomStream, water } from "./surfaces";
import { aura, glow } from "./light";
import * as T from "three";
import {
  group,
  part,
  batch,
  flower,
  ball,
  cylinder,
  ring,
  ivory,
  wine,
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
  const mill = group(parent, 3.32, 0, -8);
  part(mill, 0x55622f, 0, -0.29, 0, 5.2, 0.72, 2.28, ball);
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
      -0.088,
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

function rootShadows(scene: T.Scene, bases: number[][]) {
  const material = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.68,
    map: glow,
    color: 0x251b0d,
    depthWrite: false,
  });
  const shade = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    material,
    bases.length,
  );
  const basis = new T.Object3D();
  basis.rotation.x = -Math.PI / 2;
  bases.forEach(([x, z, w], i) => {
    basis.position.set(x, 0.009, z);
    basis.scale.set(w * 1.9, w * 1.13, 1);
    basis.updateMatrix();
    shade.setMatrixAt(i, basis.matrix);
  });
  scene.add(shade);
}

function beds(parent: T.Scene, chapter: Chapter) {
  const bases: number[][] = [];
  const autumn = chapter === "rain",
    summer = chapter === "summer";
  const night = chapter === "proposal";
  const garden = nursery(parent, night);
  const random = randomStream(184);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = s * (3.44 + random() * 7.2);
      const h = 1.52 + random() * 2.21;
      const z = -2.3 - random() * 3;
      const kind = autumn ? "maple" : i % 3 ? "orchard" : "cypress";
      garden.add(kind, x, -0.26, z, h * (kind === "cypress" ? 0.88 : 1.15), h);
      garden.add("rose", x, -0.25, z + 0.28, 1.48, 1.013);
    }
    for (let i = 0; i < 90; i++) {
      const z = 3.61 - random() * 6.3;
      const x = s * ((autumn ? 1.88 : night ? 1.91 : 1.58) + random() * 1.72);
      const h = 0.304 + random() ** 2 * 0.37;
      bases.push([x, z, h * 1.26]);
      garden.add(
        summer && i % 3 ? "sunflower" : "rose",
        x,
        -h * 0.138,
        z,
        h * 1.18,
        h,
      );
    }
    for (let i = 0; i < 16; i++) {
      const x = s * ((summer || night ? 0.48 : 1.19) + random() * 1.67);
      const z = 2.17 + random() * 1.46;
      if (!autumn) bases.push([x, z, 0.57]);
      if (!autumn)
        garden.add(
          summer ? "sunflower" : "rose",
          x,
          -0.088,
          z,
          0.64,
          0.26 + random() * 0.24,
        );
    }
  }
  if (chapter === "ceremony" || chapter === "ending") garland(garden);
  if (summer || night) wildflowers(parent, night);
  garden.plant();
  rootShadows(parent, bases);
}

function wildflowers(scene: T.Scene, night: boolean) {
  const plants = group(scene);
  const random = randomStream(394);
  for (let i = 0; i < 84; i++) {
    const x = 3.8 * random() - 1.9,
      z = 1.11 + random() * 3.64;
    const w = 0.036 + random() ** 2 * 0.105;
    const h = 0.027 + random() * 0.089;
    part(plants, 0x425520, x, h / 2, z, 0.011, h, 0.011);
    const head = flower(plants, x, h, z, w, night || i % 4 ? ivory : 0xf7b02d);
    head.rotation.set(-0.23 - random() * 0.92, random() - 0.5, i * 0.68);
  }
  batch(plants);
}

function garland(garden: ReturnType<typeof nursery>) {
  for (const s of [-1, 1]) {
    for (let j = 0; j < 26; j++) {
      const angle = (Math.max(0, j - 9) * Math.PI) / 32;
      const y = j < 9 ? j * 0.205 : 1.81 + 1.59 * Math.sin(angle);
      const w = 0.41 + 0.19 * Math.sin(2.79 * j) ** 2;
      garden.add(
        "rose",
        s * 1.59 * Math.cos(angle),
        y - w * 0.48,
        -0.67 + j * 0.003 + s * 0.002,
        w,
        w,
      );
    }
  }
}

function aisle(parent: T.Scene) {
  const carpet = new T.Mesh(
    new T.PlaneGeometry(2.17, 9),
    new T.MeshStandardMaterial({ color: 0xffe8c3 }),
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.005, 1.7);
  parent.add(carpet);
  const frame = group(parent);
  for (const s of [-1, 1]) {
    part(frame, gold, s * 1.06, 0.007, 1.71, 0.035, 0.005, 9);
    for (const z of [-1.84, -0.17, 1.246, 2.424, 3.77]) {
      const x = s * 1.24;
      part(frame, gold, x, 0.151, z, 0.185, 0.295, 0.185);
      part(frame, 0xffffad, x, 0.165, z, 0.189, 0.208, 0.19);
      part(frame, gold, x, 0.313, z, 0.219, 0.092, 0.212, ball);
      aura(parent, x, 0.169, z + 0.109, 0.93, 0xffc460);
    }
  }
  batch(frame);
}

function landscape(parent: T.Scene, chapter: Chapter) {
  backdrop(parent, chapter);
  const night = chapter === "proposal";
  const summer = chapter === "summer";
  if (night || summer || chapter === "rain") {
    water(parent, -0.124, false, night);
    if (chapter === "rain") paving(parent, 3.3, 12, -1, masonry(true));
    else paving(parent, 19, 8, 2.59, meadow(night));
  } else paving(parent, 22, 13, 0, masonry());
  if (chapter === "ceremony" || chapter === "ending") aisle(parent);
  beds(parent, chapter);
}

function lanterns(parent: T.Group) {
  for (const x of [-1.18, 1.215]) {
    part(parent, gold, x, 0.231, 0.63, 0.205, 0.381, 0.209);
    part(parent, 0xffba42, x, 0.231, 0.639, 0.212, 0.261, 0.22);
    part(parent, 0x533327, x, 0.454, 0.63, 0.25, 0.12, 0.25, ball);
  }
}

export function surroundings(parent: T.Scene, chapter: Chapter) {
  const set = group(parent);
  landscape(parent, chapter);
  if (chapter === "proposal") lanterns(set);
  if (chapter === "summer") picnic(set);
  if (chapter === "rain") rainBridge(set);
  if (chapter === "ceremony" || chapter === "ending") arch(set);
  batch(set);
  if (["meeting", "ceremony", "ending"].includes(chapter)) {
    const station = stationFacade(parent);
    station.position.z = -5.6;
    station.scale.setScalar(0.78);
  }
  if (chapter === "proposal") {
    for (const x of [-1.18, 1.215]) aura(parent, x, 0.23, 0.79, 1.14, 0xffa72c);
    aura(parent, -1.89, 2.48, -5, 2.85, 0xffe3ac);
    const moon = new T.Mesh(
      ball,
      new T.MeshBasicMaterial({
        color: 0xffeabe,
        toneMapped: false,
        fog: false,
      }),
    );
    moon.position.set(-1.89, 2.48, -5);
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
