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

export function dress(torso: T.Group, wedding: boolean, picnic: boolean) {
  blouse(torso, wedding);
  const gown = part(torso, ivory, 0, 0, 0, 1, 1, 1, skirt);
  gown.material = silk;
  if (wedding) {
    gown.scale.set(1.42, 1.37, 1.42);
    gown.position.y = -0.069;
  } else if (picnic) {
    gown.scale.set(1.24, 0.51, 1.2);
    gown.position.set(0, 0.092, 0.139);
  }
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
    part(torso, ivory, s * 0.132, 0.528, 0.072, 0.164, 0.115, 0.133, ball);
    flower(torso, s * 0.161, 0.515, 0.143, 0.089);
  }
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.194;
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
  flower(torso, 0.115, 0.18, 0.154, 0.086);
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
  [0.073, 0.605, 0.08],
  [0.175, 0.536, 0.124],
  [0.13, 0.48, 0.184],
  [0.179, 0.474, 0.15],
  [0.004, 0.208, 0.198],
  [0.059, 0.487, 0.219],
]);
const front = panel([
  [-0.105, 0.583, 0.213],
  [0, 0.18, 0.191],
  [0.105, 0.583, 0.213],
  [0, 0.584, 0.213],
]);
const collar = panel([
  [0.01, 0.562, 0.221],
  [0.074, 0.478, 0.226],
  [0.115, 0.555, 0.15],
  [0.075, 0.616, 0.085],
  [0.004, 0.621, 0.126],
]);
function fabric(torso: T.Group, shape: T.BufferGeometry, color: number, s = 1) {
  const cloth = part(torso, color, 0, 0, 0, 1, 1, 1, shape);
  cloth.material = cloth.material.clone();
  cloth.material.side = T.DoubleSide;
  if (s === -1) cloth.geometry = shape.clone().scale(-1, 1, 1);
}

export function suit(torso: T.Group, color: number, wedding: boolean) {
  const trim = wedding ? 0x39323a : 0x627849;
  wool(part(torso, color, 0, 0, 0, 1, 1, 0.732, coat));
  part(torso, ivory, 0, 0.591, 0.018, 0.215, 0.092, 0.231, cylinder);
  fabric(torso, front, ivory);
  for (const s of [-1, 1]) {
    fabric(torso, lapel, trim, s);
    fabric(torso, collar, ivory, s);
    if (wedding)
      part(
        torso,
        0x221a22,
        s * 0.052,
        0.526,
        0.226,
        0.125,
        0.073,
        0.064,
        ball,
      ).rotation.z = s * 0.175;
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
  if (wedding)
    part(torso, 0x120e19, 0, 0.528, 0.236, 0.046, 0.052, 0.052, ball);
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
