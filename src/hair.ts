import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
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

function fringe(bride: boolean) {
  const locks: T.BufferGeometry[] = [];
  const parting = bride ? -0.065 : 0.145;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const d = i * 0.042;
      locks.push(
        lock(
          [
            [parting, 0.224 + d * 0.67, 0.156 - d * 0.9],
            [parting + s * 0.076, 0.255 + d * 0.57, 0.218 - d * 0.94],
            [s * (0.207 - d * 0.13), 0.21 + d * 0.68, 0.214 - d],
            [s * (0.297 + d * 0.18), 0.132 + d * 0.42, 0.119 - d],
            [s * 0.312, 0.06 + d * 0.12, -0.027 - d],
            [s * 0.228, -0.068, -0.224],
          ],
          0.055 + (bride ? 0.015 : 0),
          0.95 + (i % 2) * 0.21,
        ),
      );
    }
    locks.push(
      lock(
        [
          [s * 0.168, 0.263, 0.148],
          [s * 0.279, 0.16, 0.132],
          [s * 0.314, 0.067, 0.106],
          [s * 0.305, -0.071, 0.082],
        ],
        0.036,
        0.78,
      ),
    );
  }
  if (!bride)
    locks.push(
      lock(
        [
          [0.147, 0.235, 0.176],
          [0.04, 0.277, 0.246],
          [-0.122, 0.205, 0.268],
          [-0.202, 0.102, 0.223],
        ],
        0.052,
        1.17,
      ),
    );
  return locks;
}

function waves() {
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i * 2) / 11 - 1;
    const x = a * 0.28;
    const z = -0.275 + 0.13 * a * a;
    return lock(
      [
        [x * 0.54, 0.26, -0.148],
        [x, 0.04, z],
        [x * 0.97, -0.17, z - 0.025],
        [x * 1.1, -0.36, z - 0.105],
        [x * 0.91, -0.53, z - 0.041],
        [x * 1.06, -0.689, z - 0.065],
        [x * 0.81, -0.78 + 0.06 * Math.sin(i), z + 0.009],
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
const hair = new T.MeshStandardMaterial({
  color: 0x573026,
  roughness: 0.54,
  vertexColors: true,
  side: T.DoubleSide,
});
export function hairstyle(head: T.Group, bride: boolean, wedding: boolean) {
  part(head, 0x321916, 0, 0.078, -0.074, 0.703, 0.665, 0.644, ball);
  const strands = part(head, 0xffffff, 0, 0, 0, 1, 1, 1, styles[Number(bride)]);
  strands.material = hair;
  if (!bride) return;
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
          s * (0.353 - i * 0.019),
          0.108 + i * 0.033,
          0.139 - i * 0.027,
          0.107,
        );
        f.rotation.y = s * 1.06;
      }
  }
  part(head, ivory, 0, 0.062, -0.384, 0.115, 0.11, 0.099, ball);
}
