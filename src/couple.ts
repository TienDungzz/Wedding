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
import { skin, portrait, neckline } from "./portrait";
import { hairstyle, ribbon } from "./hair";
import { turn, closingAngle, closingHand } from "./pose";
import { rainHands, autumnFlowers } from "./rainWalk";
import { articulate } from "./rig";
import { fitted } from "./tailoring";
import { bridalVeil } from "./embroidery";
import { dress, suit } from "./clothing";
type Chapter = keyof typeof starts;
const eye = 0x241719,
  brown = 0x593424,
  sage = 0x53653b;

function legs(
  person: T.Group,
  bride: boolean,
  kneel: boolean,
  picnic: boolean,
  wedding: boolean,
) {
  for (const s of [-1, 1]) {
    const z = s * (bride ? 0.081 : 0.112);
    const hip: Point = [z, 0.794, 0];
    const step = s * (bride ? -0.097 : 0.115);
    const knee: Point = [z * 0.82, 0.45, 0.036 + 0.51 * step];
    const ankle: Point = [z * (bride ? 1.06 : 1.22), 0.115, step];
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
    fitted(
      person,
      bride ? skin : wedding ? 0x211e23 : brown,
      hip,
      knee,
      ankle,
      true,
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
  const shapes: T.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const shoulder: Point = [s * 0.22, 0.486, 0];
    const elbow: Point = [s * 0.28, 0.221, 0.038];
    const hand: Point = [s * 0.253, -0.019, 0.135];
    if (
      !bride &&
      s === 1 &&
      (chapter === "meeting" || chapter === "ceremony")
    ) {
      elbow.splice(0, 3, 0.327, 0.22, -0.096);
      hand.splice(0, 3, 0.213, 0.096, 0.143);
    }
    if (bride) hand.splice(0, 3, s * 0.054, 0.217, 0.323);
    if (chapter === "proposal") {
      hand.splice(0, 3, s * 0.069, bride ? 0.517 : 0.49, bride ? 0.24 : 0.555);
      elbow[2] = bride ? 0.1 : 0.26;
    }
    if (chapter === "summer" && !bride)
      hand.splice(0, 3, s * 0.13, 0.769, 0.388);
    if (chapter === "meeting" && !bride && s === -1) hand[0] = -0.319;
    if (chapter === "rain") rainHands(bride, s, elbow, hand);
    if (chapter === "ending") {
      hand.splice(0, 3, ...closingHand(bride, s));
      elbow.splice(0, 3, s * 0.223, 0.198, 0.149);
    }
    shapes.push(fitted(torso, bride ? skin : color, shoulder, elbow, hand));
    wrist(torso, elbow, hand, s, bride, chapter);
  }
  return shapes;
}

function accessories(torso: T.Group, bride: boolean, chapter: Chapter) {
  if (bride && chapter === "rain") return autumnFlowers(torso);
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

function styleHead(
  torso: T.Group,
  bride: boolean,
  wedding: boolean,
  chapter: Chapter,
) {
  const head = group(torso, 0, 0.878, 0.029);
  if (chapter === "proposal")
    head.rotation.set(bride ? 0.206 : -0.245, bride ? 0.231 : -0.202, 0, "YXZ");
  if (chapter === "ceremony") head.rotation.y = bride ? -0.5 : 0.5;
  const addFace = portrait(head, bride);
  if (chapter === "ending") {
    head.position.set(bride ? -0.035 : 0.035, bride ? 0.857 : 0.927, 0.048);
    head.rotation.set(
      bride ? -0.09 : 0.314,
      bride ? -0.172 : 0.246,
      bride ? 0.096 : -0.06,
      "YXZ",
    );
  }
  if (chapter === "meeting" || chapter === "ceremony") {
    head.rotation.x = bride ? -0.135 : 0.138;
    head.rotation.y += bride ? 0.012 : -0.012;
  }
  if (chapter === "rain") {
    head.position.y += bride ? -0.018 : -0.024;
    if (!bride) head.position.x -= 0.044;
    head.rotation.order = "YXZ";
    head.rotation.y = bride ? -0.405 : 0.928;
    head.rotation.x = bride ? -0.151 : 0.181;
  }
  hairstyle(head, bride, wedding);
  if (bride && !wedding) ribbon(head);
  head.scale.setScalar(
    (bride ? 0.817 : 0.79) * (chapter === "rain" ? (bride ? 0.925 : 0.891) : 1),
  );
  batch(head);
  return { head, expression: addFace() };
}

export function actor(parent: T.Group, bride: boolean, chapter: Chapter) {
  const person = group(parent);
  const wedding = chapter === "ceremony" || chapter === "ending";
  const kneel = chapter === "proposal" && !bride;
  const picnic = chapter === "summer";
  const color = bride ? ivory : wedding ? 0x21212a : sage;
  if (chapter !== "rain" && (!bride || !picnic))
    legs(person, bride, kneel, picnic, wedding);
  batch(person);
  const torso = group(person, 0, kneel ? 0.531 : picnic ? 0.191 : 0.804);

  const skirt = bride ? group(person) : undefined;
  if (skirt) {
    dress(torso, skirt, wedding, picnic);
    batch(skirt);
  } else suit(torso, color, wedding, chapter === "rain");
  neckline(torso, bride);
  batch(torso);
  const { head, expression } = styleHead(torso, bride, wedding, chapter);
  if (["meeting", "rain", "proposal", "ceremony"].includes(chapter))
    person.scale.setScalar(bride ? 0.939 : 1.055);
  const arms = group(person, 0, torso.position.y);
  const shapes = hands(arms, bride, color, chapter);
  accessories(arms, bride, chapter);
  batch(arms);
  const angle = {
    meeting: 0.942,
    summer: 0.91,
    rain: turn,
    proposal: 1.32,
    ceremony: 0.36,
    ending: closingAngle,
    ticket: 0,
    arrival: 0,
  };
  person.rotation.y = (bride ? -1 : 1) * angle[chapter];
  if (wedding || chapter === "rain") {
    for (const node of [person, torso, head, arms]) backlight(node, bride);
    if (skirt) backlight(skirt, bride);
  }
  if (bride && wedding) bridalVeil(person);
  return {
    person,
    pose: articulate(
      chapter,
      bride,
      torso,
      head,
      arms,
      shapes,
      expression,
      skirt,
    ),
  };
}

// The low sun behind the arch catches the outer edges of hair and clothing.
function backlight(person: T.Group, bride: boolean) {
  for (const mesh of person.children) {
    if (!(mesh instanceof T.InstancedMesh)) continue;
    const material: T.MeshStandardMaterial = mesh.material;
    if (material.metalness) continue;

    material.onBeforeCompile = (shader) => {
      shader.uniforms.rimSide = { value: bride ? 0.74 : -0.74 };
      shader.fragmentShader =
        "uniform float rimSide;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float litSide=smoothstep(-.28,.84,dot(normal,vec3(rimSide,.75,0.)));
        outgoingLight+=vec3(1.44,.62,.175)*pow(grazing,2.9)*litSide;
        #include <opaque_fragment>
      `,
        );
    };
  }
}
