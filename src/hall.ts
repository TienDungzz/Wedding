import { abutment } from "./abutment";
import * as T from "three";
import { batch, part, group, limb, gold, type Point } from "./model";
import { finish, marble, skylight, wall } from "./hallMaterials";
import { aura } from "./light";
import { hallSigns } from "./hallSigns";
import { furniture } from "./platform";
import { platformHalfWidth, platformStart } from "./path";

// Local X runs across the tracks. Positive Z points back to the bridge.
const radius = 6.3,
  spring = 5.55,
  rise = 4.65;
const bay = 5.5,
  rear = -13.75,
  front = 19.25;
const iron = 0x163634;
const strut = new T.BoxGeometry();
const arch = (t: number, z: number, inset = 0): Point => [
  -(radius - inset) * Math.cos(t * Math.PI),
  spring + (rise - inset) * Math.sin(t * Math.PI),
  z,
];

function truss(frame: T.Group, z: number) {
  for (let i = 0; i < 48; i++) {
    const a = i / 48,
      b = (i + 1) / 48;
    for (const depth of [0.055, 0.39]) {
      limb(frame, iron, arch(a, z, depth), arch(b, z, depth), 0.095, strut);
      limb(
        frame,
        gold,
        arch(a, z + 0.055, depth),
        arch(b, z + 0.055, depth),
        0.025,
        strut,
      );
    }
    const brace = i % 2 ? 0.39 : 0.055;
    limb(
      frame,
      iron,
      arch(a, z, brace),
      arch(b, z, 0.445 - brace),
      0.056,
      strut,
    );
    if (i % 2 === 0)
      limb(frame, iron, arch(a, z, 0.055), arch(a, z, 0.39), 0.049, strut);
  }
  for (const s of [-1, 1]) {
    const x = s * (radius - 0.2);
    part(frame, iron, x, spring / 2, z, 0.32, spring, 0.32);
    part(frame, gold, x - s * 0.166, spring / 2, z, 0.03, spring, 0.054);
    for (const y of [0.36, 4.84, 5.25, 5.46]) {
      part(frame, iron, x, y, z, 0.51, 0.19, 0.52);
      part(frame, gold, x, y + 0.065, z, 0.56, 0.059, 0.57);
    }
  }
}

function roof(hall: T.Group, frame: T.Group) {
  const glass = new T.PlaneGeometry(1, 1, 96, 1);
  const positions = glass.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const u = glass.attributes.uv.getX(i),
      v = glass.attributes.uv.getY(i);
    positions.setXYZ(i, ...arch(u, T.MathUtils.lerp(front, rear, v)));
  }
  hall.add(new T.Mesh(glass, skylight()));
  for (let i = 0; i <= 6; i++) truss(frame, rear + bay * i);
  for (let i = 0; i <= 12; i++)
    limb(
      frame,
      iron,
      arch(i / 12, rear, 0.045),
      arch(i / 12, front, 0.045),
      0.064,
      strut,
    );
  const [x, y, z] = arch(0.77, -1, 0.34);
  aura(hall, x, y, z, 5.5, 0xffc76b);
  aura(hall, x, y, z, 1.52, 0xffffe5);
}

function windows(
  hall: T.Group,
  frame: T.Group,
  material: ReturnType<typeof finish>,
) {
  material.map!.wrapS = T.RepeatWrapping;
  material.map!.repeat.x = 6;
  for (const s of [-1, 1]) {
    const wall = new T.Mesh(
      new T.PlaneGeometry(front - rear, spring),
      material,
    );
    wall.rotation.y = (-s * Math.PI) / 2;
    wall.position.set(radius * s, spring / 2, (front + rear) / 2);
    hall.add(wall);
    for (const h of [0.47, 5.3, 5.52]) {
      part(frame, iron, s * 6.2, h, 2.75, 0.22, 0.18, 33);
      part(frame, gold, s * 6.08, h + 0.06, 2.75, 0.04, 0.046, 33);
    }
  }
}

function endWall(hall: T.Group, material: ReturnType<typeof finish>) {
  const outline = new T.Shape();
  outline.moveTo(-radius, 0);
  outline.lineTo(radius, 0);
  outline.absellipse(0, spring, radius, rise, 0, Math.PI, false, 0);
  const face = new T.ShapeGeometry(outline, 48);
  const uv = face.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + uv.getX(i) / (radius * 2), uv.getY(i) / (spring + rise));
  const end = new T.Mesh(face, material);
  end.position.z = rear;
  hall.add(end);
  aura(hall, 0, 2, rear + 0.24, 10, 0xffcb71);
  aura(hall, 0, 2, rear + 0.27, 4, 0xfff2c1);
}

function platformSurface() {
  const geometry = new T.PlaneGeometry(12.6, platformStart - rear, 5, 2);
  const widths = [
    -radius,
    -4.2,
    -platformHalfWidth,
    platformHalfWidth,
    4.2,
    radius,
  ];
  for (let i = 0; i < 18; i++) {
    const x = widths[i % 6],
      z = [rear, -2, platformStart][Math.floor(i / 6)];
    geometry.attributes.position.setXYZ(i, x, 0.54, z);
    geometry.attributes.uv.setXY(
      i,
      x / 12.6 + 0.5,
      (platformStart - z) / (platformStart - rear),
    );
  }
  // Two open track wells flank the raised island.
  const indices = Array.from(geometry.index!.array);
  geometry.setIndex(
    indices.filter((_, i) => ![6, 8].includes(Math.floor(i / 6))),
  );
  geometry.computeVertexNormals();
  return new T.Mesh(geometry, marble());
}

function deck(hall: T.Group, frame: T.Group) {
  const mid = (platformStart - 2) / 2;
  const length = platformStart + 2;
  part(frame, 0xc19b71, 0, 0.226, mid, platformHalfWidth * 2, 0.608, length);
  part(frame, 0xc19b71, 0, -1.97, (rear - 2) / 2, 12.6, 5, -rear - 2);
  part(frame, 0x72533f, 0, -2.84, -2.25, 12.6, 5.2, 23);
  hall.add(platformSurface());
  for (const s of [-1, 1]) {
    part(frame, 0xc19b71, s * 5.25, -1.97, mid, 2.1, 5, length);
    const edge = s * platformHalfWidth;
    part(frame, 0xf4c254, edge - s * 0.14, 0.544, mid, 0.052, 0.007, length);
    part(frame, 0xb97638, edge - s * 0.108, 0.544, mid, 0.012, 0.008, length);
    part(frame, 0xe5ceae, edge, 0.487, mid, 0.046, 0.11, length);
  }
}

export async function arrivalHall(scene: T.Scene, origin: number) {
  const [side, end] = await Promise.all([wall("windows"), wall("concourse")]);
  const hall = group(scene, origin);
  hall.rotation.y = -Math.PI / 2;
  const frame = group(hall);
  deck(hall, frame);
  abutment(hall, frame);
  roof(hall, frame);
  windows(hall, frame, side);
  endWall(hall, end);
  hallSigns(hall, frame);
  furniture(hall, frame);
  batch(frame);
  return hall;
}
