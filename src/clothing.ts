import * as T from "three";
import { group, part, ball, bud, gold, ivory, cylinder, flower } from "./model";
import { wool } from "./tailoring";
import { blouse, silk } from "./embroidery";

function folds() {
  const geo = new T.PlaneGeometry(1, 1, 144, 22);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = 2 * Math.PI * uv.getX(i);
    const t = 1 - uv.getY(i);
    const r =
      0.168 +
      0.265 * t ** 1.27 +
      (0.008 + 0.044 * t) * Math.cos(16 * a + t * 0.45) +
      0.008 * t * Math.sin(7 * a);
    const y = 0.188 - t * 0.714 + 0.017 * t ** 5 * Math.cos(24 * a);
    position.setXYZ(i, r * Math.sin(a), y, r * Math.cos(a));
  }
  geo.computeVertexNormals();
  return geo;
}
const skirt = folds();
const sash = new T.CylinderGeometry(0.185, 0.198, 0.052, 48);

export function dress(
  torso: T.Group,
  skirtPivot: T.Group,
  wedding: boolean,
  picnic: boolean,
) {
  blouse(torso, wedding);
  const gown = part(skirtPivot, ivory, 0, 0, 0, 1, 1, 1, skirt);
  gown.material = silk;
  if (wedding) {
    gown.scale.set(1.42, 1.37, 1.42);
    gown.position.y = -0.069;
  } else if (picnic) {
    gown.scale.set(1.24, 0.51, 1.2);
    gown.position.set(0, 0.092, 0.139);
  }
  gown.position.y -= 0.177;
  part(torso, 0xe2b980, 0, 0.177, 0, 1, 1, 0.886, sash);
  for (const s of [-1, 1]) {
    part(
      torso,
      0xebcd9e,
      s * 0.233,
      0.389,
      0.029,
      0.17,
      0.028,
      0.169,
      cylinder,
    ).rotation.z = s * 0.24;
    if (wedding) continue;
    part(torso, ivory, s * 0.132, 0.528, 0.072, 0.164, 0.115, 0.133, ball);
    flower(torso, s * 0.161, 0.515, 0.143, 0.089);
  }
  necklineTrim(torso, wedding);
  flower(torso, 0.115, 0.18, 0.154, 0.086);
}

function necklineTrim(torso: T.Group, wedding: boolean) {
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.194;
    if (wedding) {
      const x = 0.21 * Math.sin(a),
        z = 0.163 * Math.cos(a);
      const lace = flower(
        torso,
        x,
        0.458 + 0.028 * Math.abs(Math.sin(a)),
        z,
        i % 2 ? 0.051 : 0.067,
      );
      lace.rotation.y = a;
      continue;
    }
    part(
      torso,
      ivory,
      0.16 * Math.sin(a),
      0.512 - 0.061 * Math.cos(a),
      0.151 * Math.cos(a),
      0.024,
      0.024,
      0.024,
      bud,
    );
  }
}

const coat = new T.LatheGeometry(
  [
    [0.01, -0.018],
    [0.232, -0.018],
    [0.257, -0.001],
    [0.258, 0.042],
    [0.218, 0.212],
    [0.241, 0.38],
    [0.27, 0.495],
    [0.235, 0.546],
    [0.172, 0.58],
    [0.109, 0.6],
    [0.008, 0.6],
  ].map(([x, y]) => new T.Vector2(x, y)),
  40,
);

function panel(vertices: number[][]) {
  const face = new T.BufferGeometry();
  face.setAttribute(
    "position",
    new T.Float32BufferAttribute(vertices.flat(), 3),
  );
  const indices = T.ShapeUtils.triangulateShape(
    vertices.map(([x, y]) => new T.Vector2(x, y)),
    [],
  );
  face.setIndex(indices.flat());
  face.computeVertexNormals();
  return face;
}

const lapel = panel([
  [0.077, 0.593, 0.102],
  [0.18, 0.531, 0.143],
  [0.126, 0.494, 0.192],
  [0.182, 0.477, 0.164],
  [0.004, 0.208, 0.198],
  [0.059, 0.487, 0.219],
]);
const front = panel([
  [-0.094, 0.562, 0.209],
  [0, 0.18, 0.191],
  [0.094, 0.562, 0.209],
  [0, 0.58, 0.211],
]);
const collar = panel([
  [0.004, 0.543, 0.22],
  [0.085, 0.479, 0.224],
  [0.106, 0.548, 0.183],
  [0.076, 0.608, 0.099],
  [0.046, 0.625, 0.111],
  [0.022, 0.571, 0.198],
]);
function fabric(torso: T.Group, shape: T.BufferGeometry, color: number, s = 1) {
  const cloth = part(torso, color, 0, 0, 0, 1, 1, 1, shape);
  cloth.material = cloth.material.clone();
  cloth.material.side = T.DoubleSide;
  if (s === -1) cloth.geometry = shape.clone().scale(-1, 1, 1);
  return cloth;
}

// Widen the opening towards the hem to reveal the shirt, belt and trouser waist.
function walkingJacket() {
  const geo = coat.clone();
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      u = geo.attributes.uv.getX(i);
    const radius = Math.hypot(pos.getX(i), pos.getZ(i));
    const gap =
      y < 0.21 ? 0.315 + (0.21 - y) * 1.94 : 0.315 + (y - 0.21) * 0.38;
    const a = gap + (Math.PI * 2 - gap * 2) * u;
    const hem = y < 0.03 ? 0.033 * (1 - Math.abs(Math.sin(a))) : 0;
    pos.setXYZ(i, radius * Math.sin(a), y + hem, radius * Math.cos(a));
  }
  geo.computeVertexNormals();
  return geo;
}
const openCoat = walkingJacket();
const openCollar = panel([
  [0.006, 0.434, 0.153],
  [0.089, 0.498, 0.194],
  [0.113, 0.452, 0.197],
  [0.092, 0.575, 0.142],
  [0.064, 0.608, 0.073],
  [0.05, 0.548, 0.139],
]);
const neckline = panel([
  [-0.067, 0.594, 0.143],
  [0, 0.422, 0.144],
  [0.067, 0.594, 0.143],
]);

function waist(torso: T.Group) {
  fabric(torso, neckline, 0xd98760);
  part(torso, 0xca955a, -0.009, 0.309, 0.139, 0.004, 0.251, 0.004);
  part(torso, 0xeabe8c, 0, 0.346, 0, 0.331, 0.404, 0.276, cylinder);
  part(torso, 0x482311, 0, 0.102, 0, 0.385, 0.174, 0.21, ball);
  part(torso, 0x33190e, 0, 0.147, 0, 0.442, 0.059, 0.317, cylinder);
  part(torso, gold, 0, 0.147, 0.167, 0.098, 0.067, 0.015);
  part(torso, 0x3a1b0f, 0, 0.147, 0.177, 0.075, 0.045, 0.009);
  part(torso, gold, 0.012, 0.147, 0.184, 0.055, 0.009, 0.009);
  for (let i = 0; i < 3; i++) {
    part(
      torso,
      gold,
      -0.107,
      0.096 + i * 0.061,
      0.161,
      0.023,
      0.023,
      0.014,
      ball,
    );
    part(
      torso,
      0x805934,
      0,
      0.212 + i * 0.091,
      0.145,
      0.011,
      0.011,
      0.008,
      ball,
    );
  }
}

// Fold each wing of the bow tie into pleats that tighten at the knot.
function bowTie() {
  const shape = new T.PlaneGeometry(1, 1, 16, 24);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const t = uv.getX(i),
      a = Math.PI * 2 * uv.getY(i);
    const fold = Math.sin(a) * (0.012 + 0.014 * t) * Math.sqrt(1 - t ** 14);
    const pleat = 0.009 * Math.sin(4.8 * Math.cos(a)) * (1 - t);
    position.setXYZ(
      i,
      0.009 + 0.094 * t,
      (0.016 + 0.041 * t) * Math.cos(a),
      fold + pleat - 0.007 * t,
    );
  }
  shape.computeVertexNormals();
  return shape;
}
const tie = bowTie();

function wing(torso: T.Group, side: number) {
  const piece = part(torso, 0x271e21, 0, 0.536, 0.234, 1, 1, 1, tie);
  piece.rotation.y = side === 1 ? 0 : Math.PI;
  piece.material = piece.material.clone();
  piece.material.side = T.DoubleSide;
}

export function suit(
  torso: T.Group,
  color: number,
  wedding: boolean,
  walking = false,
) {
  const trim = wedding ? 0x302b32 : 0x627849;
  wool(part(torso, color, 0, 0, 0, 1, 1, 0.732, walking ? openCoat : coat));
  if (walking) waist(torso);
  else {
    part(torso, ivory, 0, 0.58, 0.018, 0.213, 0.079, 0.237, cylinder);
    fabric(torso, front, ivory);
  }
  for (const s of [-1, 1]) {
    const fold = fabric(torso, lapel, trim, s);
    if (walking) {
      fold.scale.x = 0.82;
      fold.position.x = s * 0.043;
    }
    fabric(torso, walking ? openCollar : collar, ivory, s);
    if (wedding) wing(torso, s);
    const flap = part(
      torso,
      trim,
      s * 0.166,
      0.136,
      0.141,
      0.113,
      0.032,
      0.021,
    );
    flap.rotation.y = s * 0.53;
  }
  if (!walking) fastenings(torso, wedding);
}

function fastenings(torso: T.Group, wedding: boolean) {
  if (wedding) part(torso, 0x120e19, 0, 0.536, 0.24, 0.052, 0.063, 0.05, ball);
  for (let i = 0; i < 3; i++)
    part(
      torso,
      gold,
      0.008,
      0.054 + i * 0.084,
      0.19 - i * 0.005,
      0.03,
      0.03,
      0.016,
      ball,
    );
  for (let i = 0; i < 3; i++)
    part(
      torso,
      0x674737,
      0,
      0.315 + i * 0.079,
      0.2 + i * 0.0045,
      0.013,
      0.013,
      0.011,
      ball,
    );
  boutonniere(torso);
}

function boutonniere(torso: T.Group) {
  const pin = group(torso, -0.162, 0.47, 0.16);
  pin.rotation.y = -0.38;
  for (const s of [-1, 1])
    part(pin, 0x3a6336, s * 0.023, 0, 0, 0.026, 0.119, 0.02, ball).rotation.z =
      -s * 0.42;
  flower(pin, 0, 0.017, 0.018, 0.085);
  flower(pin, 0.032, -0.011, 0.027, 0.055);
}
