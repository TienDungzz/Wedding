import * as T from "three";
import { part, type Point } from "./model";
import { painted } from "./hallMaterials";
import { randomStream } from "./surfaces";
import { smoothSeam } from "./fabric";
import { skin } from "./portrait";

const textile = painted(256, 256, (c) => {
  const random = randomStream(517);
  c.fillStyle = "#f7f1ec";
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    c.fillStyle = "#82726924";
    c.fillRect(i, 0, 1, 256);
    c.fillRect(0, i, 256, 1);
  }
  for (let i = 0; i < 5800; i++) {
    c.fillStyle = random() < 0.5 ? "#352a231f" : "#ffffffa0";
    c.fillRect(random() * 256, random() * 256, 2, 1);
  }
});
textile.wrapS = textile.wrapT = T.RepeatWrapping;
textile.repeat.set(2, 3);

export function wool(piece: T.Mesh) {
  const cloth = (piece.material as T.MeshStandardMaterial).clone();
  cloth.map = textile;
  cloth.roughness = 0.91;
  cloth.bumpMap = textile;
  cloth.bumpScale = 0.003;
  piece.material = cloth;
}

// A coarser weave for the close view on the bridge. Each pattern has
// different UV proportions, so keep the thread spacing consistent.
function weave(u: number, v: number) {
  const map = textile.clone();
  map.repeat.set(u, v);
  return map;
}
const jacketWeave = weave(1.17, 0.48);
const sleeveWeave = weave(0.45, 0.41);
const trouserWeave = weave(0.52, 0.74);

export function bridgeSuit(groom: T.Group) {
  groom.traverse((piece) => {
    if (!(piece instanceof T.Mesh) || piece.material.map !== textile) return;
    const cloth = piece.material as T.MeshStandardMaterial;
    const pattern =
      piece.geometry.name === "jacket"
        ? jacketWeave
        : piece.parent?.name === "stride"
          ? trouserWeave
          : sleeveWeave;
    cloth.map = cloth.bumpMap = pattern;
    cloth.bumpScale = 0.006;
  });
}

type Cut = "skin" | "sleeve" | "trouser";
const patterns: Record<Cut, number[]> = {
  skin: [
    0.052, 0.061, 0.059, 0.055, 0.051, 0.052, 0.055, 0.052, 0.046, 0.039, 0.035,
  ],
  sleeve: [
    0.08, 0.093, 0.088, 0.077, 0.076, 0.079, 0.08, 0.073, 0.068, 0.066, 0.067,
  ],
  trouser: [
    0.102, 0.11, 0.106, 0.098, 0.093, 0.092, 0.093, 0.091, 0.083, 0.079, 0.085,
  ],
};

function radius(cut: Cut, t: number, angle: number, bend: number) {
  const i = Math.min(9, Math.floor(t * 10));
  const r = T.MathUtils.lerp(
    patterns[cut][i],
    patterns[cut][i + 1],
    t * 10 - i,
  );
  if (cut === "skin") return r;
  if (cut === "sleeve" && t < 0.145) {
    const cap = 1 - t / 0.145;
    return 0.092 * Math.sqrt(1 - cap * cap);
  }
  const compression = Math.exp(-(((t - 0.51) / 0.119) ** 2));
  const crease =
    0.0035 * Math.sin(t * 71 + 2.2 * Math.cos(angle)) * compression;
  const hem =
    cut === "trouser"
      ? 0.006 *
        Math.sin(96 * t + Math.cos(angle)) *
        Math.exp(-(((t - 0.91) / 0.06) ** 2))
      : 0;
  return r + crease * (0.24 + bend) + hem + 0.0016 * Math.cos(4 * angle);
}

// Use a short bend at the joint so the sections follow the bones on both sides.
function seam(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
  const curve = new T.QuadraticBezierCurve3(
    a.clone().lerp(b, 0.49),
    b,
    b.clone().lerp(c, 0.51),
  );
  return new T.CatmullRomCurve3([
    a,
    a.clone().lerp(b, 0.27),
    ...curve.getPoints(14),
    b.clone().lerp(c, 0.73),
    c,
  ]);
}

function tailor(a: T.Vector3, b: T.Vector3, c: T.Vector3, cut: Cut) {
  const path = seam(a, b, c);
  const segments = 52;
  const sides = 32;
  const frame = path.computeFrenetFrames(segments, false);
  const bend = 1 - frame.tangents[0].dot(frame.tangents[segments]);
  const geo = new T.PlaneGeometry(1, 1, sides, segments);
  const { position } = geo.attributes;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = path.getPointAt(t);
    for (let j = 0; j <= sides; j++) {
      const angle = (j * Math.PI * 2) / sides;
      const r = radius(cut, t, angle, bend);
      const p = center
        .clone()
        .addScaledVector(frame.normals[i], Math.cos(angle) * r)
        .addScaledVector(frame.binormals[i], -Math.sin(angle) * r);
      position.setXYZ(i * (sides + 1) + j, ...p.toArray());
    }
  }
  smoothSeam(geo);
  return geo;
}

export function fitted(
  parent: T.Group,
  color: number,
  start: Point,
  joint: Point,
  end: Point,
  leg = false,
) {
  const a = new T.Vector3(...start);
  const b = new T.Vector3(...joint);
  const c = new T.Vector3(...end);
  const cut = color === skin ? "skin" : leg ? "trouser" : "sleeve";
  if (cut === "sleeve") a.addScaledVector(a.clone().sub(b).normalize(), 0.085);
  if (!leg)
    c.addScaledVector(
      b.clone().sub(c).normalize(),
      cut === "skin" ? 0.02 : 0.054,
    );
  const cloth = part(parent, color, 0, 0, 0, 1, 1, 1, tailor(a, b, c, cut));
  if (cut !== "skin") wool(cloth);
  return cloth.geometry;
}
