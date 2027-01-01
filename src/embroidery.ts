import * as T from "three";
import { painted, type Brush } from "./hallMaterials";
import { turned } from "./fabric";
import { skin } from "./portrait";
import { part, flower, ivory } from "./model";

// Reuse the same floral embroidery at three scales on the skirt, sleeves and veil.
function sprig(c: Brush, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = "#fffdf5";
  c.strokeStyle = "#ae8151";
  c.lineWidth = 2.4;
  for (let j = 0; j < 6; j++) {
    c.rotate(Math.PI / 3);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-20, -22, 0, -49, 8, -23);
    c.quadraticCurveTo(9, -12, 0, 0);
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(0, -13, 1.4, 8, 0, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(0, -38, 2.6, 3, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#dfb070";
  c.beginPath();
  c.arc(0, 0, 5, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function border(c: Brush, y: number) {
  for (const offset of [-8, 0, 8]) {
    c.beginPath();
    for (let i = 0; i <= 512; i++)
      c.lineTo(i, y + offset + Math.cos((i * Math.PI) / 64) * 15);
    c.strokeStyle = offset ? "#e3c396" : "#fffdf4";
    c.lineWidth = offset ? 3 : 9;
    c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    sprig(c, 64 + i * 128, y - 33, 1.21);
    sprig(c, 128 * i, y - 18, 0.64);
  }
}

function stitch(c: Brush, veil: boolean) {
  c.fillStyle = veil ? "#ffe9cf62" : "#f2d7bc";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) {
      const x = 32 + i * 64;
      const y = 26 + 51 * j;
      if ((i + j) % 2 === 0) sprig(c, x, y, 0.64);
      else {
        c.fillStyle = "#fffef5";
        c.beginPath();
        c.arc(x, y, 3, 0, Math.PI * 2);
        c.fill();
      }
    }
  border(c, 407);
  border(c, 479);
  if (veil) {
    for (const x of [5, 507]) {
      c.fillStyle = "#fffbec";
      c.fillRect(x - 3, 0, 6, 512);
      for (let j = 0; j < 6; j++)
        sprig(c, x === 5 ? 20 : 492, 40 + j * 53, 0.65);
    }
  }
}

function brocade(veil: boolean, repeat: number) {
  const map = painted(512, 512, (c) => stitch(c, veil));
  map.wrapS = T.RepeatWrapping;
  map.repeat.x = repeat;
  return new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    roughness: 0.83,
    bumpMap: map,
    bumpScale: veil ? 0.003 : 0.009,
    transparent: veil,
    depthWrite: !veil,
  });
}

export const silk = brocade(false, 6);
const net = brocade(true, 1);
const embroidered = brocade(false, 2);
const puff = turned(
  [
    [0.24, -0.48],
    [0.36, -0.46],
    [0.32, -0.39],
    [0.37, -0.334],
    [0.45, -0.231],
    [0.474, -0.07],
    [0.461, 0.12],
    [0.415, 0.272],
    [0.302, 0.4],
    [0.163, 0.47],
    [0.001, 0.482],
  ],
  0.076,
);
const piping = turned(
  [
    [0.33, -0.472],
    [0.359, -0.462],
    [0.365, -0.433],
    [0.355, -0.404],
    [0.315, -0.397],
  ],
  0.035,
);

const bodice = new T.SphereGeometry(0.5, 40, 32);

function shoulders() {
  const profile = [
    [0.173, 0.398],
    [0.19, 0.434],
    [0.226, 0.473],
    [0.264, 0.498],
    [0.253, 0.517],
    [0.216, 0.543],
    [0.13, 0.566],
    [0.08, 0.585],
    [0.062, 0.595],
  ];
  const geo = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    48,
  );
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(
      i,
      pos.getZ(i) * (0.53 + 0.24 * T.MathUtils.smoothstep(y, 0.513, 0.591)),
    );
  }
  geo.computeVertexNormals();
  return geo;
}
const yoke = shoulders();

export function blouse(torso: T.Group, wedding: boolean) {
  const top = part(torso, ivory, 0, 0.319, 0, 0.416, 0.541, 0.354, bodice);
  if (wedding) {
    top.material = embroidered;
    top.scale.set(0.419, 0.389, 0.382);
    top.position.y = 0.29;
    part(torso, skin, 0, 0, 0, 1, 1, 1, yoke);
  }
  for (const s of [-1, 1]) {
    const sleeve = part(
      torso,
      ivory,
      s * 0.213,
      wedding ? 0.435 : 0.463,
      0.006,
      0.233,
      wedding ? 0.134 : 0.223,
      0.226,
      puff,
    );
    sleeve.rotation.set(wedding ? -0.34 : -0.215, 0, s * 0.23);
    sleeve.material = embroidered;
    const band = part(torso, 0xf2d9aa, 0, 0, 0, 1, 1, 1, piping);
    band.scale.copy(sleeve.scale);
    band.position.copy(sleeve.position);
    band.rotation.copy(sleeve.rotation);
    if (wedding)
      for (let j = 0; j < 6; j++) {
        const a = j * 0.53;
        const f = flower(
          torso,
          s * (0.218 + 0.111 * Math.sin(a)),
          0.461 + 0.013 * Math.cos(j * 2),
          0.115 * Math.cos(a),
          0.061,
        );
        f.rotation.y = s * a;
      }
  }
}

function drape() {
  const geo = new T.PlaneGeometry(1, 1, 72, 36);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) * 2 - 1;
    const t = 1 - uv.getY(i);
    const fold = (0.019 + 0.059 * t) * Math.cos(u * 24 + t * 2);
    const width = 0.274 + 0.8 * t ** 0.85;
    const hem = Math.min(1, t * 1.18);
    const x = u * width;
    const y = 1.82 * (1 - hem) + 0.026 + 0.017 * Math.sin(u * 23) * t;
    const z =
      -0.108 -
      0.198 * (1 - u * u) -
      0.8 * t -
      0.82 * Math.max(0, t - 0.8) * 4 +
      fold;
    position.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

const train = drape();
export function bridalVeil(person: T.Group) {
  const veil = new T.Mesh(train, net);
  veil.renderOrder = 2;
  person.add(veil);
}
