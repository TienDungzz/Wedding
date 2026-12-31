import * as T from "three";
import { group, part, ball, bud, gold, ivory, cylinder, flower } from "./model";
import { painted } from "./hallMaterials";

function lace() {
  const map = painted(256, 512, (c) => {
    c.fillStyle = "#fff7e9";
    c.fillRect(0, 0, 256, 512);
    c.strokeStyle = "#dcb28a";
    c.lineWidth = 2;
    for (const h of [366, 372, 466, 480, 488]) {
      c.beginPath();
      for (let i = 0; i <= 256; i++)
        c.lineTo(i, h + Math.cos((i * Math.PI) / 32) * 5);
      c.stroke();
    }
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(16 + i * 32, i % 2 ? 422 : 397);
      c.fillStyle = "#ddb58e";
      for (let j = 0; j < 6; j++) {
        c.rotate(Math.PI / 3);
        c.beginPath();
        c.ellipse(0, 11, 3, 7, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    c.fillStyle = "#f4cd9d";
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 6; j++) {
        c.beginPath();
        c.arc(9 + 41 * i + 16 * (j % 2), 42 + 58 * j, 2.6, 0, Math.PI * 2);
        c.fill();
      }
  });
  map.wrapS = T.RepeatWrapping;
  map.repeat.x = 6;
  return new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    roughness: 0.91,
    bumpMap: map,
    bumpScale: 0.004,
  });
}

function folds() {
  const geo = new T.PlaneGeometry(1, 1, 144, 22);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = 2 * Math.PI * uv.getX(i);
    const t = 1 - uv.getY(i);
    const r =
      0.168 +
      0.265 * t ** 1.27 +
      (0.008 + 0.028 * t) * Math.cos(16 * a + t * 0.45) +
      0.008 * t * Math.sin(7 * a);
    const y = 0.188 - t * 0.714 + 0.011 * t ** 5 * Math.cos(24 * a);
    position.setXYZ(i, r * Math.sin(a), y, r * Math.cos(a));
  }
  geo.computeVertexNormals();
  return geo;
}
const skirt = folds(),
  silk = lace();
const sash = new T.CylinderGeometry(0.185, 0.198, 0.052, 48);

export function dress(torso: T.Group, wedding: boolean, picnic: boolean) {
  part(torso, ivory, 0, 0.302, 0, 0.413, 0.631, 0.344, ball);
  const gown = part(torso, ivory, 0, 0, 0, 1, 1, 1, skirt);
  gown.material = silk;
  if (wedding) {
    gown.scale.set(1.29, 1.37, 1.29);
    gown.position.y = -0.069;
  } else if (picnic) {
    gown.scale.set(1.24, 0.51, 1.2);
    gown.position.set(0, 0.092, 0.139);
  }
  part(torso, 0xe2b980, 0, 0.177, 0, 1, 1, 0.886, sash);
  for (const s of [-1, 1]) {
    const puff = part(
      torso,
      ivory,
      s * 0.21,
      0.464,
      0.005,
      0.222,
      0.238,
      0.222,
      ball,
    );
    puff.rotation.z = s * 0.24;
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
    flower(torso, s * 0.161, 0.522, 0.143, 0.072);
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
    [0.237, 0.212],
    [0.241, 0.38],
    [0.26, 0.495],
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
  [0.073, 0.61, 0.133],
  [0.175, 0.536, 0.143],
  [0.13, 0.48, 0.171],
  [0.179, 0.474, 0.15],
  [0.004, 0.208, 0.192],
  [0.059, 0.487, 0.197],
]);
const front = panel([
  [-0.105, 0.583, 0.155],
  [0, 0.18, 0.187],
  [0.105, 0.583, 0.155],
  [0, 0.576, 0.212],
]);
const collar = panel([
  [0.01, 0.562, 0.221],
  [0.074, 0.478, 0.202],
  [0.115, 0.572, 0.17],
  [0.075, 0.614, 0.167],
]);
function fabric(torso: T.Group, shape: T.BufferGeometry, color: number, s = 1) {
  const cloth = part(torso, color, 0, 0, 0, 1, 1, 1, shape);
  cloth.material = cloth.material.clone();
  cloth.material.side = T.DoubleSide;
  if (s === -1) cloth.geometry = shape.clone().scale(-1, 1, 1);
}

export function suit(torso: T.Group, color: number, wedding: boolean) {
  const trim = wedding ? 0x39323a : 0x768962;
  part(torso, color, 0, 0, 0, 1, 1, 0.732, coat);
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
      0xb9a48e,
      0,
      0.315 + i * 0.079,
      0.204,
      0.013,
      0.013,
      0.011,
      ball,
    );
  boutonniere(torso);
}

function boutonniere(torso: T.Group) {
  const pin = group(torso, -0.149, 0.426, 0.164);
  for (const s of [-1, 1])
    part(pin, 0x3a6336, s * 0.023, 0, 0, 0.026, 0.119, 0.02, ball).rotation.z =
      -s * 0.42;
  flower(pin, 0, 0.017, 0.018, 0.085);
  flower(pin, 0.032, -0.011, 0.027, 0.055);
}
