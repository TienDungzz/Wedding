import { CatmullRomCurve3, Vector3 } from "three";
export const station = 48;
export const platformHalfWidth = 2.46;
export const platformStart = 16.25;
export function route(side: 1 | -1) {
  const line = new CatmullRomCurve3(
    Array.from({ length: 101 }, (_, i) => {
      const x = i - 50;
      // Translate the same bend for both lines, with straight approaches at each end.
      const t = Math.max(0, Math.min(1, (x + 20.5) / 19));
      const bend = 1.7 * (t * t * (3 - 2 * t) - 1);
      return new Vector3(x, 0, side * 3.3 + bend);
    }),
  );
  line.arcLengthDivisions = 1000;
  return (distance: number) => {
    const t = (distance + 20) / line.getLength(),
      dir = line.getTangentAt(t);
    return { position: line.getPointAt(t), yaw: -Math.atan2(dir.z, dir.x) };
  };
}
