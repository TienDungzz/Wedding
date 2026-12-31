import { glow } from "./light";
import * as T from "three";
import type { starts } from "./journey";

const drop = new T.BoxGeometry(0.005, 0.153, 0.005);
const firefly = new T.PlaneGeometry(0.162, 0.162);
const petal = new T.SphereGeometry(0.019, 6, 4);
const point = new T.Object3D();

export function weather(scene: T.Scene, chapter: keyof typeof starts) {
  const rain = chapter === "rain",
    night = chapter === "proposal";
  const material = new T.MeshBasicMaterial({
    color: rain ? 0xd6e5fa : night ? 0xffda63 : 0xfff5dd,
    map: night ? glow : null,
    fog: !night,
    blending: night ? T.AdditiveBlending : T.NormalBlending,
    transparent: true,
    opacity: rain ? 0.54 : 0.94,
    depthWrite: false,
    toneMapped: false,
  });
  const instances = new T.InstancedMesh(
    rain ? drop : night ? firefly : petal,
    material,
    rain ? 536 : night ? 139 : 58,
  );
  instances.frustumCulled = false;
  scene.add(instances);
  return (time: number) => {
    for (let i = 0; i < instances.count; i++) {
      const phase = i * 7.123;
      const z = 2.62 - ((i * 0.731) % 1) * 7;
      const y = night
        ? 1.85 + Math.sin(phase) * 1.68 + 0.159 * Math.sin(time * 2 + phase)
        : 5 - ((i * 0.319 + time * (rain ? 1.85 : 0.146)) % 1) * 5;
      const x =
        Math.sin(i * 83) * 4.38 +
        (rain ? y * 0.25 : 0.275 * Math.cos(phase + time));
      point.position.set(x, y, z);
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
