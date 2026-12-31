import { CatmullRomCurve3, Vector3 } from "three";
export function route(side: number) {
  const line = new CatmullRomCurve3(
    Array.from({ length: 101 }, (_, i) => {
      const x = i - 50;
      return new Vector3(x, 0, side * (3.8 - 1.6 * Math.sin(x * 0.124)));
    }),
  );
  line.arcLengthDivisions = 1000;
  return (distance: number) => {
    const t = (distance + 20) / line.getLength(),
      dir = line.getTangentAt(t);
    return { position: line.getPointAt(t), yaw: -Math.atan2(dir.z, dir.x) };
  };
}
