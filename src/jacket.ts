import * as T from "three";
import { part, ivory, ball, gold } from "./model";
import { turned } from "./fabric";
import { wool } from "./tailoring";

// Each row is height, half width and front-to-back radius. The shirt,
// pocket welts and lapels follow the same curved section as the jacket.
const outline = new T.CatmullRomCurve3(
  [
    [-0.018, 0.244, 0.166],
    [0.042, 0.246, 0.174],
    [0.18, 0.216, 0.163],
    [0.278, 0.218, 0.167],
    [0.41, 0.236, 0.184],
    [0.482, 0.244, 0.181],
    [0.523, 0.233, 0.168],
    [0.557, 0.187, 0.145],
    [0.578, 0.129, 0.116],
    [0.599, 0.086, 0.087],
  ].map((p) => new T.Vector3(...p)),
);

// A ring of vertices shares one profile sample.
const sections = new Map<number, { width: number; depth: number }>();
function section(y: number) {
  const row = sections.get(y);
  if (row) return row;
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 14; i++) {
    const t = (lo + hi) / 2;
    if (outline.getPoint(t).x < y) lo = t;
    else hi = t;
  }
  const { y: width, z: depth } = outline.getPoint((hi + lo) / 2);
  sections.set(y, { width, depth });
  return { width, depth };
}
const smooth = T.MathUtils.smoothstep;
const gap = (y: number, walking: boolean) =>
  walking
    ? 0.309 +
      0.4 * (1 - smooth(y, -0.045, 0.216)) +
      0.141 * smooth(y, 0.25, 0.565)
    : 0.427 * smooth(y, 0.195, 0.559);

function jacketPoint(y: number, angle: number, offset = 0) {
  const { width, depth } = section(y);
  const x = (width + offset) * Math.sin(angle);
  const z = (depth + offset) * Math.cos(angle);
  return new T.Vector3(x, y, z);
}

function surface(
  w: number,
  h: number,
  point: (u: number, v: number) => T.Vector3,
) {
  const geo = new T.PlaneGeometry(1, 1, w, h);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const p = point(uv.getX(i), uv.getY(i));
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function jacket(walking: boolean) {
  const geo = surface(72, 38, (u, v) => {
    const edge = Math.min(u, 1 - u);
    const hem = (walking ? 0.052 : 0.021) * Math.exp(-edge * 47);
    const y = -0.018 + 0.617 * v + hem * (1 - smooth(v, 0, 0.22));
    const start = gap(y, walking);
    const a = start + u * (2 * Math.PI - 2 * start);
    const dart = 0.004 * Math.cos(a * 12 - 0.5) * Math.sin(v * Math.PI);
    return jacketPoint(y, a, dart);
  });
  geo.name = "jacket";
  return geo;
}

// Roll the lapel outwards along the opening. Narrow the cloth at the gorge.
function lapel(walking: boolean) {
  return surface(10, 48, (u, v) => {
    const y = 0.188 + 0.386 * v;
    const notch = 1 - 0.41 * Math.exp(-(((v - 0.81) / 0.029) ** 2));
    const width = (0.026 + 0.53 * v) * notch * (1 - 0.62 * smooth(v, 0.9, 1));
    const a = gap(y, walking) + u * width - 0.018;
    const loft = 0.007 + 0.011 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
    const p = jacketPoint(y, a, loft);
    p.y -= 0.01 * u * (1 - v);
    return p;
  });
}

function shirt(walking: boolean) {
  return surface(12, 28, (u, v) => {
    const y = 0.157 + 0.437 * v;
    const open = walking ? 0.34 * smooth(y, 0.495, 0.59) : 0;
    const a = open + u * (0.68 - open);
    return jacketPoint(y, a, -0.012 + 0.004 * Math.exp(-140 * (u - 0.04) ** 2));
  });
}

function collar(walking: boolean) {
  return surface(16, 20, (u, v) => {
    const y = 0.466 + v * 0.153 + 0.089 * (1 - u) * (1 - v) ** 2;
    const a = (walking ? 0.23 : 0.02) + 0.21 * (1 - v) + u * (0.144 + 0.71 * v);
    const p = jacketPoint(y, a, 0.013 + 0.012 * Math.sin(Math.PI * u));
    p.z += 0.008 * smooth(y, 0.55, 0.59);
    return p;
  });
}

const neckband = turned([
  [0.096, 0.557],
  [0.106, 0.574],
  [0.101, 0.608],
  [0.098, 0.621],
  [0.088, 0.624],
  [0.083, 0.619],
  [0.081, 0.601],
]);

const pocket = surface(20, 8, (u, v) => {
  const y =
    0.117 + 0.026 * v + 0.013 * u + 0.006 * Math.cos(u * 2 * Math.PI) * (1 - v);
  return jacketPoint(
    y,
    0.541 + 0.57 * u,
    0.007 + 0.006 * Math.sin(v * Math.PI),
  );
});

function pieces(walking: boolean) {
  return {
    body: jacket(walking),
    fold: lapel(walking),
    lining: shirt(walking),
    facing: collar(walking),
  };
}
const cuts = [pieces(false), pieces(true)];

export function tailoredCoat(
  torso: T.Group,
  color: number,
  wedding: boolean,
  walking: boolean,
) {
  const trim = wedding ? 0x34303a : 0x677948;
  const { body, fold, lining, facing } = cuts[Number(walking)];
  const cloth = (shape: T.BufferGeometry, tone: number, side = 1) => {
    const piece = part(
      torso,
      tone,
      0,
      0,
      0,
      1,
      1,
      1,
      side > 0 ? shape : shape.clone().scale(-1, 1, 1),
    );
    if (side < 0) piece.geometry.computeVertexNormals();
    wool(piece);
    piece.material.side = T.DoubleSide;
  };
  cloth(body, color);
  if (!walking) part(torso, ivory, 0, 0, 0.01, 1, 1, 1, neckband);
  for (const side of [-1, 1]) {
    cloth(lining, walking ? 0xffdfa9 : ivory, side);
    cloth(fold, trim, side);
    cloth(facing, ivory, side);
    cloth(pocket, trim, side);
  }
  buttons(torso, walking);
}

function buttons(torso: T.Group, walking: boolean) {
  for (let i = 0; i < 3; i++) {
    const y = walking ? 0.212 + i * 0.087 : 0.295 + i * 0.076;
    const p = jacketPoint(y, 0, -0.007);
    part(
      torso,
      walking ? 0x815434 : 0x49362f,
      p.x,
      y,
      p.z,
      0.014,
      0.014,
      0.01,
      ball,
    );
    const level = 0.065 + i * 0.078;
    const pin = jacketPoint(
      level,
      walking ? -gap(level, true) - 0.086 : 0.041,
      0.007,
    );
    part(torso, gold, ...pin.toArray(), 0.026, 0.026, 0.015, ball);
  }
}
