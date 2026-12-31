import { steam, contact } from "./light";
import { journeyAt, starts } from "./journey";
import { invitation } from "./invitation";
import * as T from "three";
import { createStage } from "./stage";
import { stationFacade } from "./station";
import { controls } from "./controls";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { loadFleet } from "./fleet";
import { route, station } from "./path";
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(40, 1, 0.1, 110);
const output = document.querySelector("output")!;
const canvas = document.querySelector("canvas")!;
const renderer = new T.WebGLRenderer({ canvas, alpha: true });
const paths = [route(-1), route(1)];
const trains = await loadFleet(scene, paths);
const clouds = trains.map((train) => {
  for (const { pivot } of train.cars) contact(pivot, 10, 1.94, -0.157);
  return steam(train.group);
});
const env = new RoomEnvironment();
const pmrem = new T.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(env, 0.025).texture;
scene.environmentIntensity = 0.49;
pmrem.dispose();
env.dispose();
renderer.toneMapping = T.ACESFilmicToneMapping;
scene.fog = new T.Fog(0xffeed2, 20, 65);
scene.add(new T.HemisphereLight(0xffeedb, 0xefad72, 0.8));
const sun = new T.DirectionalLight(0xffe2ba, 2.8);
sun.position.set(8, 7, 4);
const back = new T.DirectionalLight(0xffbc65, 3.4);
back.position.set(-1, 3, -4);
scene.add(sun, back);
const pi = Math.PI;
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
function compile(root: T.Group) {
  root.updateMatrixWorld();

  for (const [key, list] of batches) {
    const mesh = new T.InstancedMesh(
      shapes[key],
      new T.MeshLambertMaterial(),
      list.length,
    );
    mesh.frustumCulled = false;
    list.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)));
    scene.add(mesh);
    list.forEach(({ node }, i) => mesh.setMatrixAt(i, node.matrixWorld));
  }
  batches.clear();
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
function riverBanks() {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 114; i++) {
      const x = i * 0.56 - 35;
      const z = side * (8.44 + 2.45 * random());
      const height = 1.4 + random() * 4.25;
      part(
        land,
        "ball",
        i % 2 ? 0x4c693e : 0x809449,
        x,
        -3.82,
        z,
        4.1,
        height,
        3.1,
      );
      for (let j = 0; j < 7; j++) {
        const w = 0.178 + random() * 0.33;
        part(
          land,
          "leaf",
          j % 5 ? 0xfffae9 : 0xf7cf72,
          x + random() - 0.5,
          -3.82 + height * 0.45 + random() * 0.28,
          z - side * random() * 0.49,
          w,
          w,
          w,
        );
      }
    }
  }
}
function garden() {
  part(land, "box", 0x479b94, 0, -4.45, 0, 78, 0.3, 76);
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

paths.forEach(bridge);
riverBanks();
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
const stage = createStage(scene.environment);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let weatherFrame = 0;
let pending: WebGLSync | null = null;
const gl = canvas.getContext("webgl2")!;

// Leave the GPU queue free for input, especially when using a software renderer.
function animateWeather(progress: number, ms: number) {
  if (
    progress < starts.rain ||
    progress >= starts.ceremony ||
    reduceMotion.matches
  )
    return false;
  if (ms - weatherFrame < 50) return false;
  return (
    !pending || gl.getSyncParameter(pending, gl.SYNC_STATUS) === gl.SIGNALED
  );
}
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
  stage.preload(chapter);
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
  if (chapter === "ending") panel.querySelector("footer p")!.textContent = "";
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
  if (
    !demo &&
    !resized &&
    progress === renderedProgress &&
    !animateWeather(progress, ms)
  )
    return;
  if (pending) {
    gl.deleteSync(pending);
    pending = null;
  }
  weatherFrame = ms;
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
    renderPeople(state, progress, ms);
    return;
  }
  const d = demo ? 12 + progress * 36 : state.trains[0];
  trains.forEach((train, i) =>
    train.place(demo ? d - i * 0.6 : state.trains[i]),
  );
  for (const update of clouds) update(demo ? ms / 1000 : d / 5);
  positionCamera(d, state, dt);
  renderer.render(scene, camera);
  recordStats(progress, ms);
}

function renderPeople(state: State, progress: number, ms: number) {
  const animated = state.chapter === "rain" || state.chapter === "proposal";
  const time = animated ? ms / 1000 : state.local * 3;
  const people = stage.show(
    renderer,
    state,
    camera.aspect,
    reduceMotion.matches ? 0 : time,
  );
  if (animated && !reduceMotion.matches)
    pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  recordStats(progress, ms, people);
}

function positionCamera(d: number, state: State, dt: number) {
  const target = paths[0](d - 1.1).position;
  const reveal = demo
    ? Number(dual)
    : T.MathUtils.smoothstep(state.progress, 0, 0.13);
  target.y = 1.15 + reveal * 0.22;
  target.z += 3.3 * reveal;
  target.x -= reveal * 2.3;
  trains[1].group.visible = reveal > 0.45;
  if (orbit) angle += dt * 0.55;
  const a = demo ? (orbit ? angle : dual ? -pi / 2 : 0.52) : state.camera.angle;
  camera.fov = camera.aspect < 1 ? 65 : 39;
  const halfWidth =
    Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
  const r = T.MathUtils.lerp(
    Math.min(6.35, 4.45 / halfWidth),
    Math.max(16, 6.6 / halfWidth),
    reveal,
  );
  camera.fov = T.MathUtils.lerp(
    T.MathUtils.radToDeg(2 * Math.atan(4.45 / r / camera.aspect)),
    camera.fov,
    reveal,
  );
  camera.updateProjectionMatrix();
  const elevation = demo ? (dual ? 0.64 : 0.23) : state.camera.elevation;
  camera.position
    .copy(target)
    .add(new T.Vector3(Math.sin(a) * r, r * elevation, Math.cos(a) * r));
  camera.lookAt(target);
}

function recordStats(progress: number, ms: number, people = 0) {
  const { calls, triangles } = renderer.info.render;
  output.dataset.stats = JSON.stringify({
    people,
    cars: people ? 0 : trains.reduce((n, train) => n + train.cars.length, 0),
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
