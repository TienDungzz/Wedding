import * as T from "three";
import {
  group,
  part,
  limb,
  batch,
  ball,
  cylinder,
  flower,
  ivory,
  gold,
  type Point,
} from "./model";
import type { starts } from "./journey";
import { luggage, shoes, wrist, ringBox } from "./details";
import { skin, portrait } from "./portrait";
import { hairstyle } from "./hair";
import { dress, suit } from "./clothing";
type Chapter = keyof typeof starts;
const eye = 0x241719,
  brown = 0x593424,
  sage = 0x566943;

function legs(
  person: T.Group,
  bride: boolean,
  kneel: boolean,
  picnic: boolean,
) {
  for (const s of [-1, 1]) {
    const z = s * (bride ? 0.081 : 0.112);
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
      limb(person, bride ? skin : brown, a, b, bride ? 0.109 : 0.184);
    part(
      person,
      bride ? skin : brown,
      ...knee,
      bride ? 0.115 : 0.187,
      bride ? 0.118 : 0.184,
      bride ? 0.115 : 0.187,
      ball,
    );
    shoes(person, ankle, bride, kneel && s < 0);
  }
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
    if (chapter === "meeting" && !bride && s === -1) hand[0] = -0.319;
    if (chapter === "rain" && bride && s === -1)
      hand.splice(0, 3, -0.456, 0.397, 0.171);
    if (chapter === "rain" && !bride && s === 1)
      hand.splice(0, 3, 0.362, 0.39, 0.308);
    if (chapter === "ending") {
      hand[1] = bride ? 0.441 : 0.413;
      hand[2] = 0.289;
    }
    const arm = bride ? skin : color;
    limb(torso, arm, shoulder, elbow, bride ? 0.122 : 0.164);
    part(
      torso,
      arm,
      ...elbow,
      bride ? 0.114 : 0.155,
      bride ? 0.119 : 0.155,
      bride ? 0.115 : 0.155,
      ball,
    );
    const palm = new T.Vector3(...hand);
    const axis = new T.Vector3(...elbow).sub(palm).normalize();
    const cuff = palm.addScaledVector(axis, bride ? 0.032 : 0.061).toArray();
    limb(torso, arm, elbow, cuff, bride ? 0.104 : 0.142);
    wrist(torso, elbow, hand, s, bride, chapter === "meeting" && !bride);
  }
}

function accessories(torso: T.Group, bride: boolean, chapter: Chapter) {
  if (bride && ["meeting", "ceremony", "summer"].includes(chapter)) {
    for (let i = 0; i < 12; i++) {
      const a = 2.4 * i;
      const x = 0.046 * Math.sqrt(i) * Math.sin(a);
      const y = 0.046 * Math.sqrt(i) * Math.cos(a);
      limb(torso, 0x496038, [0, 0.106, 0.33], [x, 0.397 + y, 0.426], 0.019);
      const head = flower(
        torso,
        x,
        0.397 + y,
        0.467 - Math.hypot(x, y) * 0.49,
        0.127,
        chapter === "summer" ? 0xffba19 : ivory,
      );
      head.rotation.set(-y * 3.45, x * 3.45, a);
      if (i % 2 === 0)
        part(
          torso,
          0x60794d,
          x * 1.24,
          0.388 + y * 1.23,
          0.37,
          0.061,
          0.146,
          0.033,
          ball,
        ).rotation.z = -a;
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
    ringBox(torso);
  } else if (!bride && chapter === "meeting") luggage(torso);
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
  else suit(torso, color, wedding);
  part(torso, skin, 0, 0.604, 0, 0.155, 0.247, 0.155, cylinder);
  const head = group(torso, 0, 0.923, 0.029);
  head.rotation.x =
    chapter === "proposal"
      ? bride
        ? 0.137
        : -0.156
      : chapter === "ending"
        ? 0.284
        : 0;
  head.rotation.y = chapter === "ceremony" ? (bride ? -0.42 : 0.42) : 0;
  portrait(head, bride, chapter === "ending");
  if (chapter === "meeting") {
    head.rotation.x = bride ? -0.135 : 0.138;
    head.rotation.y = bride ? -0.07 : 0.07;
  }
  hairstyle(head, bride, wedding);
  head.scale.setScalar(bride ? 0.921 : 0.891);
  if (chapter === "meeting" || chapter === "rain" || chapter === "proposal")
    person.scale.setScalar(bride ? 0.939 : 1.055);
  hands(torso, bride, color, chapter);
  accessories(torso, bride, chapter);
  const angle = {
    meeting: 0.808,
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
