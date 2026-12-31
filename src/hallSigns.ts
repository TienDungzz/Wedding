import * as T from "three";
import { part, group, ball, cylinder, gold, ring, limb } from "./model";
import { signDepth } from "./arrival";
import { finish, painted, type Brush } from "./hallMaterials";

function face(c: Brush) {
  c.translate(256, 256);
  const paper = c.createRadialGradient(40, -40, 0, 0, 0, 255);
  paper.addColorStop(0, "#fffdf1");
  paper.addColorStop(0.86, "#fff0c8");
  paper.addColorStop(1, "#c08037");
  c.fillStyle = paper;
  c.fillRect(-256, -256, 512, 512);
  c.fillStyle = c.strokeStyle = "#382519";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 229, 0, 2 * Math.PI);
  c.stroke();
  c.font = "bold 40px Georgia,serif";
  c.textAlign = "center";
  const hours = [
    "XII",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
  ];
  for (let i = 0; i < 60; i++) {
    c.fillRect(-2, -226, 4, i % 5 === 0 ? 15 : 7);
    if (i % 5 === 0) c.fillText(hours[i / 5], 0, -162);
    c.rotate(Math.PI / 30);
  }
  for (const [angle, length] of [
    [-1.08, 133],
    [1.04, 190],
  ]) {
    c.save();
    c.rotate(angle);
    c.beginPath();
    c.moveTo(0, -length);
    c.lineTo(11, -length * 0.75);
    c.lineTo(5, 30);
    c.lineTo(-5, 30);
    c.lineTo(-11, -length * 0.75);
    c.fill();
    c.restore();
  }
}

function plaque(
  hall: T.Group,
  frame: T.Group,
  x: number,
  y: number,
  z: number,
  title: string,
) {
  const wide = title.length > 1;
  const w = wide ? 3.36 : 0.56,
    h = wide ? 0.58 : 0.61;
  const width = wide ? 1280 : 256;
  const map = painted(width, 256, (c) => {
    c.fillStyle = "#123530";
    c.fillRect(0, 0, width, 256);
    const brass = c.createLinearGradient(0, 0, 0, 256);
    ["#905516", "#ffe5a0", "#ffedb5", "#efb95a", "#aa6a2b"].forEach((v, i) =>
      brass.addColorStop(i / 4, v),
    );
    c.strokeStyle = c.fillStyle = brass;
    c.lineWidth = 7;
    c.strokeRect(10, 10, width - 20, 236);
    c.textAlign = "center";
    c.font = wide ? "bold 152px Georgia,serif" : "bold 196px Georgia,serif";
    c.fillText(title, width / 2, wide ? 185 : 193, width - 80);
  });
  part(frame, gold, x, y, z, w + 0.05, h + 0.05, 0.104);
  const lettering = new T.Mesh(new T.PlaneGeometry(w, h), finish(map));
  lettering.position.set(x, y, z + 0.054);
  hall.add(lettering);
  for (const s of [-1, 1]) {
    const pin = x + s * w * 0.43;
    const top = wide ? 6.51 : 6.42;
    limb(frame, gold, [pin, y + h / 2, z], [pin, top, z], 0.032);
    part(frame, gold, pin, y + h / 2 + 0.064, z, 0.115, 0.135, 0.115, ball);
  }
}

function crest(frame: T.Group) {
  const beam = group(frame, 0, 0, signDepth);
  limb(beam, gold, [0, 6.8, 0], [0, 9.81, 8.25 - signDepth], 0.066);
  for (const side of [-1, 1]) {
    const sweep = new T.CubicBezierCurve3(
      new T.Vector3(0, 6.98, 0),
      new T.Vector3(side * 1.1, 6.98, 0),
      new T.Vector3(side * 1.92, 6.44, 0),
      new T.Vector3(side * 2.35, 6.2, 0),
    );
    part(
      beam,
      gold,
      0,
      0,
      0,
      1,
      1,
      1,
      new T.TubeGeometry(sweep, 32, 0.038, 8, false),
    );
    limb(beam, gold, [side * 1.445, 5.86, 0], [side * 1.445, 6.7, 0], 0.044);
    for (const [x, y, r] of [
      [0.33, 6.76, 0.173],
      [0.77, 6.52, 0.303],
      [1.25, 6.3, 0.206],
      [1.79, 6.13, 0.349],
      [2.21, 6.08, 0.146],
    ]) {
      part(beam, gold, side * x, y, 0, r, r, 0.79, ring);
    }
    limb(
      beam,
      gold,
      [side * 3.17, 6.4, 0],
      [side * 3.17, 9.19, 8.25 - signDepth],
      0.05,
    );
    part(beam, gold, side * 3.17, 6.42, 0, 0.68, 0.07, 0.09);
    part(beam, gold, side * 3.17, 6.52, 0, 0.14, 0.14, 1, ring);
  }
}

export function hallSigns(hall: T.Group, frame: T.Group) {
  crest(frame);
  const z = signDepth,
    y = 5.99;
  const clock = group(frame, 0, y, z);
  part(clock, gold, 0, 0, 0, 1.44, 0.19, 1.44, cylinder).rotation.x =
    Math.PI / 2;
  part(clock, gold, 0, 0, 0.1, 0.686, 0.686, 1, ring);
  part(clock, gold, 0, 0, 0.125, 0.12, 0.12, 0.09, ball);
  part(clock, gold, 0, 0.88, 0, 0.085, 0.4, 0.085, cylinder);
  for (const h of [0.77, 0.98])
    part(clock, gold, 0, h, 0, 0.18, 0.154, 0.18, ball);
  const dial = new T.Mesh(
    new T.CircleGeometry(0.65, 80),
    finish(painted(512, 512, face)),
  );
  dial.position.set(0, y, z + 0.103);
  hall.add(dial);
  plaque(hall, frame, 0, 4.88, z, "GA BÌNH MINH");
  for (const s of [-1, 1])
    plaque(hall, frame, s * 3.17, 4.23, z, s === -1 ? "1" : "2");
}
