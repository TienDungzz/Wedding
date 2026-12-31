import * as T from "three";
import {
  group,
  part,
  limb,
  batch,
  ball,
  bud,
  cylinder,
  ring,
  flower,
  ivory,
  wine,
  gold,
  type Point,
} from "./model";
import type { starts } from "./journey";
type Chapter = keyof typeof starts;
const skin = 0xffba89,
  hair = 0x361b18,
  lock = 0x49271f,
  eye = 0x20141a,
  brown = 0x523323,
  sage = 0x60754b;
const jacket = new T.CylinderGeometry(0.193, 0.224, 0.59, 28);
const skirt = new T.LatheGeometry(
  [
    [0.45, 0],
    [0.41, 0.1],
    [0.34, 0.36],
    [0.19, 0.78],
    [0.16, 0.86],
  ].map(([x, y]) => new T.Vector2(x, y)),
  40,
);
const hem = new T.TorusGeometry(0.438, 0.014, 6, 48);
const smile = new T.TorusGeometry(1, 0.105, 6, 18, 1.6);

function face(head: T.Group, bride: boolean, closed: boolean) {
  part(head, skin, 0, 0, 0, 0.714, 0.705, 0.671, ball);
  part(head, skin, 0, -0.082, 0.33, 0.069, 0.063, 0.066, ball);
  part(head, 0x963d33, 0, -0.111, 0.302, 0.066, 0.06, 0.076, smile).rotation.z =
    -2.37;
  for (const s of [-1, 1]) {
    part(head, skin, s * 0.339, -0.04, 0, 0.115, 0.156, 0.109, ball);
    if (bride)
      part(head, gold, s * 0.365, -0.114, 0.027, 0.051, 0.065, 0.051, ball);
    const orbit = group(head, s * 0.14, -0.014, 0.307);
    orbit.rotation.y = s * 0.42;
    if (closed) {
      part(orbit, eye, 0, 0.03, 0.008, 0.064, 0.051, 0.111, smile).rotation.z =
        -2.37;
    } else {
      part(orbit, eye, 0, 0, 0.004, 0.079, 0.114, 0.038, ball);
      part(orbit, ivory, -0.012, 0.021, 0.023, 0.023, 0.027, 0.008, ball);
    }
    part(orbit, hair, 0, 0.091, -0.007, 0.106, 0.02, 0.021, ball).rotation.z =
      -s * 0.11;
    part(orbit, 0xf68970, s * 0.056, -0.077, -0.009, 0.093, 0.039, 0.017, ball);
    if (bride && !closed)
      limb(orbit, eye, [s * 0.02, 0.031, 0.013], [s * 0.054, 0.048, 0], 0.013);
  }
}

function hairstyle(head: T.Group, bride: boolean, wedding: boolean) {
  part(head, hair, 0, 0.072, -0.081, 0.775, 0.716, 0.698, ball);
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.109;
    const y = 0.287 - x * x * 1.49;
    part(
      head,
      i % 2 ? lock : hair,
      x,
      y,
      0.15,
      0.224,
      0.291,
      0.286,
      ball,
    ).rotation.z = bride ? x * 2.5 : -0.64;
  }
  if (!bride) return;
  longHair(head, wedding);
}

function longHair(head: T.Group, wedding: boolean) {
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.096;
    part(
      head,
      i % 2 ? lock : hair,
      x,
      -0.22,
      -0.15,
      0.222,
      0.942,
      0.352,
      ball,
    ).rotation.z = x * 0.44;
    part(
      head,
      hair,
      x * 1.25,
      -0.51,
      -0.135,
      0.196,
      0.446,
      0.28,
      ball,
    ).rotation.z = -x;
  }
  for (const s of [-1, 1]) {
    part(
      head,
      ivory,
      s * 0.126,
      0.24,
      -0.359,
      0.335,
      0.19,
      0.141,
      ball,
    ).rotation.z = s * 0.38;
    if (wedding)
      for (let i = 0; i < 4; i++) {
        const f = flower(
          head,
          s * 0.364,
          0.119 + i * 0.047,
          0.121 - i * 0.058,
          0.098,
        );
        f.rotation.y = s * 1.1;
      }
  }
}

function legs(
  person: T.Group,
  bride: boolean,
  kneel: boolean,
  picnic: boolean,
) {
  for (const s of [-1, 1]) {
    const z = s * 0.116;
    const hip: Point = [z, 0.794, 0];
    const knee: Point = [z, 0.45, 0.025];
    const ankle: Point = [z, 0.115, 0];
    if (kneel) {
      hip[1] = 0.53;
      knee[1] = s > 0 ? 0.565 : 0.104;
      knee[2] = s > 0 ? 0.395 : 0;
      ankle[2] = s > 0 ? 0.38 : -0.44;
    } else if (picnic) {
      hip[1] = 0.191;
      knee.splice(0, 3, s * 0.304, 0.202, 0.288);
      ankle.splice(0, 3, -z, 0.09, 0.47);
    }
    for (const [a, b] of [
      [hip, knee],
      [knee, ankle],
    ])
      limb(person, bride ? skin : brown, a, b, bride ? 0.135 : 0.196);
    part(person, bride ? skin : brown, ...knee, 0.197, 0.192, 0.195, ball);
    const shoe = part(
      person,
      bride ? ivory : 0x38201b,
      z,
      0.081,
      ankle[2] + 0.058,
      0.18,
      0.158,
      0.305,
      ball,
    );
    if (kneel && s < 0) {
      shoe.rotation.x = 1.26;
      shoe.position.y = 0.15;
      shoe.position.z -= 0.11;
    }
  }
}

function dress(torso: T.Group, wedding: boolean, picnic: boolean) {
  part(torso, ivory, 0, 0.296, 0, 0.42, 0.667, 0.351, ball);
  const gown = part(torso, ivory, 0, -0.651, 0, 1, 1, 1, skirt);
  if (wedding) {
    gown.scale.set(1.26, 1.21, 1.26);
    gown.position.y = -0.818;
  } else if (picnic) {
    gown.position.set(0, -0.17, 0.152);
    gown.scale.set(1.23, 0.44, 1.16);
  }
  for (const y of [0.038, 0.079]) {
    const trim = part(
      torso,
      gold,
      0,
      gown.position.y + y,
      gown.position.z,
      gown.scale.x,
      1,
      gown.scale.z,
      hem,
    );
    trim.rotation.x = Math.PI / 2;
  }
  for (const s of [-1, 1])
    part(torso, ivory, s * 0.225, 0.499, 0, 0.239, 0.22, 0.245, ball);
  part(torso, gold, 0, 0.144, 0, 0.392, 0.043, 0.335, cylinder);
  flower(torso, 0.124, 0.146, 0.144, 0.094);
}

function suit(torso: T.Group, color: number) {
  part(torso, color, 0, 0.285, 0, 1.22, 1, 0.86, jacket);
  part(torso, ivory, 0, 0.456, 0.162, 0.179, 0.226, 0.043, ball);
  for (const s of [-1, 1]) {
    part(
      torso,
      color,
      s * 0.105,
      0.419,
      0.158,
      0.076,
      0.341,
      0.066,
    ).rotation.z = -s * 0.43;
    part(
      torso,
      wine,
      s * 0.045,
      0.541,
      0.204,
      0.118,
      0.061,
      0.045,
      ball,
    ).rotation.z = s * 0.15;
  }
  for (let i = 0; i < 3; i++)
    part(torso, gold, 0, 0.078 + 0.087 * i, 0.19, 0.033, 0.033, 0.031, ball);
  flower(torso, -0.16, 0.439, 0.17, 0.096);
}

function hands(
  torso: T.Group,
  bride: boolean,
  color: number,
  chapter: Chapter,
) {
  for (const s of [-1, 1]) {
    const shoulder: Point = [s * 0.22, 0.486, 0];
    const elbow: Point = [s * 0.277, 0.224, 0.069];
    const hand: Point = [s * 0.274, -0.031, 0.103];
    if (bride || chapter === "ending")
      hand.splice(0, 3, s * 0.059, 0.263, 0.323);
    if (chapter === "proposal") {
      hand.splice(0, 3, s * 0.069, bride ? 0.517 : 0.49, bride ? 0.24 : 0.555);
      elbow[2] = bride ? 0.1 : 0.26;
    }
    if (chapter === "summer" && !bride)
      hand.splice(0, 3, s * 0.13, 0.769, 0.388);
    if (chapter === "rain" && bride && s === -1)
      hand.splice(0, 3, -0.391, 0.319, 0.284);
    if (chapter === "rain" && !bride && s === 1)
      hand.splice(0, 3, 0.398, 0.391, 0.254);
    if (chapter === "ending") hand[1] = bride ? 0.442 : 0.41;
    limb(torso, color, shoulder, elbow, bride ? 0.122 : 0.164);
    part(torso, color, ...elbow, 0.155, 0.151, 0.154, ball);
    const lower = bride ? skin : color;
    limb(torso, lower, elbow, hand, bride ? 0.111 : 0.142);
    part(torso, skin, ...hand, 0.129, 0.144, 0.154, ball);
  }
}

function accessories(torso: T.Group, bride: boolean, chapter: Chapter) {
  if (bride && ["meeting", "ceremony", "summer"].includes(chapter)) {
    for (let i = 0; i < 12; i++) {
      const a = 2.4 * i;
      const x = 0.046 * Math.sqrt(i) * Math.sin(a);
      const y = 0.046 * Math.sqrt(i) * Math.cos(a);
      limb(torso, 0x496038, [0, 0.106, 0.33], [x, 0.397 + y, 0.426], 0.019);
      flower(
        torso,
        x,
        0.397 + y,
        0.481 - Math.hypot(x, y) * 0.42,
        0.127,
        chapter === "summer" ? 0xffba19 : ivory,
      );
    }
  } else if (!bride && chapter === "summer") {
    part(torso, eye, 0, 0.794, 0.405, 0.33, 0.221, 0.171);
    part(
      torso,
      gold,
      0,
      0.804,
      0.499,
      0.166,
      0.165,
      0.123,
      cylinder,
    ).rotation.x = Math.PI / 2;
    part(torso, 0x162332, 0, 0.804, 0.544, 0.141, 0.142, 0.115, ball);
  } else if (!bride && chapter === "proposal") {
    part(torso, wine, 0, 0.566, 0.572, 0.265, 0.108, 0.264);
    part(torso, gold, 0, 0.616, 0.572, 0.253, 0.018, 0.254);
    part(torso, wine, 0, 0.708, 0.421, 0.265, 0.235, 0.068).rotation.x = -0.254;
    part(torso, gold, 0, 0.68, 0.574, 0.063, 0.063, 0.125, ring);
    part(torso, ivory, 0, 0.75, 0.574, 0.042, 0.051, 0.041, bud);
  } else if (!bride && chapter === "meeting") {
    part(torso, 0x773e24, -0.314, -0.254, 0.115, 0.182, 0.34, 0.51);
    part(
      torso,
      gold,
      -0.31,
      -0.096,
      0.115,
      0.11,
      0.094,
      0.137,
      ring,
    ).rotation.y = Math.PI / 2;
    for (const s of [-1, 1])
      part(torso, gold, -0.314, -0.254, 0.115 + s * 0.16, 0.19, 0.346, 0.025);
  }
}

export function actor(parent: T.Group, bride: boolean, chapter: Chapter) {
  const person = group(parent);
  const wedding = chapter === "ceremony" || chapter === "ending";
  const kneel = chapter === "proposal" && !bride;
  const picnic = chapter === "summer";
  const color = bride ? ivory : wedding ? 0x21212a : sage;
  if (!bride || !picnic) legs(person, bride, kneel, picnic);
  const torso = group(person, 0, kneel ? 0.531 : picnic ? 0.191 : 0.804);
  torso.rotation.x = kneel ? 0.04 : 0;
  if (bride) dress(torso, wedding, picnic);
  else suit(torso, color);
  part(torso, skin, 0, 0.596, 0, 0.18, 0.22, 0.18, cylinder);
  const head = group(torso, 0, 0.926, 0.022);
  head.rotation.x =
    chapter === "proposal"
      ? bride
        ? 0.294
        : -0.29
      : chapter === "ending"
        ? 0.19
        : 0;
  head.rotation.y = chapter === "ceremony" ? (bride ? -0.42 : 0.42) : 0;
  face(head, bride, chapter === "ending");
  hairstyle(head, bride, wedding);
  hands(torso, bride, color, chapter);
  accessories(torso, bride, chapter);
  const angle = {
    meeting: 0.96,
    summer: 0.91,
    rain: 0.19,
    proposal: 1.32,
    ceremony: 0.22,
    ending: 1.32,
    ticket: 0,
    arrival: 0,
  };
  person.rotation.y = (bride ? -1 : 1) * angle[chapter];
  return batch(person);
}
