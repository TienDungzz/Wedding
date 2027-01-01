import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { painted } from "./hallMaterials";
import { randomStream } from "./surfaces";
import { part, ball, ivory, flower, type Point } from "./model";

// Give each sweep a tapered section, with fine strand ridges running root to tip.
function lock(points: Point[], radius: number, tone: number) {
  const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  const steps = points.length * (radius > 0.07 ? 7 : 4);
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
      const ridge = 1 + 0.048 * Math.sin(7 * a + 2 * t);
      const p = center
        .clone()
        .addScaledVector(frame.normals[j], width * Math.cos(a) * ridge)
        .addScaledVector(frame.binormals[j], width * Math.sin(a) * ridge);
      coords.setXYZ(j * 25 + i, ...p.toArray());
      geo.attributes.uv.setXY(j * 25 + i, i / 24 + 0.044 * t, 1 - t);
      const luminance =
        tone *
        (0.74 + 0.26 * Math.sin(7 * a + 2 * t)) *
        (0.88 + 0.12 * Math.sin(10 * t));
      colors.push(luminance, luminance * 0.85, luminance * 0.73);
    }
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  // The UV seam has two vertices but should reflect light as one surface.
  const normals = geo.attributes.normal;
  for (let j = 0; j <= steps; j++) {
    const i = 25 * j;
    const n = new T.Vector3().fromBufferAttribute(normals, i);
    n.add(new T.Vector3().fromBufferAttribute(normals, i + 24)).normalize();
    normals.setXYZ(i, ...n.toArray());
    normals.setXYZ(i + 24, ...n.toArray());
  }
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
            [s * 0.15, -0.143, -0.223],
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
        [x * 1.08, -0.34 + curl, z - 0.108],
        [x * 0.94, -0.52 + curl, z - 0.057],
        [x * 1.02, -0.676 + curl, z - 0.139],
        [x * 0.81, -0.884 + 0.047 * Math.sin(i), z - 0.026],
      ],
      0.094 + 0.015 * Math.sin(i),
      0.87 + 0.29 * Math.cos(i * 2),
    );
  });
}

// Cover the crown with graduated sweeps and leave a few tapered tips
// free at the temples. Merge these with the main hair to share a draw call.
function layers(bride: boolean) {
  const locks: T.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const d = i * 0.06;
      locks.push(
        lock(
          [
            [s * 0.12, 0.29, 0.14 - d],
            [s * 0.016, 0.375 - d * 0.12, 0.069 - d],
            [-s * 0.186, 0.328 - d * 0.17, 0.05 - d],
            [-s * 0.301, 0.228 - d * 0.49, -0.028 - d],
            [-s * 0.32, 0.09 - d * 0.5, -0.103 - d * 0.68],
            [-s * 0.209, -0.159, -0.244],
          ],
          0.05,
          0.76 + 0.17 * Math.sin(i * 5),
        ),
      );
    }
    locks.push(
      lock(
        [
          [s * 0.17, 0.21, 0.211],
          [s * 0.259, 0.142, 0.194],
          [s * 0.288, 0.054, 0.159],
          [s * (bride ? 0.283 : 0.3), -0.016, 0.156],
          [s * 0.302, -0.075, 0.119],
        ],
        bride ? 0.014 : 0.023,
        1.04,
      ),
    );
    if (bride) locks.push(...curls(s));
    else
      locks.push(
        lock(
          [
            [s * 0.205, 0.185, -0.142],
            [s * 0.318, 0.081, -0.129],
            [s * 0.32, 0.012, -0.132],
            [s * 0.254, -0.067, -0.157],
            [s * 0.171, -0.143, -0.174],
            [s * 0.093, -0.18, -0.154],
          ],
          0.047,
          1.04,
        ),
      );
  }
  return locks;
}

function curls(s: number) {
  return [0, 1, 2].map((i) => {
    const x = 0.31 + i * 0.025;
    const z = -0.065 - i * 0.073;
    return lock(
      [
        [s * 0.225, 0.208, 0.078],
        [s * 0.305, 0.094, z],
        [s * x, -0.117, z - 0.026],
        [s * (x + 0.044), -0.28, z - 0.154],
        [s * (x - 0.023), -0.443, z - 0.133],
        [s * (x - 0.043), -0.584, z - 0.034],
        [s * x, -0.739 + i * 0.047, z - 0.004],
        [s * (x - 0.113), -0.885 + i * 0.035, z - 0.052],
      ],
      i === 0 ? 0.033 : 0.066,
      0.88 + 0.21 * i,
    );
  });
}

const styles = [
  mergeGeometries([...fringe(false), ...layers(false)]),
  mergeGeometries([...fringe(true), ...waves(), ...layers(true)]),
];
styles[1].name = "waves";
const streaks = painted(256, 256, (c) => {
  c.fillStyle = "#d2b7a6";
  c.fillRect(0, 0, 256, 256);
  const random = randomStream(471);
  for (let i = 0; i < 320; i++) {
    const x = random() * 256;
    c.strokeStyle = i % 3 ? "#fff4dc83" : "#54271bba";
    c.lineWidth = 0.4 + random() * 2;
    c.beginPath();
    c.moveTo(x, 0);
    c.bezierCurveTo(x + random() * 8, 116, x - random() * 9, 182, x, 256);
    c.stroke();
  }
});
streaks.wrapS = T.RepeatWrapping;
const hair = new T.MeshStandardMaterial({
  color: 0x683622,
  map: streaks,
  bumpMap: streaks,
  bumpScale: 0.004,
  roughness: 0.54,
  vertexColors: true,
  side: T.DoubleSide,
});
export function hairstyle(head: T.Group, bride: boolean, wedding: boolean) {
  part(head, 0x321916, 0, 0.064, -0.072, 0.69, 0.616, 0.632, ball);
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
  if (!bride) {
    part(head, 0x391d18, 0, -0.017, -0.198, 0.535, 0.391, 0.321, ball);
    return;
  }
  hairAccessories(head, wedding);
}
function bowLoop() {
  const mesh = new T.PlaneGeometry(1, 1, 32, 14);
  const { position, uv } = mesh.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i) * Math.PI * 2;
    const width = uv.getY(i) * 2 - 1;
    const t = (1 - Math.cos(a)) / 2;
    const pleat = 0.016 * Math.sin(4.7 * width) * (1 - t);
    position.setXYZ(
      i,
      0.021 + 0.283 * t - 0.027 * width ** 2 * t,
      width * (0.036 + 0.052 * t) + 0.035 * t,
      (0.063 + 0.026 * t) * Math.sin(a) + pleat - 0.02 * t,
    );
  }
  mesh.computeVertexNormals();
  return mesh;
}
const satin = bowLoop();

function hairAccessories(head: T.Group, wedding: boolean) {
  for (const s of [-1, 1]) {
    const bow = part(head, ivory, s * 0.019, 0.046, -0.387, 1, 1, 1, satin);
    bow.rotation.set(-0.05, s * 0.18, s * 0.17);
    if (s < 0) bow.rotation.y += Math.PI;
    bow.material = bow.material.clone();
    bow.material.side = T.DoubleSide;
    bow.material.color.setHex(0xeecb96);
    if (!wedding)
      flower(head, s * 0.332, 0.055, -0.199, 0.089).rotation.y = s * 1.26;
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
  part(head, ivory, 0, 0.062, -0.398, 0.115, 0.11, 0.099, ball);
}

export function ribbon(head: T.Group) {
  for (const s of [-1, 1]) {
    const strip = new T.PlaneGeometry(0.079, 0.364, 5, 16);
    const { position, uv } = strip.attributes;
    for (let i = 0; i < position.count; i++) {
      const t = 1 - uv.getY(i);
      const x = position.getX(i);
      position.setXYZ(
        i,
        0.194 + x + t * (0.138 + s * 0.099) + 0.033 * Math.sin(7 * t),
        0.062 -
          (0.349 + s * 0.026) * t +
          0.025 * Math.sin(t * 6 + s) +
          (0.042 - Math.abs(x)) * t ** 12,
        -0.41 - 0.093 * t + 0.023 * Math.sin(t * 6 + s) - x * 0.76,
      );
    }
    strip.computeVertexNormals();
    const tail = part(head, ivory, 0, 0, 0, 1, 1, 1, strip);
    tail.material = tail.material.clone();
    tail.material.side = T.DoubleSide;
  }
}
