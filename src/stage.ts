import * as T from "three";
import type { journeyAt } from "./journey";
type State = ReturnType<typeof journeyAt>;
const ivory = 0xfff9ea,
  brass = 0xc69850,
  wine = 0x79243c;
const box = new T.BoxGeometry();
const ball = new T.SphereGeometry(0.5, 16, 12);
const ring = new T.TorusGeometry(1, 0.045, 8, 48);
const materials = new Map<number, T.MeshStandardMaterial>();

function block(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  shape: T.BufferGeometry = box,
) {
  if (!materials.has(color))
    materials.set(color, new T.MeshStandardMaterial({ color }));
  const mesh = new T.Mesh(shape, materials.get(color));
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}

export function stationFacade(parent: T.Object3D) {
  const hall = new T.Group();
  parent.add(hall);
  block(hall, ivory, 0, 1.4, 0, 12, 2.8, 2);
  block(hall, wine, 0, 2.9, 0, 12.5, 0.35, 2.6);
  block(hall, 0xe6c99c, 0, 2.3, 0, 2.3, 4.6, 2.5);
  block(hall, wine, 0, 4.8, 0, 2.65, 0.35, 2.7);
  for (const x of [-5, -3.3, 0, 3.3, 5]) {
    block(hall, 0x34564e, x, 1.1, 1.28, 1.22, 2.2, 0.1);
    block(hall, brass, x, 2.28, 1.28, 1.38, 0.14, 0.2);
  }
  block(hall, ivory, 0, 3.53, 1.28, 1.6, 1.6, 0.15, ball);
  block(hall, brass, 0, 3.53, 1.35, 0.8, 0.8, 0.8, ring);
  block(hall, wine, 0, 3.8, 1.4, 0.06, 0.55, 0.04);
  block(hall, wine, 0.18, 3.53, 1.4, 0.4, 0.06, 0.04);
  return hall;
}

type Point = [number, number, number];
const skin = 0xf1bd95,
  hair = 0x412933,
  suit = 0x34465b;

function limb(
  parent: T.Group,
  color: number,
  a: Point,
  b: Point,
  width: number,
) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b);
  const direction = end.clone().sub(start);
  const center = start.lerp(end, 0.5);
  const mesh = block(
    parent,
    color,
    center.x,
    center.y,
    center.z,
    width,
    direction.length() + 0.035,
    width,
  );
  mesh.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    direction.normalize(),
  );
}

function profile(parent: T.Group, x: number, y: number, facing: number) {
  const head = new T.Group();
  parent.add(head);
  head.position.set(x, y, 0);
  head.rotation.z = facing > 0 ? 0.27 : 0.42;
  block(head, skin, 0, 0, 0, 0.59, 0.64, 0.57, ball);
  block(head, hair, -facing * 0.08, 0.17, 0, 0.61, 0.4, 0.59, ball);
  block(head, skin, facing * 0.29, -0.03, 0, 0.1, 0.09, 0.1, ball);
  block(head, hair, facing * 0.22, 0.02, 0.19, 0.045, 0.06, 0.045, ball);
  if (facing < 0) block(head, hair, 0.23, -0.13, -0.08, 0.38, 0.85, 0.52, ball);
}

function kneel(g: T.Group) {
  const trousers = 0x333041;
  limb(g, trousers, [-0.75, 0.54, 0.14], [-0.79, 0.11, 0.14], 0.22);
  limb(g, trousers, [-0.79, 0.11, 0.14], [-1.27, 0.11, 0.14], 0.18);
  block(g, hair, -1.3, 0.14, 0.14, 0.17, 0.28, 0.23);
  limb(g, trousers, [-0.75, 0.54, -0.14], [-0.25, 0.57, -0.14], 0.22);
  limb(g, trousers, [-0.25, 0.57, -0.14], [-0.31, 0.1, -0.14], 0.19);
  block(g, hair, -0.22, 0.075, -0.14, 0.38, 0.15, 0.23);
  limb(g, suit, [-0.76, 0.48, 0], [-0.68, 1.04, 0], 0.46);
  profile(g, -0.7, 1.36, 1);
  for (const side of [-1, 1]) {
    const elbow: Point = [-0.5, 0.82, side * 0.28];
    limb(g, suit, [-0.66, 1.06, side * 0.24], elbow, 0.16);
    limb(g, suit, elbow, [-0.19, 0.99, side * 0.1], 0.145);
    block(g, skin, -0.13, 1.02, side * 0.08, 0.22, 0.14, 0.15, ball);
  }
  block(g, wine, -0.1, 1.13, 0, 0.32, 0.12, 0.27);
  block(g, wine, -0.27, 1.27, 0, 0.06, 0.27, 0.27).rotation.z = 0.22;
  block(g, brass, -0.1, 1.26, 0, 0.075, 0.075, 0.2, ring);
  block(g, ivory, -0.1, 1.34, 0, 0.07, 0.06, 0.07, ball);
}

function receive(g: T.Group) {
  for (const side of [-1, 1]) {
    limb(g, skin, [0.62, 0.62, side * 0.12], [0.62, 0.1, side * 0.12], 0.14);
    block(g, ivory, 0.57, 0.06, side * 0.12, 0.29, 0.12, 0.16);
    const elbow: Point = [0.37, 1.1, side * 0.24];
    limb(g, ivory, [0.57, 1.36, side * 0.2], elbow, 0.16);
    limb(g, skin, elbow, [0.27, 1.39, side * 0.06], 0.12);
    block(g, skin, 0.27, 1.41, side * 0.06, 0.13, 0.17, 0.13, ball);
  }
  block(g, ivory, 0.59, 1.24, 0, 0.4, 0.48, 0.45).rotation.z = 0.1;
  const skirt = new T.Mesh(
    new T.CylinderGeometry(0.22, 0.5, 0.79, 16),
    materials.get(ivory),
  );
  skirt.position.set(0.62, 0.65, 0);
  g.add(skirt);
  profile(g, 0.52, 1.77, -1);
}

function person(
  parent: T.Group,
  color: number,
  pose: (group: T.Group) => void,
) {
  const actor = new T.Group(),
    posed = new T.Group();
  parent.add(actor);
  pose(posed);
  const figure = new T.Group();
  actor.add(figure, posed);
  block(figure, color, 0, 0.92, 0, 0.61, 1.05, 0.45);
  block(figure, 0xf1bd95, 0, 1.73, 0, 0.59, 0.64, 0.57, ball);
  block(figure, 0x412933, 0, 1.93, -0.03, 0.63, 0.37, 0.59, ball);
  for (const side of [-1, 1]) {
    block(figure, 0x352f3f, side * 0.15, 0.24, 0, 0.2, 0.48, 0.28);
    block(figure, color, side * 0.37, 1, 0, 0.15, 0.73, 0.25).rotation.z =
      side * 0.15;
  }
  return (x: number, proposing: boolean) => {
    figure.position.x = x;
    figure.visible = !proposing;
    posed.visible = proposing;
  };
}

function scenery() {
  const summer = new T.Group(),
    rain = new T.Group(),
    proposal = new T.Group(),
    wedding = new T.Group();
  block(summer, 0x98af71, 0, -0.15, 0, 16, 0.3, 10);
  block(summer, 0xe9aa92, 0, 0.01, 0, 4, 0.02, 2.6);
  for (const x of [-3, 3]) {
    block(summer, 0x654033, x, 1, -2, 0.4, 2, 0.4);
    block(summer, 0x667f42, x, 2.7, -2, 3, 3, 3, ball);
  }
  block(rain, 0x927764, 0, -0.1, 0, 14, 0.2, 2);
  block(rain, 0x443440, 0, 1.8, 0, 0.05, 1.7, 0.05);
  block(rain, wine, 0, 2.55, 0, 3, 0.84, 2.5, ball);
  block(proposal, 0x384958, 0, -0.1, 0, 10, 0.2, 6);
  block(proposal, 0xffeba3, 2, 3, -4, 1, 1, 1, ball);
  for (const side of [-1, 1]) {
    block(rain, 0xd2b588, 0, 0.71, side * 0.94, 14, 0.11, 0.11);
    block(wedding, ivory, side * 2, 1, 0, 0.2, 2, 0.2);
    block(wedding, brass, side * 0.22, 0.58, 1.1, 0.36, 0.36, 0.36, ring);
  }
  block(wedding, ivory, 0, 2, 0, 2, 2, 2, ring);
  return { summer, rain, proposal, wedding };
}

export function createStage() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.1, 70);
  const sun = new T.DirectionalLight(0xffecd2, 2.5);
  sun.position.set(3, 7, 4);
  scene.add(sun, new T.HemisphereLight(0xfffdee, 0xb19f90, 1.85));
  const hall = stationFacade(scene);
  hall.position.z = -3;
  const ground = block(scene, 0xe7d5ba, 0, -0.21, 0, 18, 0.4, 10);
  const props = scenery();
  scene.add(...Object.values(props));
  const pair = new T.Group();
  scene.add(pair);
  const left = person(pair, suit, kneel),
    right = person(pair, ivory, receive);
  return (renderer: T.WebGLRenderer, state: State, aspect: number) => {
    const { chapter, local } = state;
    hall.visible = ground.visible =
      chapter === "meeting" || chapter === "ceremony" || chapter === "ending";
    props.wedding.visible = chapter === "ceremony" || chapter === "ending";
    props.summer.visible = chapter === "summer";
    props.rain.visible = chapter === "rain";
    props.proposal.visible = chapter === "proposal";
    scene.background = new T.Color(
      props.proposal.visible
        ? 0x182039
        : props.rain.visible
          ? 0x809bab
          : 0xf8e8cd,
    );
    const gap = chapter === "meeting" ? 0.5 + 1.25 * (1 - local) ** 2 : 0.5;
    left(-gap, props.proposal.visible);
    right(gap, props.proposal.visible);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const distance = state.camera.radius * Math.max(0.65, 0.55 / aspect);
    const pan = 0.35 * Math.sin(2 * Math.PI * local);
    camera.position.set(pan, 1.55 + distance * 0.16, distance);
    camera.lookAt(0, 1.55, 0);
    renderer.render(scene, camera);
    return pair.children.length;
  };
}
