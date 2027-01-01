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
  const width = 0.322 * (1 + 0.09 * y - (bride ? 0.18 : 0.09) * jaw ** 2);
  const x = width * r * Math.sin(a);
  const depth = 0.309 * r * Math.cos(a);
  // Pull the lower jaw forward under the lips instead of curving straight
  // back to the throat. Keep the nose centered on the painted landmarks.
  const base = depth + 0.087 * jaw ** 3;
  const front = T.MathUtils.smoothstep(Math.cos(a), 0, 0.53);
  const relief = front ? features(Math.abs(u), v, bride, closed) : 0;
  return new T.Vector3(x, (bride ? 0.327 : 0.332) * y, base + front * relief);
}

function features(u: number, v: number, bride: boolean, closed: boolean) {
  const bell = (x: number, y: number, w: number, h: number) =>
    Math.exp(-(((u - x) / w) ** 2 + ((v - y) / h) ** 2));
  const bridge = (bride ? 0.017 : 0.022) * bell(0, 16, 26, 57);
  const nose = 0.032 * bell(0, 57, 32, 32) + 0.008 * bell(22, 68, 14, 14);
  const cheeks = (bride ? 0.021 : 0.016) * bell(144, 87, 85, 61);
  const orbit = 0.018 * bell(104, 4, 84, 58);
  const brow = 0.012 * bell(106, -53, 67, 34);
  const lid = (closed ? 0.009 : 0.022) * bell(104, 14, 43, 40);
  const smile = 126 - 25 * (u / 59) ** 2;
  const lip =
    0.011 * bell(0, smile + 9, 46, 16) - 0.006 * bell(0, smile, 52, 9);
  const dimples = 0.005 * bell(59, 103, 18, 19);
  const chin = (bride ? 0.028 : 0.032) * bell(0, 187, 122, 68);
  return bridge + nose + cheeks - orbit + brow + lid + lip - dimples + chin;
}

export function sculpt(bride: boolean, closed: boolean) {
  const shape = new T.PlaneGeometry(1, 1, 144, 78);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    // Concentrate vertices on the eyes, mouth and nose at the front.
    const t = uv.getX(i) - 0.5;
    const u = (t - (0.55 * Math.sin(t * Math.PI * 2)) / (2 * Math.PI)) * 1536;
    const v = (0.5 - uv.getY(i)) * 576;
    uv.setX(i, 0.5 + u / 1536);
    position.setXYZ(i, ...facePoint(u, v, bride, closed).toArray());
  }
  shape.computeVertexNormals();
  return shape;
}
