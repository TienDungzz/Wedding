import * as T from "three";
import type { starts } from "./journey";
import { smoothSeam } from "./fabric";
import { acting } from "./acting";
import { closingAngle } from "./pose";

type Chapter = keyof typeof starts;
type Pose = ReturnType<typeof acting>;

// Each ring of the tailored sleeve carries its distance along the arm in UV.y.
// The top follows the shoulder, the cuff follows the grip. Always pose from rest.
export function sleeve(shape: T.BufferGeometry) {
  const { position, uv } = shape.attributes;
  const rest = position.clone();
  const point = new T.Vector3();
  const shoulder = new T.Vector3();
  return (relative: T.Matrix4) => {
    for (let i = 0; i < rest.count; i++) {
      point.fromBufferAttribute(rest, i);
      shoulder.copy(point).applyMatrix4(relative);
      point.lerp(shoulder, T.MathUtils.smoothstep(uv.getY(i), 0.06, 0.91));
      position.setXYZ(i, point.x, point.y, point.z);
    }
    position.needsUpdate = true;
    smoothSeam(shape);
  };
}

function armPose(
  arms: T.Group,
  chest: T.Group,
  pose: Pose,
  height: number,
  chapter: Chapter,
  bride: boolean,
) {
  if (chapter === "rain" || chapter === "ending") {
    // Both actors use the same lift in scene space at the shared grip.
    arms.position.y = height + pose.lift;
    return;
  }
  arms.position.copy(chest.position);
  arms.rotation.copy(chest.rotation);
  arms.position.y += pose.lift;
  if (chapter === "proposal") {
    arms.position.z += pose.lift * (bride ? -0.71 : 0.52);
  }
  if (chapter === "summer" && !bride) arms.position.z += pose.lift * 0.24;
}

function headPose(head: T.Group, bride: boolean, chapter: Chapter) {
  const position = head.position.clone();
  const angles = head.rotation.clone();
  const sign = bride ? 1 : -1;
  const up = new T.Vector3(0, 1, 0);
  const tilt = new T.Vector3();
  const inv = new T.Matrix4();
  return (pose: Pose, chest: T.Group, height: number) => {
    head.rotation.set(
      angles.x + pose.pitch,
      angles.y + pose.yaw,
      angles.z + pose.tilt,
      "YXZ",
    );
    if (chapter === "ending") {
      // Approach from opposite sides without pushing the foreheads through
      // each other as the shoulders lean into the shot.
      tilt.set(pose.inset, 0, 0).applyAxisAngle(up, sign * closingAngle);
      head.position.copy(position).add(tilt);
      head.position.y += height + pose.breath * 0.003;
      head.position.applyMatrix4(inv.copy(chest.matrix).invert());
    } else {
      // A nod pivots low, just below the ears.
      head.position.copy(position);
      head.position.z += 0.113 * Math.sin(pose.pitch);
      head.position.x -= 0.113 * Math.sin(pose.tilt);
    }
  };
}

function hairMotion(head: T.Group, bride: boolean, chapter: Chapter) {
  const sway = { value: 0 };
  if (bride)
    head.traverse((mesh) => {
      if (mesh instanceof T.InstancedMesh && mesh.geometry.name === "waves") {
        const light = mesh.material.onBeforeCompile;
        const program = mesh.material.customProgramCacheKey();
        mesh.material.customProgramCacheKey = () => program + "-sway";
        mesh.material.onBeforeCompile = (
          shader: T.WebGLProgramParametersWithUniforms,
          renderer: T.WebGLRenderer,
        ) => {
          light.call(mesh.material, shader, renderer);
          shader.uniforms.swing = sway;
          // Tilting the head up on the bridge brings the curls towards the
          // puff sleeves. Guide the lower locks back over the shoulder.
          shader.uniforms.clearance = {
            value: chapter === "rain" ? 0.196 : 0.04,
          };
          shader.vertexShader =
            "uniform float swing, clearance;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              `
          #include <begin_vertex>
          float tip = smoothstep(.15,.91,-position.y);
          transformed.x += swing*tip;
          transformed.z -= clearance*smoothstep(.16,.59,-position.y)+abs(swing)*tip;
        `,
            );
        };
      }
    });
  return sway;
}

// Hang the skirt from the sash. The hem trails each step independently
// of the upper body, especially when leaning down towards the ring.
export function drape(skirt: T.Group, chest: T.Group, hem: number) {
  skirt.position.set(0, 0.177, 0).applyMatrix4(chest.matrix);
  skirt.rotation.set(
    0.13 * chest.rotation.x,
    -0.9 * hem,
    0.13 * chest.rotation.z + hem,
  );
}

export function articulate(
  chapter: Chapter,
  bride: boolean,
  chest: T.Group,
  head: T.Group,
  arms: T.Group,
  shapes: T.BufferGeometry[],
  expression: (value: number) => void,
  skirt?: T.Group,
) {
  const height = chest.position.y;
  const nod = headPose(head, bride, chapter);
  const move = shapes.map(sleeve);
  const relative = new T.Matrix4();
  const sway = hairMotion(head, bride, chapter);
  return (local: number, time: number) => {
    const pose = acting(chapter, bride, local, time);
    chest.rotation.set(pose.lean + 0.009 * pose.breath, 0, pose.roll, "ZXY");
    chest.position.set(
      0.11 * pose.roll,
      height + 0.007 * pose.breath,
      -0.11 * pose.lean,
    );
    armPose(arms, chest, pose, height, chapter, bride);
    chest.updateMatrix();
    if (skirt) drape(skirt, chest, pose.hem);
    arms.updateMatrix();
    relative.copy(arms.matrix).invert().multiply(chest.matrix);
    if (
      chapter === "rain" ||
      chapter === "ending" ||
      chapter === "proposal" ||
      chapter === "summer"
    )
      for (const deform of move) deform(relative);
    nod(pose, chest, height);
    expression(pose.lids);
    sway.value = pose.hair;
  };
}
