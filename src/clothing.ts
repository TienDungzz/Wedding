import * as T from "three";
import { group, part, ball, bud, gold, ivory, cylinder, flower } from "./model";
import { turned, smoothSeam } from "./fabric";
import { tailoredCoat } from "./jacket";
import { blouse, silk } from "./embroidery";

function folds() {
  const geo = new T.PlaneGeometry(1, 1, 192, 32);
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
  smoothSeam(geo);
  return geo;
}
const skirt = folds();
const sash = turned([
  [0.174, 0.146],
  [0.199, 0.15],
  [0.194, 0.162],
  [0.189, 0.187],
  [0.19, 0.199],
  [0.174, 0.205],
]);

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
  part(torso, 0xe2b980, 0, 0, 0, 1, 1, 0.886, sash);
  if (!wedding)
    for (const s of [-1, 1]) flower(torso, s * 0.161, 0.506, 0.112, 0.071);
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

function waist(torso: T.Group) {
  part(torso, 0x482311, 0, 0.102, 0, 0.385, 0.174, 0.21, ball);
  part(torso, 0x33190e, 0, 0.147, 0, 0.392, 0.059, 0.295, cylinder);
  part(torso, gold, 0, 0.147, 0.167, 0.098, 0.067, 0.015);
  part(torso, 0x3a1b0f, 0, 0.147, 0.177, 0.075, 0.045, 0.009);
  part(torso, gold, 0.012, 0.147, 0.184, 0.055, 0.009, 0.009);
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
  const piece = part(torso, 0x271e21, 0, 0.536, 0.202, 1, 1, 1, tie);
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
  tailoredCoat(torso, color, wedding, walking);
  if (walking) waist(torso);
  else boutonniere(torso);
  if (wedding) {
    for (const side of [-1, 1]) wing(torso, side);
    part(torso, 0x120e19, 0, 0.536, 0.206, 0.052, 0.063, 0.05, ball);
  }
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
