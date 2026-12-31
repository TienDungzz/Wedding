import { journeyAt, starts } from "./journey";
import { invitation } from "./invitation";
import * as T from "three";
import { createStage, stationFacade } from "./stage";
import { controls } from "./controls";
import { route, station, spacing } from "./path";
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(40, 1, 0.1, 110);
const output = document.querySelector("output")!;
const canvas = document.querySelector("canvas")!;
const renderer = new T.WebGLRenderer({ canvas, alpha: true });
scene.fog = new T.FogExp2(0xffefd2, 0.032);
scene.add(new T.HemisphereLight(0xfff5ec, 0xad9285, 1.65));
const sun = new T.DirectionalLight(0xffedc2, 2.45);
sun.position.set(5, 9, 4);
scene.add(sun);
const pi = Math.PI,
  gold = 0xe6ad50,
  dark = 0x251f27,
  light = 0xffefa9;
const shapes = {
  box: new T.BoxGeometry(),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 20),
  ball: new T.IcosahedronGeometry(0.5, 1),
  leaf: new T.IcosahedronGeometry(0.5, 0),
};
const batches = new Map<
  keyof typeof shapes,
  { node: T.Object3D; color: number }[]
>();
function part(
  parent: T.Object3D,
  key: keyof typeof shapes,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rx = 0,
  rz = 0,
) {
  const node = new T.Object3D();
  node.position.set(x, y, z);
  node.scale.set(w, h, d);
  node.rotation.set(rx, 0, rz);
  parent.add(node);
  if (!batches.has(key)) batches.set(key, []);
  batches.get(key)!.push({ node, color });
  return node;
}
function compile(root: T.Group, dynamic = false) {
  root.updateMatrixWorld();
  const updates: Array<() => void> = [];
  for (const [key, list] of batches) {
    const mesh = new T.InstancedMesh(
      shapes[key],
      new T.MeshLambertMaterial(),
      list.length,
    );
    mesh.frustumCulled = false;
    list.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)));
    scene.add(mesh);
    updates.push(() => {
      list.forEach(({ node }, i) => mesh.setMatrixAt(i, node.matrixWorld));
      mesh.instanceMatrix.needsUpdate = true;
    });
  }
  batches.clear();
  function update() {
    root.updateMatrixWorld();
    updates.forEach((f) => f());
  }
  update();
  return dynamic ? update : () => {};
}
let seed = 77;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const land = new T.Group();
function bridge(path: ReturnType<typeof route>) {
  for (let i = -80; i < station * 4 + 8; i++) {
    const d = i * 0.25 + 0.125,
      p = path(d),
      g = new T.Group();
    g.position.copy(p.position);
    g.rotation.y = p.yaw;
    land.add(g);
    part(g, "box", 0x634838, 0, -0.09, 0, 0.16, 0.1, 1.42);
    for (const s of [-1, 1])
      part(g, "box", 0x52484a, 0, -0.02, s * 0.47, 0.27, 0.07, 0.08);
    const u = ((d + 20) % 5) - 2.5,
      h = 3.15 - Math.sqrt(Math.max(0, 4.84 - u * u));
    part(
      g,
      "box",
      i % 3 ? 0xc6ad8a : 0xbda583,
      0,
      -0.22 - h / 2,
      0,
      0.29,
      h,
      1.9,
    );
    part(g, "box", 0xe0c7a3, 0, -0.21, 0, 0.27, 0.16, 2.04);
    if (Math.abs(u) > 2.15) part(g, "box", 0x99836d, 0, -4, 0, 0.28, 2, 1.86);
  }
}
function garden() {
  part(land, "box", 0x739e99, 0, -4.45, 0, 78, 0.3, 76);
  for (let i = 0; i < 105; i++) {
    const x = random() * 64 - 32,
      z = (random() > 0.5 ? 1 : -1) * (14 + random() * 16);
    part(
      land,
      "ball",
      i % 2 ? 0x849950 : 0x667e48,
      x,
      -5,
      z,
      11,
      6 + random() * 4,
      9,
    );
    const h = 2 + random() * 5;
    part(land, "tube", 0x644428, x, -1, z, 0.24, 4, 0.24);
    part(land, "ball", i % 2 ? 0x405f36 : 0x577436, x, 1, z, 1.7, h, 1.7);
    if (i % 3 === 0)
      for (let j = 0; j < 13; j++)
        part(
          land,
          "leaf",
          0xfffbea,
          x + random() * 2 - 1,
          2 + random(),
          z + random() * 2 - 1,
          0.9,
          0.7,
          0.9,
        );
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * pi) / 30;
    part(
      land,
      "ball",
      0x68825c,
      45 * Math.sin(a),
      -5,
      45 * Math.cos(a),
      23,
      15 + random() * 15,
      22,
    );
  }
  for (let i = 0; i < 220; i++)
    part(
      land,
      "leaf",
      0xd4e7cd,
      random() * 60 - 30,
      -4.29,
      random() * 14 - 7,
      random() * 2,
      0.04,
      0.09,
    );
}
const paths = [route(-1), route(1)];
paths.forEach(bridge);
garden();
compile(land);
const platform = new T.Mesh(
  new T.BoxGeometry(5, 0.42, 13),
  new T.MeshLambertMaterial({ color: 0xe5ccab }),
);
platform.position.set(paths[0](station).position.x + 4.5, -0.21, 0);
scene.add(platform);
const hall = stationFacade(scene);
hall.rotation.y = -pi / 2;
hall.position.set(paths[0](station).position.x + 4, 0, 0);
const renderStage = createStage();
const fleet = new T.Group();
function wheels(g: T.Group, engine: boolean) {
  const spin: T.Group[] = [],
    rods: T.Object3D[] = [];
  for (const s of [-1, 1]) {
    for (const x of [-1, 0, 1]) {
      const hub = new T.Group();
      hub.position.set(x, 0.425, s * 0.49);
      g.add(hub);
      spin.push(hub);
      part(hub, "tube", dark, 0, 0, 0, 0.82, 0.15, 0.82, pi / 2);
      part(hub, "tube", gold, 0, 0, s * 0.085, 0.72, 0.04, 0.72, pi / 2);
      part(hub, "tube", 0x53232c, 0, 0, s * 0.11, 0.62, 0.04, 0.62, pi / 2);
      for (let i = 0; i < 6; i++)
        part(
          hub,
          "box",
          gold,
          0,
          0,
          s * 0.14,
          0.62,
          0.035,
          0.03,
          0,
          (i * pi) / 6,
        );
      part(hub, "tube", gold, 0, 0, s * 0.16, 0.17, 0.09, 0.17, pi / 2);
    }
    if (engine)
      rods.push(part(g, "box", 0xecc589, 0, 0.42, s * 0.72, 2.14, 0.09, 0.08));
  }
  return (d: number) => {
    const a = -d / 0.41;
    spin.forEach((h) => (h.rotation.z = a));
    rods.forEach((r) => {
      r.position.x = 0.22 * Math.cos(a);
      r.position.y = 0.425 + 0.22 * Math.sin(a);
    });
  };
}
function engine(g: T.Group, c: number) {
  part(g, "tube", c, 0.47, 1.4, 0, 1.02, 2.08, 1.02, 0, pi / 2);
  for (const x of [-0.45, 0.1, 0.84, 1.5])
    part(g, "tube", gold, x, 1.4, 0, 1.07, 0.065, 1.07, 0, pi / 2);
  for (const [x, r, col] of [
    [1.56, 0.99, dark],
    [1.62, 0.56, gold],
    [1.69, 0.41, light],
  ])
    part(g, "tube", col, x, 1.4, 0, r, 0.12, r, 0, pi / 2);
  for (const [x, y, r, h, col] of [
    [1.12, 2.12, 0.31, 0.65, dark],
    [1.12, 2.46, 0.46, 0.12, gold],
    [1.12, 2.56, 0.47, 0.12, dark],
    [0.44, 1.97, 0.32, 0.29, gold],
    [-0.14, 2, 0.33, 0.36, gold],
  ])
    part(g, "tube", col, x, y, 0, r, h, r);
  part(g, "box", c, -1, 1.55, 0, 1.03, 1.32, 1.24);
  for (let i = -4; i <= 4; i++)
    part(g, "box", gold, 1.72, 0.55, i * 0.14, 0.054, 0.79, 0.05, 0, 0.57);
}
function vehicle(c: number, isEngine: boolean) {
  const g = new T.Group();
  fleet.add(g);
  const x = isEngine ? -1 : 0,
    w = isEngine ? 1.22 : 3.26;
  part(g, "box", dark, 0, 0.82, 0, 3.29, 0.21, 1.32);
  part(g, "box", gold, 0, 0.93, 0, 3.32, 0.055, 1.36);
  if (isEngine) engine(g, c);
  else part(g, "box", c, 0, 1.56, 0, 3.15, 1.28, 1.27);
  part(g, "box", gold, x, 2.2, 0, w, 0.09, 1.47);
  part(g, "box", dark, x, 2.32, 0, w + 0.06, 0.18, 1.51);
  part(g, "ball", dark, x, 2.39, 0, w, 0.21, 1.46);
  for (const s of [-1, 1]) {
    part(g, "box", gold, x, 1.18, s * 0.642, w - 0.15, 0.05, 0.04);
    for (let i = 0; i < (isEngine ? 2 : 6); i++) {
      const a = x + (i - (isEngine ? 0.5 : 2.5)) * 0.49;
      part(g, "box", gold, a, 1.75, s * 0.644, 0.43, 0.64, 0.055);
      part(g, "box", light, a, 1.75, s * 0.68, 0.34, 0.53, 0.05);
      part(g, "box", dark, a, 1.85, s * 0.71, 0.35, 0.04, 0.03);
    }
  }
  const rotate = wheels(g, isEngine);
  const smoke = isEngine
    ? Array.from({ length: 12 }, () =>
        part(g, "ball", 0xfff4dd, 0, 0, 0, 1, 1, 1),
      )
    : [];
  return (p: ReturnType<ReturnType<typeof route>>, d: number, t: number) => {
    g.position.copy(p.position);
    g.rotation.y = p.yaw;
    rotate(d);
    smoke.forEach((n, i) => {
      const u = (i / 12 + t * 0.42) % 1;
      n.position.set(1.12 - 3 * u * u, 2.62 + u * 1.94, 0.18 * Math.sin(9 * u));
      n.scale.setScalar((0.15 + u) * Math.min(1, 6 * (1 - u)));
    });
  };
}
const trains = [0x81192f, 0xffefd0].map((c) => [
  vehicle(c, true),
  vehicle(c, false),
  vehicle(c, false),
]);
const update = compile(fleet, true);
let auto = false,
  dual = false,
  orbit = false,
  angle = 0.55,
  last = 0;
function button(id: string, action: (b: HTMLButtonElement) => void) {
  const b = document.querySelector<HTMLButtonElement>("#" + id)!;
  b.onclick = () => action(b);
}
button("auto", (b) => {
  if (!auto && scrollY >= document.documentElement.scrollHeight - innerHeight)
    scrollTo(0, 0);
  auto = !auto;
  b.textContent = auto ? "Tạm dừng" : "Chạy thử";
});
button("view", (b) => {
  dual = !dual;
  orbit = false;
  document.querySelector("#orbit")!.textContent = "Xoay góc nhìn";
  b.textContent = dual ? "Cận cảnh" : "Hai đoàn tàu";
});
button("orbit", (b) => {
  orbit = !orbit;
  b.textContent = orbit ? "Dừng xoay" : "Xoay góc nhìn";
});
let renderedProgress = -1;
let resized = false;
let restoredY = -1;
function resize() {
  if (renderedProgress >= 0) {
    // Preserve the chapter even if rotation rounds to a pixel across a boundary.
    scrollTo(0, Math.round(renderedProgress * scrollRange()));
    restoredY = scrollY;
  }
  resized = true;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
onresize = resize;
resize();
const demo = new URLSearchParams(location.search).has("poc");
const panel = document.querySelector("section")!;
const info = document.querySelector<HTMLElement>("#details")!;
const scrollRange = () =>
  Math.max(1, document.documentElement.scrollHeight - innerHeight);

function jump(progress: number) {
  auto = false;
  orbit = false;
  dual = false;
  document.querySelector("#auto")!.textContent = "Chạy thử";
  scrollTo(0, Math.ceil(progress * scrollRange()));
}
button("skip", () => jump(starts.ceremony));
button("replay", () => jump(starts.ticket));

type State = ReturnType<typeof journeyAt>;
function showPhoto(chapter: State["chapter"]) {
  panel.querySelector("img")?.remove();
  const index = chapter === "summer" ? 0 : chapter === "rain" ? 1 : -1;
  const photo = invitation.photos?.[index];
  if (!photo?.src) return;
  const image = new Image();
  image.alt = photo.alt;
  image.onerror = () => {
    if (!image.isConnected) return;
    image.remove();
    document.getElementById("read")!.hidden = true;
  };
  image.src = photo.src;
  info.before(image);
}

function showChapter(state: State) {
  const { chapter } = state;
  if (panel.dataset.chapter === chapter) return;
  panel.dataset.chapter = chapter;
  panel.scrollTop = 0;
  showPhoto(chapter);
  const paper = !state.trains.length;
  panel.classList.toggle("paper", paper);
  const read = document.getElementById("read")!;
  read.hidden = chapter !== "ceremony" && !panel.querySelector("img");
  read.textContent = chapter === "ceremony" ? "Đọc thiệp" : "Xem ảnh";
  if (chapter === "ceremony") stopAuto();
  info.hidden = chapter !== "ceremony";
  panel.querySelector("h1")!.textContent =
    chapter === "ticket"
      ? invitation.couple.join(" & ")
      : chapter === "arrival"
        ? invitation.arrivalTitle
        : invitation.story[chapter];
  for (const id of ["view", "orbit"])
    document.getElementById(id)!.hidden = !demo;
  document.getElementById("skip")!.hidden = demo || chapter === "ceremony";
  document.getElementById("replay")!.hidden = demo || !paper;
  panel.querySelector("footer p")!.textContent = paper
    ? "Cuộn để tiếp tục hành trình"
    : "Cuộn hoặc vuốt để theo tàu";
}

function stopAuto() {
  auto = false;
  document.querySelector("#auto")!.textContent = "Chạy thử";
}
const dialog = controls(jump, stopAuto);
function render(ms: number) {
  const dt = Math.min(0.2, (ms - last) / 1000);
  last = ms;
  requestAnimationFrame(render);
  if (dialog.open && !resized) return;
  const max = scrollRange();
  if (auto) scrollTo(0, Math.min(max, scrollY + (dt * max) / 19));
  if (auto && scrollY >= max)
    document.querySelector<HTMLButtonElement>("#auto")!.click();
  const progress =
    restoredY >= 0 && scrollY === restoredY
      ? renderedProgress
      : Math.min(1, Math.max(0, scrollY / max));
  if (scrollY !== restoredY) restoredY = -1;
  if (!demo && !resized && progress === renderedProgress) return;
  resized = false;
  renderedProgress = progress;
  const state = journeyAt(demo ? starts.arrival : progress);
  showChapter(state);
  // Fade the railway out before switching to the courtyard.
  canvas.style.opacity = String(
    state.progress >= starts.meeting
      ? 1
      : Math.min(1, (starts.meeting - state.progress) / 0.012),
  );
  if (!state.trains.length) {
    const people = renderStage(renderer, state, camera.aspect);
    recordStats(progress, ms, people);
    return;
  }
  const d = demo ? 12 + progress * 36 : state.trains[0];
  trains.forEach((cars, i) =>
    cars.forEach((move, j) => {
      const offset = (demo ? d - i * 0.6 : state.trains[i]) - spacing * j;
      move(paths[i](offset), offset, demo ? ms / 1000 : d / 5);
    }),
  );
  update();
  positionCamera(d, state, dt);
  renderer.render(scene, camera);
  recordStats(progress, ms);
}

function positionCamera(d: number, state: State, dt: number) {
  const target = paths[0](d).position;
  target.y = 1.18;
  target.x -= 1;
  if (dual || !demo) {
    target.z = (paths[0](d).position.z + paths[1](d).position.z) / 2;
    target.y = 0.2;
  }
  if (orbit) angle += dt * 0.55;
  const a = !demo ? state.camera.angle : orbit ? angle : dual ? -pi / 2 : 0.55;
  camera.fov = camera.aspect < 1 ? 72 : 40;
  camera.updateProjectionMatrix();
  const r = !demo
    ? Math.max(state.camera.radius, 9.8 / camera.aspect)
    : dual
      ? Math.max(13, 9.8 / camera.aspect)
      : Math.max(10, 4.6 / camera.aspect);
  camera.position
    .copy(target)
    .add(
      new T.Vector3(
        Math.sin(a) * r,
        r * (!demo ? state.camera.elevation : dual ? 0.64 : 0.29),
        Math.cos(a) * r,
      ),
    );
  camera.lookAt(target);
}

function recordStats(progress: number, ms: number, people = 0) {
  const { calls, triangles } = renderer.info.render;
  output.dataset.stats = JSON.stringify({
    people,
    cars: people ? 0 : trains.flat().length,
    calls,
    triangles,
    progress,
    dual,
    orbit,
    angle,
    ms,
  });
  if (location.search.includes("qa"))
    output.textContent = calls + " calls · " + triangles + " triangles";
}
requestAnimationFrame(render);
