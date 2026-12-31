import * as T from "three";
import { route, station } from "./path";
import { randomStream, meadow, water, masonry } from "./surfaces";
import { backdrop, nursery } from "./garden";
import { batch, bud, group, part } from "./model";

type Track = ReturnType<typeof route>;
type Garden = ReturnType<typeof nursery>;
const wallMaterial = masonry();

function railPoint(path: Track, d: number, y: number, z: number) {
  const sample = path(d);
  return sample.position.add(
    new T.Vector3(z * Math.sin(sample.yaw), y, z * Math.cos(sample.yaw)),
  );
}

function stonework(parent: T.Group, path: Track) {
  const coordinates: number[] = [],
    tex: number[] = [],
    indices: number[] = [];
  function strip(rows: T.Vector3[][]) {
    const first = coordinates.length / 3;
    rows.forEach(([a, b], i) => {
      coordinates.push(...a.toArray(), ...b.toArray());
      for (const p of [a, b])
        tex.push((p.x + p.z * 0.08) / 2.48, (p.y + p.z * 0.12) / 2.48);
      if (!i) return;
      const j = first + i * 2;
      indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    });
  }
  for (let d = -20; d < station + 2; d += 5) {
    const curve = Array.from({ length: 33 }, (_, j) => {
      const a = (Math.PI * j) / 32;
      return { x: d + 2.5 - 1.91 * Math.cos(a), y: -3 + 1.91 * Math.sin(a) };
    });
    const edge = [
      { x: d, y: -5 },
      { x: d + 0.59, y: -5 },
      ...curve,
      { x: d + 4.41, y: -5 },
      { x: d + 5, y: -5 },
    ];
    for (const s of [-1, 1]) {
      strip(
        edge.map((p) => [
          railPoint(path, p.x, p.y, s * 0.91),
          railPoint(path, p.x, -0.21, s * 0.91),
        ]),
      );
    }
    strip(
      edge.map((p) => [
        railPoint(path, p.x, p.y, -0.91),
        railPoint(path, p.x, p.y, 0.91),
      ]),
    );
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute("position", new T.Float32BufferAttribute(coordinates, 3));
  shape.setAttribute("uv", new T.Float32BufferAttribute(tex, 2));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  parent.add(new T.Mesh(shape, wallMaterial));
}

function bridge(scene: T.Object3D, path: Track, garden: Garden) {
  const structure = group(scene);
  stonework(structure, path);
  const rails = group(scene);
  for (let i = -80; i < station * 4 + 8; i++) {
    const d = i * 0.25 + 0.125;
    const p = path(d);
    const base = group(rails);
    base.position.copy(p.position);
    base.rotation.y = p.yaw;
    part(base, 0x5a3c28, 0, -0.09, 0, 0.16, 0.1, 1.42);
    part(base, 0x87796a, 0, -0.187, 0, 0.275, 0.1, 1.74);
    for (const s of [-1, 1]) {
      part(base, 0x463734, 0, -0.02, s * 0.47, 0.275, 0.07, 0.08);
      part(base, 0xe1be8c, 0, -0.17, s * 0.917, 0.252, 0.186, 0.225);
      part(base, 0x987354, 0, -0.295, s * 0.904, 0.265, 0.066, 0.168);
    }
  }
  const trim = group(structure);
  for (let d = -17.5; d < station + 2; d += 5) arch(trim, path, garden, d);
  batch(trim);
  batch(rails);
  return rails;
}

function arch(rails: T.Group, path: Track, garden: Garden, d: number) {
  for (const s of [-1, 1]) {
    for (let j = 0; j < 21; j++) {
      const angle = (Math.PI * (j + 0.5)) / 21;
      const x = d + 2.042 * Math.cos(angle);
      const rim = group(rails);
      rim.position.copy(
        railPoint(path, x, -3 + 2.042 * Math.sin(angle), s * 0.924),
      );
      rim.rotation.y = path(x).yaw;
      part(
        rim,
        j % 3 ? 0xc8ab85 : 0xe1c797,
        0,
        0,
        0,
        0.308,
        j === 10 ? 0.4 : 0.271,
        0.125,
      ).rotation.z = angle - Math.PI / 2;
    }
    for (let j = 0; j < 7; j++) {
      const point = railPoint(
        path,
        d + 2.5 + 0.19 * Math.sin(j * 1.2),
        -0.51 - 0.142 * j,
        s * 1.023,
      );
      garden.add("rose", point.x, point.y, point.z, 0.68 - j * 0.066, 0.466);
    }
  }
}

function height(x: number, lateral: number) {
  const edge = Math.abs(lateral - 0.76 * Math.sin(x * 0.62));
  const incline = T.MathUtils.smoothstep(edge, 0.81, 2.46);
  const hills = T.MathUtils.smoothstep(Math.abs(lateral), 4.5, 14);
  const slopes =
    0.7 * Math.sin(x * 0.42 + lateral * 0.59) +
    0.4 * Math.sin(x * 1.32 - lateral * 0.53);
  return (
    -4.72 + incline * (1.06 + 0.37 * slopes) + hills * (3.66 + slopes * 0.61)
  );
}

function field(scene: T.Object3D, paths: Track[]) {
  const terrain = new T.PlaneGeometry(82, 48, 212, 118);
  const shades: number[] = [];
  const pos = terrain.getAttribute("position"),
    uv = terrain.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getY(i);
    pos.setXYZ(i, x, height(x, z), center(x, paths) + z);
    uv.setXY(i, x * 0.229, z * 0.229);
    const underpass = 1 - 0.63 * Math.exp(-((Math.abs(z) - 3.6) ** 2) * 0.47);
    const cover =
      0.69 +
      0.19 * Math.sin(x * 2 + z) * Math.cos(z * 0.83) +
      0.12 * Math.cos(x * 4.66 - z * 3.21);
    const shade = cover * underpass;
    shades.push(shade, shade, shade * 0.89);
  }
  terrain.computeVertexNormals();
  terrain.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
  const turf = meadow();
  turf.vertexColors = true;
  scene.add(new T.Mesh(terrain, turf));
  water(scene, -4.3, true);
}

function center(x: number, paths: Track[]) {
  return paths[0](Math.max(-20, x + 30)).position.z + 3.3;
}

function banks(scene: T.Object3D, paths: Track[], garden: Garden) {
  const rocks = group(scene);
  const random = randomStream(72);
  for (let i = 0; i < 520; i++) {
    const x = random() * 74 - 36,
      s = i % 2 ? 1 : -1;
    const z = 0.76 * Math.sin(x * 0.62) + s * (1.21 + random() * 0.72);
    const y = height(x, z),
      side = center(x, paths) + z;
    const w = 0.23 + random() * 0.64;
    part(
      rocks,
      i % 3 ? 0x534d41 : 0x80785f,
      x,
      y - 0.047,
      side,
      w,
      0.72 * w,
      w * 0.9,
      bud,
    ).rotation.y = i;
    if (i % 3 !== 0)
      garden.add("rose", x, y - 0.16, side + s * 0.3, w * 1.68, w * 1.21);
  }
  for (let i = 0; i < 720; i++) {
    const x = random() * 74 - 37,
      s = i % 2 ? 1 : -1;
    const z = s * (4.75 + random() * 3.19);
    const h = 0.34 + random() * 0.6;
    garden.add(
      "rose",
      x,
      height(x, z) - 0.15,
      center(x, paths) + z,
      h * 1.43,
      h * 0.88,
    );
  }
  batch(rocks);
  for (let i = 0; i < 640; i++) {
    const x = random() * 74 - 37,
      s = i % 2 ? 1 : -1;
    const z = s * (5.9 + random() * 12);
    const y = height(x, z) - 0.23,
      side = center(x, paths) + z;
    const h = 0.64 + random() * 1.55;
    if (Math.abs(z) > 8 && i % 3 !== 0) {
      const tall = s === -1 ? i % 7 !== 0 : i % 11 === 0;
      garden.add(
        tall ? "cypress" : "orchard",
        x,
        y,
        side,
        h * (tall ? 1.31 : 1.69),
        h * (tall ? 1.95 : 1.58),
      );
    }
    garden.add("rose", x, y, side, h * 1.18, h * 0.83);
  }
}

export function valley(parent: T.Scene, paths: Track[]) {
  const scene = group(parent);
  backdrop(scene, "arrival");
  const garden = nursery(scene);
  field(scene, paths);
  banks(scene, paths, garden);
  // Rails stay visible through the track wells when the valley is culled.
  for (const path of paths) parent.add(bridge(scene, path, garden));
  const x = paths[0](station).position.x;
  for (let i = 0; i < 55; i++) {
    const z = (i % 2 ? 1 : -1) * (8.4 + i * 0.216);
    garden.add(
      i % 3 ? "cypress" : "orchard",
      x + 4 + (i % 7),
      -0.77,
      z,
      3.6,
      3 + Math.sin(i) * 1.7,
    );
    garden.add(
      "rose",
      x + 2 + Math.cos(i * 1.57),
      -0.63,
      z,
      2.12,
      1.32 + 0.43 * Math.sin(i * 7),
    );
  }
  garden.plant();
  return scene;
}
