import { umbrellaTilt } from "./pose";
import * as T from "three";
import {
  part,
  ball,
  gold,
  group,
  limb,
  batch,
  cylinder,
  type Point,
} from "./model";
import { painted } from "./hallMaterials";
import { randomStream } from "./surfaces";

const bead = new T.IcosahedronGeometry(0.5, 0);
const wire = new T.CylinderGeometry(0.5, 0.5, 1, 6, 1, true);
const ribs = 10;
const step = (2 * Math.PI) / ribs;
const start = -0.42 * step;

function point(theta: number, u: number): Point {
  const panel = Math.sin(((theta - start) * ribs) / 2) ** 2;
  const r = 0.799 * u * (1 - 0.031 * panel * u);
  const sag =
    0.408 * (0.53 * u * u + 0.47 * u ** 4) + 0.048 * u ** 5 * (1 - panel);
  return [r * Math.sin(theta), -sag, r * Math.cos(theta)];
}

function canopy() {
  const geo = new T.PlaneGeometry(1, 1, ribs * 14, 24);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = start + 2 * Math.PI * uv.getX(i);
    position.setXYZ(i, ...point(a, Math.max(0.001, uv.getY(i))));
  }
  geo.computeVertexNormals();
  const random = randomStream(332);
  const map = painted(1024, 512, (c) => {
    c.fillStyle = "#77182c";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < ribs; i++) {
      const w = 1024 / ribs;
      const shade = c.createLinearGradient(i * w, 0, (i + 1) * w, 0);
      shade.addColorStop(0, "#2f041870");
      shade.addColorStop(0.48, "#d928352f");
      shade.addColorStop(0.99, "#38081780");
      c.fillStyle = shade;
      c.fillRect(i * w, 0, w, 512);
    }
    for (let i = 0; i < 28000; i++) {
      c.fillStyle = i % 2 ? "#41081155" : "#ffeada38";
      c.fillRect(random() * 1024, random() * 512, 1.3, 2);
    }
  });
  return new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      map,
      side: T.DoubleSide,
      bumpMap: map,
      bumpScale: 0.007,
      roughness: 0.44,
    }),
  );
}

function frame(top: T.Group) {
  for (let i = 0; i < ribs; i++) {
    const a = start + i * step;
    for (let j = 0; j < 15; j++) {
      const u = j / 15;
      limb(top, 0xc98b56, point(a, u), point(a, u + 1 / 15), 0.008, wire);
      limb(
        top,
        0x831632,
        point(a + step * u, 1),
        point(a + step * (u + 1 / 15), 1),
        0.012,
        wire,
      );
    }
    limb(top, 0x92562b, [0, -0.159, 0], point(a, 0.46), 0.009);
    const [x, y, z] = point(a, 1);
    part(top, gold, x, y, z, 0.022, 0.047, 0.022, ball);
    part(top, 0xffe8bd, x, y - 0.041, z, 0.013, 0.028, 0.013, ball);
  }
  part(top, gold, 0, 0.02, 0, 0.035, 0.113, 0.035, cylinder);
  part(top, gold, 0, 0.077, 0, 0.046, 0.054, 0.046, ball);
  part(top, 0x8c4516, 0, -0.604, 0, 0.022, 1.25, 0.022, cylinder);
  part(top, 0x793620, 0, -1.135, 0, 0.062, 0.219, 0.062, cylinder);
  for (const y of [-0.169, -1.04, -1.25])
    part(top, gold, 0, y, 0, 0.067, 0.026, 0.067, cylinder);
}

function beads(top: T.Group) {
  const random = randomStream(754);
  for (let i = 0; i < 500; i++) {
    const [x, y, z] = point(random() * Math.PI * 2, Math.sqrt(random()));
    const r = 0.007 + 0.015 * random() ** 3;
    part(top, 0x9c7374, x, y + 0.003, z, r, r, r, bead);
    part(
      top,
      0xffeedb,
      x + r * 0.25,
      y + r * 0.42 + 0.003,
      z + r * 0.24,
      r * 0.45,
      r * 0.45,
      r * 0.45,
      bead,
    );
  }
}

export function umbrella(scene: T.Scene) {
  const top = group(scene, 0.059, 2.455, 0.11);
  top.rotation.copy(umbrellaTilt);
  frame(top);
  beads(top);
  batch(top);
  top.add(canopy());
  return top;
}

// Once a drop leaves the moving umbrella its landing point belongs to the bridge.
function release(tip: T.Vector3, index: number) {
  const origin = new T.Vector3();
  const period = 1.41 + 0.047 * index;
  let lastCycle = -1;
  return (time: number, center: T.Vector3) => {
    const clock = time + index * 0.713;
    const cycle = Math.floor(clock / period);
    const t = clock % period;
    if (time === 0 || t < 0.45 || cycle !== lastCycle)
      origin.copy(center).add(tip);
    lastCycle = cycle;
    const fall = Math.max(0, t - 0.45);
    const age = fall - Math.sqrt((2 * origin.y) / 9.81);
    return {
      origin,
      fall,
      age,
      size: age <= 0 ? 0.014 * Math.min(1, t / 0.45) : 0,
    };
  };
}

// Beads grow along the outer ribs, then accelerate down to the paving.
export function runoff(scene: T.Scene, top: T.Group) {
  const tips = Array.from({ length: ribs }, (_, i) => {
    const tip = new T.Vector3(...point(start + step * i, 1)).applyQuaternion(
      top.quaternion,
    );
    tip.y -= 0.042;
    return tip;
  }).filter((tip) => Math.abs(tip.x) > 0.6);
  const sources = tips.map(release);
  const wet = new T.MeshBasicMaterial({
    color: 0xffefbd,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    toneMapped: false,
    side: T.DoubleSide,
  });
  const drops = new T.InstancedMesh(bead, wet, tips.length);
  const mist = wet.clone();
  mist.blending = T.AdditiveBlending;
  const ripples = new T.InstancedMesh(
    new T.RingGeometry(0.91, 1, 36),
    mist,
    tips.length,
  );
  const fade = new T.Color();
  drops.frustumCulled = ripples.frustumCulled = false;
  const beadPose = new T.Object3D();
  const ringPose = new T.Object3D();
  ringPose.rotation.x = -Math.PI / 2;
  scene.add(drops, ripples);
  return (time: number) => {
    sources.forEach((sample, i) => {
      const { origin, fall, age, size } = sample(time, top.position);
      beadPose.position.copy(origin);
      beadPose.position.y -= 4.905 * fall * fall;
      beadPose.scale.set(size, size * (1.5 + 4 * fall), size);
      beadPose.updateMatrix();
      drops.setMatrixAt(i, beadPose.matrix);
      ringPose.position.set(origin.x, 0.004, origin.z);
      ringPose.scale.setScalar(age <= 0 ? 0 : 0.02 + 0.29 * age);
      ringPose.updateMatrix();
      ripples.setMatrixAt(i, ringPose.matrix);
      ripples.setColorAt(i, fade.setScalar(Math.max(0, 1 - age * 3)));
    });
    drops.instanceMatrix.needsUpdate =
      ripples.instanceMatrix.needsUpdate = true;
    ripples.instanceColor!.needsUpdate = true;
  };
}
