import * as T from "three";

// Keep a UV seam for the weave, but let both sides reflect the same light.
export function smoothSeam(shape: T.BufferGeometry) {
  shape.computeVertexNormals();
  const { normal, uv } = shape.attributes;
  const n = new T.Vector3(),
    end = new T.Vector3();
  let start = 0;
  for (let i = 1; i < normal.count; i++) {
    if (uv.getY(i) !== uv.getY(start)) {
      start = i;
      continue;
    }
    if (uv.getX(i) !== 1) continue;
    n.fromBufferAttribute(normal, start);
    n.add(end.fromBufferAttribute(normal, i)).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
    normal.setXYZ(start, n.x, n.y, n.z);
  }
}

// Revolve a smooth profile and add gathering at the elastic seam.
export function turned(rows: number[][], gather = 0) {
  const path = new T.SplineCurve(rows.map(([r, y]) => new T.Vector2(r, y)));
  const shape = new T.LatheGeometry(path.getPoints(32), gather ? 64 : 40);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i) * Math.PI * 2;
    const t = uv.getY(i);
    const fold =
      Math.sin(12 * a + 0.6 * t) + 0.24 * Math.sin(24 * a + 0.67 * t);
    const strength = gather * Math.sin(Math.PI * t) ** 2;
    const r = 1 + strength * fold;
    position.setXYZ(
      i,
      r * position.getX(i),
      position.getY(i) + 0.05 * strength * fold,
      r * position.getZ(i),
    );
  }
  shape.computeVertexNormals();
  return shape;
}
