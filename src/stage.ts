import { closingGap } from "./pose";
import { contact } from "./light";
import * as T from "three";
import { journeyAt, starts } from "./journey";
import { group } from "./model";
import { actor } from "./couple";
import { surroundings } from "./scenery";
import { crossBridge } from "./rainBridge";
import { spacing } from "./rainWalk";
import { weather } from "./weather";

type State = ReturnType<typeof journeyAt>;
type Chapter = State["chapter"];

function lighting(scene: T.Scene, chapter: Chapter) {
  const night = chapter === "proposal",
    rain = chapter === "rain";
  const color = night ? 0x112547 : rain ? 0x8997a1 : 0xffeacd;
  if (!rain) scene.fog = new T.Fog(color, 7, night ? 21 : 26);
  const sun = new T.DirectionalLight(
    night ? 0xffcf99 : 0xffe1ba,
    night ? 3.5 : rain ? 1.91 : 2.1,
  );
  sun.position.set(-2, 4, 4);
  const rim = new T.DirectionalLight(
    night ? 0x9dc5ff : 0xffc480,
    night ? 4.6 : rain ? 7.4 : 3.9,
  );
  rim.position.set(2, 3, -4);
  scene.add(
    sun,
    rim,
    new T.HemisphereLight(
      night ? 0xb4caff : 0xfff7ed,
      0xd48d76,
      night ? 0.55 : rain ? 0.71 : 1.07,
    ),
  );
}

function stage(chapter: Chapter, environment: T.Texture) {
  const scene = new T.Scene();
  scene.environment = environment;
  scene.environmentIntensity = chapter === "proposal" ? 0.17 : 0.36;
  lighting(scene, chapter);
  if (chapter !== "rain") surroundings(scene, chapter);
  const pair = group(scene);
  const groom = actor(pair, false, chapter);
  const bride = actor(pair, true, chapter);
  const left = groom.person,
    right = bride.person;
  for (const person of [left, right])
    contact(person, chapter === "summer" ? 1.76 : 1.36, 1.52, 0.017);
  const atmosphere = weather(scene, chapter);
  const bridge =
    chapter === "rain" ? crossBridge(scene, pair, left, right) : null;
  function pose(local: number, time: number, aspect: number) {
    const gap =
      chapter === "ending"
        ? closingGap
        : chapter === "meeting"
          ? 0.537
          : chapter === "proposal" || chapter === "summer"
            ? 0.649
            : bridge
              ? spacing
              : 0.436;
    left.position.x = -gap;
    right.position.x = gap;
    groom.pose(local, time);
    bride.pose(local, time);
    bridge?.(local, time, aspect);
    atmosphere(
      time === 0 || bridge || chapter === "proposal" ? time : local * 3,
    );
  }
  return { scene, pair, pose };
}

function frame(camera: T.PerspectiveCamera, state: State, aspect: number) {
  const { chapter, local } = state;
  if (chapter === "rain") {
    camera.clearViewOffset();
    camera.fov = 23;
    camera.aspect = aspect;
    const d = Math.max(9.49, 4.87 / aspect);
    camera.position.set(0, 1.58, d);
    camera.lookAt(0, 1.26, 0);
    camera.updateProjectionMatrix();
    return;
  }
  camera.fov = 38;
  const end = chapter === "ending";
  const zoom = end ? T.MathUtils.smoothstep(local, 0, 1) : 0;
  const height =
    chapter === "summer" ? 0.749 : end ? 1.59 - 0.012 * zoom : 1.17;
  const width =
    chapter === "proposal" ? 3.51 : chapter === "summer" ? 3.64 : 2.96;
  const halfFov = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  const radius = end
    ? Math.max(3.92 - 1.69 * zoom, (2.12 - 0.52 * zoom) / aspect)
    : Math.max(5.42 - local * 0.38, width / (2 * aspect * halfFov));
  const y = chapter === "ceremony" && aspect < 1 ? 0.32 : height;
  camera.aspect = aspect;
  const aside = chapter === "ceremony" && innerWidth >= 850;
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    aside ? innerWidth * 0.164 : 0,
    0,
    innerWidth,
    innerHeight,
  );
  camera.updateProjectionMatrix();
  const tilt = chapter === "summer" ? 0.154 : end ? 0.045 : 0.096;
  camera.position.set(
    (end ? 0.075 : 0.239) * Math.sin(Math.PI * local),
    y + tilt * radius,
    radius,
  );
  camera.lookAt(0, y, end ? 0.167 : 0);
}

export function createStage(environment: T.Texture) {
  const camera = new T.PerspectiveCamera(38, 1, 0.05, 65);
  const cache = new Map<Chapter, ReturnType<typeof stage>>();
  const order = Object.keys(starts) as Chapter[];
  function prepare(chapter: Chapter) {
    if (!cache.has(chapter)) cache.set(chapter, stage(chapter, environment));
    return cache.get(chapter)!;
  }
  function preload(chapter: Chapter) {
    const next = order[order.indexOf(chapter) + 1];
    if (next && next !== "arrival") prepare(next);
  }
  function show(
    renderer: T.WebGLRenderer,
    state: State,
    aspect: number,
    time: number,
  ) {
    const current = prepare(state.chapter);
    current.pose(state.local, time, aspect);
    frame(camera, state, aspect);
    renderer.render(current.scene, camera);
    return current.pair.children.length;
  }
  return { show, preload };
}
