import * as T from "three";
import { part, group, flower, gold, cylinder } from "./model";
import { masonry } from "./surfaces";
import { platformStart } from "./path";

// Bridge the stream with a recessed arch underneath the end of the island.
export function abutment(hall: T.Group, frame: T.Group) {
  const z = platformStart;
  const face = new T.Shape();
  face.moveTo(-6.3, -0.237);
  face.lineTo(6.3, -0.237);
  face.lineTo(6.3, -5.2);
  face.lineTo(1.91, -5.2);
  face.absarc(0, -2.69, 1.91, 0, Math.PI, false);
  face.lineTo(-1.91, -5.2);
  face.lineTo(-6.3, -5.2);
  face.closePath();
  const stones = new T.ExtrudeGeometry(face, { bevelEnabled: false, depth: 7 });
  const wall = masonry();
  wall.map = wall.map!.clone();
  wall.map.repeat.set(0.4, 0.4);
  wall.bumpMap = wall.map;
  const wallMesh = new T.Mesh(stones, wall);
  wallMesh.position.z = z - 7;
  hall.add(wallMesh);
  part(frame, 0x251e18, 0, -2.86, z - 6, 4, 4.56, 0.2);
  for (let i = 0; i < 23; i++) {
    const a = ((i + 0.5) * Math.PI) / 23;
    part(
      frame,
      i % 2 ? 0xc9a67d : 0xe4c495,
      2.068 * Math.cos(a),
      -2.69 + 2.068 * Math.sin(a),
      z + 0.025,
      i === 11 ? 0.53 : 0.356,
      0.284,
      0.196,
    ).rotation.z = a;
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      part(frame, 0xd4b38e, s * 2.08, -2.87 - i * 0.354, z, 0.36, 0.344, 0.244);
    part(frame, 0xe7c99a, s * 5.26, 0.26, z, 2.09, 0.54, 0.21);
    part(frame, 0xcdb088, s * 5.25, -0.1, z + 1.52, 2.1, 0.17, 3.05);
    part(frame, 0xbda07a, s * 6.05, -2.6, z + 2.74, 0.48, 5.2, 0.52);
  }
  part(frame, 0xe0bc8a, 0, 0.19, z, 4.87, 0.69, 0.226);
  part(frame, 0xffdfb7, 0, 0.454, z + 0.05, 4.89, 0.148, 0.306);
  railing(frame, z);
}

function railing(frame: T.Group, z: number) {
  const rail = group(frame, 0, 0.54, z - 0.07);
  for (let i = -12; i <= 12; i++) {
    const pole = i % 6 === 0;
    part(
      rail,
      0x173a32,
      i * 0.185,
      0.33,
      0,
      pole ? 0.062 : 0.026,
      0.69,
      0.046,
      cylinder,
    );
    if (pole)
      part(rail, gold, i * 0.185, 0.7, 0, 0.086, 0.108, 0.086, cylinder);
    for (let j = 0; j < 2; j++) {
      const y = 0.15 + 0.08 * Math.sin(i * 2 + j) - j * 0.19;
      part(rail, 0x51672c, i * 0.18, y, 0.204, 0.239, 0.17, 0.148);
      flower(rail, i * 0.18, y + 0.034, 0.288, 0.164);
    }
  }
  part(rail, gold, 0, 0.659, 0, 4.51, 0.048, 0.071);
  part(rail, 0x173a32, 0, 0.466, 0, 4.51, 0.039, 0.049);
}
