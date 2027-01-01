import * as T from "three";

// The facial landmarks and the UV painting share a 1536 × 576 grid.
// Positive v points down from the brow line towards the chin.
export function facePoint(
  u: number,
  v: number,
  bride: boolean,
  closed: boolean,
) {
  const a = (u * Math.PI) / 768;
  const y = -v / 288;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const jaw = Math.max(-y, 0);
  // Keep the cheeks full and taper only below the mouth.
  const width = 0.322 * (1 + 0.04 * y - (bride ? 0.06 : 0.04) * jaw ** 4);
  const x = width * r * Math.sin(a);
  const depth = 0.309 * r * Math.cos(a);
  // Pull the lower jaw forward under the lips instead of curving straight
  // back to the throat. Keep the nose centered on the painted landmarks.
  const base = depth + 0.099 * jaw ** 2;
  const front =
    T.MathUtils.smoothstep(Math.cos(a), 0, 0.53) *
    T.MathUtils.smoothstep(r, 0, 0.45);
  const relief = front ? features(Math.abs(u), v, bride, closed) : 0;
  return new T.Vector3(
    x,
    (bride ? 0.327 : 0.332) * y + 0.031 * jaw ** 2,
    base + front * relief,
  );
}

function features(u: number, v: number, bride: boolean, closed: boolean) {
  const bell = (x: number, y: number, w: number, h: number) =>
    Math.exp(-(((u - x) / w) ** 2 + ((v - y) / h) ** 2));
  const bridge = (bride ? 0.009 : 0.012) * bell(0, 22, 36, 62);
  const nose = 0.025 * bell(0, 56, 33, 30) + 0.003 * bell(22, 68, 16, 16);
  const cheeks = (bride ? 0.018 : 0.014) * bell(144, 91, 108, 75);
  const orbit = 0.009 * bell(104, 4, 86, 68);
  const brow = 0.006 * bell(106, -53, 76, 39);
  const lid =
    (closed ? 0.006 : 0.01) *
    bell(104, 14, 51, 42) *
    (1 - T.MathUtils.smoothstep(Math.abs(v - 14), 44, 70));
  const smile = 119 - 16 * (u / 59) ** 2;
  const lip = 0.004 * bell(0, smile + 7, 50, 20);
  const dimples = 0.002 * bell(54, 105, 21, 22);
  const chin = (bride ? 0.012 : 0.017) * bell(0, 178, 137, 78);
  return bridge + nose + cheeks - orbit + brow + lid + lip - dimples + chin;
}

export function sculpt(bride: boolean, closed: boolean) {
  const shape = new T.PlaneGeometry(1, 1, 144, 78);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    // Concentrate vertices on the eyes, mouth and nose at the front.
    const t = uv.getX(i) - 0.5;
    const u = (t - (0.55 * Math.sin(t * Math.PI * 2)) / (2 * Math.PI)) * 1536;
    // Sample meridians by angle to round the chin at the pole.
    const v = Math.sin((0.5 - uv.getY(i)) * Math.PI) * 288;
    uv.setY(i, 0.5 - v / 576);
    uv.setX(i, 0.5 + u / 1536);
    position.setXYZ(i, ...facePoint(u, v, bride, closed).toArray());
  }
  shape.computeVertexNormals();
  return shape;
}
