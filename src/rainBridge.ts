import * as T from "three";
import source from "./bridge.webp";
import { crossing, stillPose } from "./gait";
import { umbrella, runoff } from "./umbrella";
import { walkingPair } from "./rainWalk";
import { painted } from "./hallMaterials";

const vista = await new T.TextureLoader().loadAsync(source);
vista.colorSpace = T.SRGBColorSpace;

function leafShape() {
  const map = painted(128, 128, (c) => {
    const shade = c.createLinearGradient(0, 15, 0, 110);
    shade.addColorStop(0, "#ffbe31");
    shade.addColorStop(0.5, "#f96107");
    shade.addColorStop(0.9, "#a92202");
    c.fillStyle = shade;
    c.fill(
      new Path2D(
        "M64 4 L78 45 102 23 97 54 126 51 94 74 109 86 69 90 65 123 61 123 61 90 16 83 32 72 2 47 35 51 23 25 51 42Z",
      ),
    );
    c.strokeStyle = "#ffce5988";
    c.lineWidth = 2;
    c.stroke(
      new Path2D(
        "M64 120V13 M64 87L32 36 M64 86L99 33 M64 86L13 54 M64 86L118 54",
      ),
    );
  });
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });
}

function leaves(scene: T.Scene) {
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), leafShape(), 28);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const leaf = new T.Object3D();
  return (time: number) => {
    for (let i = 0; i < mesh.count; i++) {
      const angle = i * 28.13 + time;
      const x = (i % 2 ? 1 : -1) * (1.12 + 1.94 * Math.sin(angle * 0.28) ** 2);
      const y = 3.7 - ((i * 0.618 + time * 0.09) % 1) * 3.68;
      const z = 2.62 * Math.sin(i * 41);
      leaf.position.set(x, y + 0.064 * Math.sin(angle * 2), z);
      leaf.rotation.set(0.71 * Math.sin(angle * 3), angle * 1.74, angle);
      leaf.scale.setScalar(0.084 + 0.078 * Math.sin(i * 81) ** 2);
      leaf.updateMatrix();
      mesh.setMatrixAt(i, leaf.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// Reuse the legs' live geometry so the reflection tracks each stride on the wet stone.
function reflection(scene: T.Scene, pair: T.Group) {
  const mirror = new T.Group();
  scene.add(mirror);
  mirror.scale.y = -1;
  const pairs: { source: T.Mesh; copy: T.Mesh }[] = [];
  pair.traverse((source) => {
    if (
      !(source instanceof T.Mesh) ||
      !source.parent?.name.startsWith("stride")
    )
      return;
    const surface = source.material as T.MeshStandardMaterial;
    const material = new T.MeshBasicMaterial({
      color: surface.color,
      transparent: true,
      depthWrite: false,
      opacity: 0.44,
    });
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        diffuseColor.a *= .82+.18*sin(gl_FragCoord.y*1.88+gl_FragCoord.x*.11);
        #include <opaque_fragment>
      `,
      );
    };
    const copy = source.clone();
    copy.material = material;
    copy.matrixAutoUpdate = false;
    mirror.add(copy);
    pairs.push({ source, copy });
  });
  return () => {
    pair.updateMatrixWorld();
    for (const { source, copy } of pairs) copy.matrix.copy(source.matrixWorld);
  };
}

export function crossBridge(
  scene: T.Scene,
  pair: T.Group,
  left: T.Group,
  right: T.Group,
) {
  scene.background = vista;
  const parasol = umbrella(scene);
  const origin = parasol.position.clone();
  const drip = runoff(scene, parasol);
  const walk = walkingPair(left, right);
  const drift = leaves(scene);
  const reflect = reflection(scene, pair);
  let previous = -1;
  return (local: number, time: number, aspect: number) => {
    const width = Math.min(1, aspect / (1672 / 941));
    const height = Math.min(1, 1672 / 941 / aspect);
    vista.repeat.set(width, height);
    vista.offset.set((1 - width) * 0.5, (1 - height) * 0.43);
    const progress = time === 0 ? stillPose : local;
    drift(time);
    if (progress !== previous) {
      previous = progress;
      const motion = crossing(progress);
      walk(motion);
      pair.position.set(0, motion.bounce, motion.advance);
      parasol.position.copy(origin).add(pair.position);
      reflect();
    }
    drip(time);
  };
}
