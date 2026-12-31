import * as T from "three";
import { starts } from "./journey";

export const signDepth = 7.15;
export function enterHall(
  camera: T.PerspectiveCamera,
  target: T.Vector3,
  origin: number,
  progress: number,
  reduced: boolean,
) {
  const blend = T.MathUtils.smoothstep(progress, 0.185, 0.29);
  const glide = reduced
    ? 0
    : T.MathUtils.smoothstep(progress, 0.335, starts.meeting);
  const wide = T.MathUtils.smoothstep(camera.aspect, 0.52, 1.68);
  // Frame both number boards even on tall phones, without backing into the portal.
  const minFov = T.MathUtils.radToDeg(
    2 * Math.atan(3.92 / (11.7 * camera.aspect)),
  );
  const fov = Math.max(minFov, T.MathUtils.lerp(70, 46, wide));
  const distance = Math.max(
    18.34,
    signDepth + 3.92 / (Math.tan((fov * Math.PI) / 360) * camera.aspect),
  );
  const z = T.MathUtils.lerp(distance, -10.3, glide);
  const height = T.MathUtils.lerp(3.61 + 0.26 * wide, 1.84, glide);
  const approach = new T.Vector3(origin - z, height, 0);
  const pitch = T.MathUtils.lerp(0.04, -0.003, wide) * (1 - glide);
  camera.fov = T.MathUtils.lerp(camera.fov, fov, blend);
  camera.position.lerp(approach, blend);
  const aim = approach.add(new T.Vector3(15, 15 * pitch, 0));
  target.lerp(aim, blend);
  camera.updateProjectionMatrix();
  camera.lookAt(target);
}
