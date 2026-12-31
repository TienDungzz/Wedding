import * as T from "three";
import { ball, gold, ivory, part } from "./model";
import { painted, type Brush } from "./hallMaterials";

export const skin = 0xf1a072;

function oval(
  ctx: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | CanvasGradient,
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function tint(
  ctx: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color.slice(0, 7) + "00");
  oval(ctx, 0, 0, 1, 1, grad);
  ctx.restore();
}

function eyes(c: Brush, bride: boolean, closed: boolean, side: number) {
  c.save();
  c.scale(side, 1);
  c.translate(105, 13);
  c.scale(0.98, 0.885);
  tint(c, 2, -20, 76, 72, "#a34f3957");
  c.fillStyle = bride ? "#653322" : "#422521";
  c.fill(
    new Path2D("M-43 -66 Q-4 -110 52 -68 Q8 -88 -33 -60 Q-45 -55 -43 -66"),
  );
  if (!closed) {
    oval(c, 0, 4, 43, 47, "#fff5e3");
    c.save();
    c.clip();
    const dx = (bride ? -1 : 1) * side * 6;
    const iris = c.createLinearGradient(0, -20, 0, 53);
    iris.addColorStop(0, "#201519");
    iris.addColorStop(0.7, "#7c3c1c");
    iris.addColorStop(0.94, "#dfa458");
    iris.addColorStop(1, "#3a1911");
    oval(c, dx, 1, 34, 48, iris);
    oval(c, dx, -5, 25.5, 37, "#1b1216");
    oval(c, dx - side * 10, -17, 10, 12, "#fffdfa");
    oval(c, dx + side * 16, 18, 4.5, 5, "#ffecc5");
    c.restore();
  }
  c.fillStyle = "#281317";
  const shape = closed
    ? "M-44 4 Q-2 41 58 -3 Q4 63 -44 4"
    : "M-42 2 C-34 -58 19 -67 52 -15 L41 -19 C16 -52 -28 -42 -42 2";
  c.fill(new Path2D(shape));
  if (bride) {
    c.translate(0, closed ? 30 : 0);
    c.fill(
      new Path2D(
        "M23 -31 Q46 -20 62 -41 Q56 -17 31 -19 M31 -22 Q49 -10 70 -22 Q55 0 37 -12",
      ),
    );
  }
  c.restore();
}

function paintFace(c: Brush, bride: boolean, closed: boolean) {
  c.fillStyle = "#ffbb90";
  c.fillRect(0, 0, 1536, 576);
  c.translate(768, 288);
  for (const s of [-1, 1]) {
    tint(c, s * 158, 81, 101, 62, "#f1584baf");
    tint(c, s * 165, 73, 75, 41, "#ff8870bc");
    eyes(c, bride, closed, s);
  }
  tint(c, 0, 68, 30, 21, "#cf684d93");
  tint(c, 0, 53, 19, 18, "#ffe1a78c");
  tint(c, 0, 115, 61, 29, "#ec614e80");
  c.fillStyle = "#842f29";
  c.fill(
    new Path2D(
      closed
        ? "M-28 108 Q0 118 28 108 Q0 126 -28 108"
        : "M-42 98 Q0 127 42 98 Q0 151 -42 98",
    ),
  );
  if (!closed) {
    c.fillStyle = "#f68972";
    c.fill(new Path2D("M-15 120 Q0 113 15 120 Q0 130 -15 120"));
  }
  tint(c, 0, -195, 436, 150, "#69231686");
  tint(c, 0, 205, 124, 58, "#ffdab19f");
  for (const side of [-1, 1]) {
    tint(c, side * 211, -81, 92, 141, "#71251454");
    tint(c, side * 196, 148, 93, 124, "#b5422141");
    tint(c, side * 158, 69, 32, 16, "#ffcfbd9a");
    tint(c, side * 21, 69, 11, 6, "#a447317e");
    tint(c, side * 113, -32, 66, 17, "#7b31152a");
  }
}

function sculpt() {
  const face = new T.PlaneGeometry(1, 1, 120, 68);
  const { position, uv } = face.attributes;
  for (let i = 0; i < position.count; i++) {
    const angle = (uv.getX(i) - 0.5) * Math.PI * 2;
    const y = uv.getY(i) * 2 - 1;
    const r = Math.sqrt(1 - y * y);
    const x = 0.322 * r * Math.sin(angle) * (1 + 0.113 * y);
    const depth = 0.309 * r * Math.cos(angle);
    const bell = (cx: number, cy: number, w: number, h: number) =>
      Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2));
    const nose =
      0.033 * bell(0, -0.204, 0.035, 0.108) +
      0.016 * bell(0, -0.08, 0.026, 0.225);
    const cheek = 0.019 * bell(Math.sign(x) * 0.16, -0.29, 0.09, 0.234);
    const socket = 0.012 * bell(Math.sign(x) * 0.13, 0, 0.081, 0.2);
    const chin =
      0.044 * bell(0, -0.67, 0.164, 0.34) +
      0.013 * bell(0, -0.39, 0.083, 0.081);
    position.setXYZ(
      i,
      x,
      0.337 * y,
      depth + (depth > 0 ? nose + cheek + chin - socket : 0),
    );
  }
  face.computeVertexNormals();
  return face;
}
const skull = sculpt();
const complexions = new Map<string, T.MeshStandardMaterial>();
export function portrait(head: T.Group, bride: boolean, closed: boolean) {
  const face = part(head, skin, 0, 0, 0, 1, 1, 1, skull);
  const key = String(bride) + closed;
  if (!complexions.has(key)) {
    const map = painted(1536, 576, (c) => paintFace(c, bride, closed));
    complexions.set(key, new T.MeshStandardMaterial({ map, roughness: 0.82 }));
  }
  face.material = complexions.get(key)!;
  for (const s of [-1, 1]) {
    part(head, skin, s * 0.312, -0.056, -0.005, 0.102, 0.144, 0.1, ball);
    part(head, 0xe08a66, s * 0.33, -0.06, 0.032, 0.057, 0.089, 0.034, ball);
    part(head, skin, s * 0.339, -0.073, 0.041, 0.035, 0.051, 0.023, ball);
    if (bride) {
      part(head, gold, s * 0.332, -0.108, 0.038, 0.041, 0.046, 0.04, ball);
      part(head, ivory, s * 0.333, -0.134, 0.037, 0.038, 0.053, 0.037, ball);
    }
  }
}
