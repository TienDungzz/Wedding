import { glow } from "./light";
import * as T from "three";
import type { starts } from "./journey";

const drop = new T.PlaneGeometry(0.004, 0.148);
const firefly = new T.PlaneGeometry(0.111, 0.111);
const petal = new T.SphereGeometry(0.019, 6, 4);
const point = new T.Object3D();

// Seed each path once so fireflies never jump across the couple.
function trajectory(i: number) {
  const phase = i * 7.123;
  const z = 2.62 - ((i * 0.731) % 1) * 7;
  const home = 1.85 + Math.sin(phase) * 1.68;
  const base = Math.sin(i * 83) * 4.38;
  const startX = base + 0.275 * Math.cos(phase);
  const startY = home + 0.159 * Math.sin(phase);
  const low =
    Math.abs(startX) < 1.18 && startY > 0.64 && startY < 2.28 && z > 0;
  return { phase, z, home, base, low };
}

export function weather(scene: T.Scene, chapter: keyof typeof starts) {
  const rain = chapter === "rain",
    night = chapter === "proposal";
  const material = new T.MeshBasicMaterial({
    color: rain ? 0xd6e5fa : night ? 0xffda63 : 0xfff5dd,
    map: night ? glow : null,
    fog: !night,
    blending: night ? T.AdditiveBlending : T.NormalBlending,
    transparent: true,
    opacity: rain ? 0.34 : 0.94,
    depthWrite: false,
    toneMapped: false,
  });
  const instances = new T.InstancedMesh(
    rain ? drop : night ? firefly : petal,
    material,
    rain ? 1836 : night ? 139 : 58,
  );
  instances.frustumCulled = false;
  scene.add(instances);
  const paths = Array.from({ length: instances.count }, (_, i) =>
    trajectory(i),
  );
  return (time: number) => {
    for (let i = 0; i < instances.count; i++) {
      const { phase, z, home, base, low } = paths[i];
      const y = night
        ? (home + 0.159 * Math.sin(time * 2 + phase)) * (low ? 0.22 : 1)
        : 5 - ((i * 0.319 + time * (rain ? 1.85 : 0.146)) % 1) * 5;
      const x = base + (rain ? y * 0.25 : 0.275 * Math.cos(phase + time));
      point.position.set(
        x,
        rain && Math.abs(x) < 0.91 && y < 2.4 && z > -0.92 ? -5 : y,
        z,
      );
      point.rotation.set(
        rain || night ? 0 : time + phase,
        0,
        rain ? -0.24 : time * 1.6 + phase,
      );
      const size = night ? 1.035 + 0.49 * Math.sin(phase + time * 3) : 1;
      point.scale.set(size, rain || night ? size : 0.41, size);
      point.updateMatrix();
      instances.setMatrixAt(i, point.matrix);
    }
    instances.instanceMatrix.needsUpdate = true;
  };
}
