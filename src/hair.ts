import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { painted } from "./hallMaterials";
import { randomStream } from "./surfaces";
import { part, ball, ivory, flower, type Point } from "./model";

// Give each sweep a tapered section, with fine strand ridges running root to tip.
function lock(points: Point[], radius: number, tone: number) {
  const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  const steps = points.length * 5;
  const frame = path.computeFrenetFrames(steps, false);
  const geo = new T.PlaneGeometry(1, 1, 24, steps);
  const coords = geo.attributes.position;
  const colors = [];
  for (let j = 0; j <= steps; j++) {
    const t = j / steps;
    const center = path.getPointAt(t);
    const width =
      radius * (0.015 + Math.pow(Math.sin(Math.PI * Math.pow(t, 1.24)), 0.52));
    for (let i = 0; i <= 24; i++) {
      const a = (i * Math.PI) / 12;
      const ridge = 1 + 0.036 * Math.sin(8 * a + 3 * t);
      const p = center
        .clone()
        .addScaledVector(frame.normals[j], width * Math.cos(a) * ridge)
        .addScaledVector(frame.binormals[j], width * Math.sin(a) * ridge);
      coords.setXYZ(j * 25 + i, ...p.toArray());
      const luminance =
        tone *
        (0.73 + 0.27 * Math.sin(i * 2.618 + t)) *
        (0.88 + 0.12 * Math.sin(10 * t));
      colors.push(luminance, luminance * 0.85, luminance * 0.73);
    }
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function swept(side: number, i: number, bride: boolean) {
  const d = i * 0.041;
  const x = bride ? -0.075 : 0.123;
  const wave = bride ? 0.014 : 0.048;
  return lock(
    [
      [x, 0.256 + 0.62 * d, 0.158 - 0.96 * d],
      [x + side * 0.084, 0.274 + 0.59 * d, 0.228 - 0.86 * d],
      [side * 0.176, 0.201 + 0.7 * d, 0.248 - 0.8 * d],
      [side * 0.253, 0.157 + wave + 0.57 * d, 0.18 - 0.72 * d],
      [side * 0.312, 0.164 + wave + 0.26 * d, 0.076 - d],
      [side * 0.321, 0.105 + 0.08 * d, -0.071 - d * 0.79],
      [side * 0.23, 0.028, -0.275],
    ],
    (bride ? 0.062 : 0.057) + 0.008 * Math.sin(i * 2),
    0.92 + 0.19 * Math.cos(i * 2),
  );
}

function fringe(bride: boolean) {
  const locks: T.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) locks.push(swept(s, i, bride));
    for (let i = 0; i < 3; i++) {
      const d = i * 0.047;
      locks.push(
        lock(
          [
            [s * 0.091, 0.333, -0.024],
            [s * 0.254, 0.244, 0.094 - d],
            [s * 0.321, 0.135, 0.025 - d],
            [s * 0.327, 0.055 - d * 0.45, -0.139],
            [s * 0.238, 0.064 - d, -0.26],
            [s * 0.172, -0.163, -0.26],
          ],
          0.067,
          0.85 + i * 0.12,
        ),
      );
    }
    locks.push(
      lock(
        [
          [s * 0.166, 0.26, 0.152],
          [s * 0.264, 0.134, 0.175],
          [s * 0.315, 0.044, 0.113],
          [s * 0.296, -0.084, 0.107],
        ],
        0.035,
        0.74,
      ),
    );
  }
  if (!bride)
    for (let i = 0; i < 3; i++) {
      const d = 0.043 * i;
      locks.push(
        lock(
          [
            [0.153, 0.25 + d, 0.162],
            [0.081, 0.293 + d * 0.62, 0.26 - d * 0.65],
            [-0.075, 0.215 + d, 0.284 - d * 0.44],
            [-0.203, 0.172 + d, 0.233 - d * 0.45],
            [-0.28, 0.2 + d * 0.48, 0.114 - d * 0.8],
            [-0.334, 0.082, 0.02 - d],
          ],
          0.046,
          0.89 + i * 0.16,
        ),
      );
    }
  return locks;
}
function waves() {
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i * 2) / 11 - 1;
    const x = a * 0.28;
    const z = -0.295 + 0.19 * a * a;
    const curl = 0.046 * Math.sin(i * 1.7);
    return lock(
      [
        [x * 0.54, 0.26, -0.148],
        [x, 0.04, z],
        [x * 0.97, -0.17, z - 0.025],
        [x * 1.1, -0.34 + curl, z - 0.127],
        [x * 0.88, -0.52 + curl, z - 0.023],
        [x * 1.02, -0.676 + curl, z - 0.143],
        [x * 0.81, -0.884 + 0.047 * Math.sin(i), z - 0.026],
      ],
      0.094 + 0.015 * Math.sin(i),
      0.87 + 0.29 * Math.cos(i * 2),
    );
  });
}

const styles = [
  mergeGeometries(fringe(false)),
  mergeGeometries([...fringe(true), ...waves()]),
];
const streaks = painted(256, 256, (c) => {
  c.fillStyle = "#d2b7a6";
  c.fillRect(0, 0, 256, 256);
  const random = randomStream(471);
  for (let i = 0; i < 320; i++) {
    const x = random() * 256;
    c.strokeStyle = i % 3 ? "#fff4dc5f" : "#54271b88";
    c.lineWidth = 0.4 + random() * 2;
    c.beginPath();
    c.moveTo(x, 0);
    c.bezierCurveTo(x + random() * 8, 116, x - random() * 9, 182, x, 256);
    c.stroke();
  }
});
const hair = new T.MeshStandardMaterial({
  color: 0x582e23,
  map: streaks,
  bumpMap: streaks,
  bumpScale: 0.0025,
  roughness: 0.47,
  vertexColors: true,
  side: T.DoubleSide,
});
export function hairstyle(head: T.Group, bride: boolean, wedding: boolean) {
  part(head, 0x321916, 0, 0.068, -0.075, 0.717, 0.669, 0.638, ball);
  const strands = part(head, 0xffffff, 0, 0, 0, 1, 1, 1, styles[Number(bride)]);
  strands.material = hair;
  for (const s of [-1, 1])
    part(
      head,
      0x351b17,
      s * 0.282,
      0.097,
      0.081,
      0.108,
      0.221,
      0.192,
      ball,
    ).rotation.z = -s * 0.34;
  if (!bride) return;
  hairAccessories(head, wedding);
}
function hairAccessories(head: T.Group, wedding: boolean) {
  for (const s of [-1, 1]) {
    const bow = part(
      head,
      ivory,
      s * 0.152,
      0.085,
      -0.373,
      0.354,
      0.196,
      0.147,
      ball,
    );
    bow.rotation.z = s * 0.35;
    part(
      head,
      ivory,
      s * 0.096,
      -0.04,
      -0.374,
      0.078,
      0.31,
      0.041,
      ball,
    ).rotation.z = s * 0.42;
    if (!wedding)
      flower(head, s * 0.318, 0.066, -0.184, 0.104).rotation.y = s * 1.26;
    if (wedding)
      for (let i = 0; i < 5; i++) {
        const f = flower(
          head,
          s * (0.405 - i * 0.002),
          0.099 + 0.061 * Math.sin(i * 2),
          0.035 - i * 0.045,
          i === 2 ? 0.139 : 0.083,
        );
        f.rotation.y = s * 1.44;
      }
  }
  part(head, ivory, 0, 0.062, -0.384, 0.115, 0.11, 0.099, ball);
}

export function ribbon(head: T.Group) {
  for (const s of [-1, 1]) {
    const strip = new T.PlaneGeometry(0.088, 0.364, 5, 16);
    const { position, uv } = strip.attributes;
    for (let i = 0; i < position.count; i++) {
      const t = 1 - uv.getY(i);
      const x = position.getX(i);
      position.setXYZ(
        i,
        0.233 + x + t * (0.148 + s * 0.062),
        0.078 - 0.325 * t + 0.025 * Math.sin(t * 6 + s),
        -0.366 - 0.112 * t + 0.023 * Math.sin(t * 6 + s) - x * 0.76,
      );
    }
    strip.computeVertexNormals();
    const tail = part(head, ivory, 0, 0, 0, 1, 1, 1, strip);
    tail.material = tail.material.clone();
    tail.material.side = T.DoubleSide;
  }
}
