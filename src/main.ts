import { valley } from "./valley";
import { steam, contact } from "./light";
import { arrivalStop, journeyAt, starts } from "./journey";
import { invitation } from "./invitation";
import * as T from "three";
import { createStage } from "./stage";
import { arrivalHall } from "./hall";
import { enterHall } from "./arrival";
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
scene.fog = new T.Fog(0xffe0b9, 17, 86);
scene.add(new T.HemisphereLight(0xffeedb, 0xefad72, 0.8));
const sun = new T.DirectionalLight(0xffe2ba, 2.8);
sun.position.set(8, 7, 4);
const back = new T.DirectionalLight(0xffbc65, 3.4);
back.position.set(-1, 3, -4);
scene.add(sun, back);
const pi = Math.PI;
const outside = valley(scene, paths);
const origin = paths[0](station).position.x;
const hall = await arrivalHall(scene, origin);
const stage = createStage(scene.environment);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let lastPose = 0;
let pending: WebGLSync | null = null;
const gl = canvas.getContext("webgl2")!;

// Leave the GPU queue free for input, especially when using a software renderer.
function animatePeople(progress: number, ms: number) {
  if (progress < starts.meeting || document.hidden || reduceMotion.matches)
    return false;
  // Skip idle frames if the previous pose took over a quarter second.
  // Scrolling and resizing always render and start a fresh interval.
  if (ms - lastPose < 50 || ms - lastPose > 250) return false;
  return (
    !pending || gl.getSyncParameter(pending, gl.SYNC_STATUS) === gl.SIGNALED
  );
}
let autoY = 0;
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
  autoY = scrollY;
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
    autoY = scrollY;
  }
  resized = true;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
onresize = resize;
function refreshPose() {
  resized = true;
}
reduceMotion.addEventListener("change", refreshPose);
document.addEventListener("visibilitychange", refreshPose);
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
      : invitation.story[chapter];
  for (const id of ["view", "orbit"])
    document.getElementById(id)!.hidden = !demo;
  document.getElementById("skip")!.hidden = demo || chapter === "ceremony";
  document.getElementById("replay")!.hidden = demo || !paper;
  panel.querySelector("footer p")!.textContent = paper
    ? "Cuộn để tiếp tục hành trình"
    : "Cuộn hoặc vuốt để theo tàu";
  if (chapter === "arrival")
    panel.querySelector("footer p")!.textContent = matchMedia(
      "(pointer:coarse)",
    ).matches
      ? "Vuốt lên để tiếp tục"
      : "Cuộn để tiếp tục";
  if (chapter === "ending") panel.querySelector("footer p")!.textContent = "";
}

function stopAuto() {
  auto = false;
  document.querySelector("#auto")!.textContent = "Chạy thử";
}
const dialog = controls(jump, stopAuto);
dialog.addEventListener("close", refreshPose);
function render(ms: number) {
  const dt = Math.min(0.2, (ms - last) / 1000);
  last = ms;
  requestAnimationFrame(render);
  if (dialog.open && !resized) return;
  const max = scrollRange();
  if (auto) {
    const inHall =
      !demo && scrollY / max >= arrivalStop && scrollY / max < starts.meeting;
    // Allow time to read the station sign and pass underneath it.
    autoY = Math.min(
      max,
      Math.max(autoY, scrollY - 0.5) + (dt * max) / (inHall ? 85 : 19),
    );
    scrollTo(0, autoY);
  }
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
    !animatePeople(progress, ms)
  )
    return;
  if (pending) {
    gl.deleteSync(pending);
    pending = null;
  }
  resized = false;
  renderedProgress = progress;
  const state = journeyAt(demo ? starts.arrival : progress);
  showChapter(state);
  transition(state);
  if (!state.trains.length) {
    renderPeople(state, progress, ms);
    return;
  }
  renderRailway(state, progress, ms, dt);
}

function transition(state: State) {
  // Both sides of the cut share the same pool of light.
  const crossing = Math.abs(state.progress - starts.meeting);
  panel.style.setProperty(
    "--heading",
    String(
      state.chapter === "arrival" && !reduceMotion.matches
        ? T.MathUtils.smoothstep(crossing, 0.019, 0.025)
        : 1,
    ),
  );
  const fade = state.chapter === "arrival" && !reduceMotion.matches;
  canvas.style.transition =
    !reduceMotion.matches && state.chapter === "meeting" ? "opacity .3s" : "";
  canvas.style.opacity = String(
    fade ? T.MathUtils.smoothstep(crossing, 0, 0.009) : 1,
  );
}

function renderRailway(state: State, progress: number, ms: number, dt: number) {
  const d = demo ? 12 + progress * 36 : state.trains[0];
  const shelter = demo
    ? 0
    : T.MathUtils.smoothstep(state.progress, 0.198, 0.28);
  back.intensity = 3.4 - shelter * 1.38;
  sun.intensity = 2.8 - shelter * 0.49;
  trains.forEach((train, i) =>
    train.place(demo ? d - i * 0.6 : state.trains[i]),
  );
  for (const update of clouds) update(demo ? ms / 1000 : d / 5);
  positionCamera(d, state, dt);
  renderer.render(scene, camera);
  recordStats(progress, ms);
}

function renderPeople(state: State, progress: number, ms: number) {
  const time = ms / 1000;
  const people = stage.show(
    renderer,
    state,
    camera.aspect,
    reduceMotion.matches ? 0 : time,
  );
  if (!reduceMotion.matches) {
    pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    lastPose = performance.now();
  }
  recordStats(progress, ms, people);
}

function positionCamera(d: number, state: State, dt: number) {
  const target = paths[0](d - 1.1).position;
  const reveal = demo
    ? Number(dual)
    : T.MathUtils.smoothstep(state.progress, 0, 0.13);
  target.y = 1.23 + reveal * (camera.aspect > 1 ? 1.55 : 0.23);
  target.z += 3.3 * reveal;
  target.x -= reveal * 2.3;
  trains[1].group.visible = !demo || dual;
  if (orbit) angle += dt * 0.55;
  const a = demo ? (orbit ? angle : dual ? -pi / 2 : 0.52) : state.camera.angle;
  camera.fov = camera.aspect < 1 ? 65 : 39;
  const halfWidth =
    Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
  const r = T.MathUtils.lerp(
    Math.min(6.35, 4.45 / halfWidth),
    Math.max(16, 6.65 / halfWidth),
    reveal,
  );
  camera.fov = T.MathUtils.lerp(
    T.MathUtils.radToDeg(2 * Math.atan(4.45 / r / camera.aspect)),
    camera.fov,
    reveal,
  );
  const elevation = demo
    ? dual
      ? 0.64
      : 0.23
    : state.camera.elevation * (camera.aspect > 1 ? 0.67 : 0.86);
  // Lift clear of the near chimney before pulling back across the second track.
  const lift =
    3.2 *
    T.MathUtils.smoothstep(reveal, 0, 0.17) *
    (1 - T.MathUtils.smoothstep(reveal, 0.2, 0.82));
  camera.position
    .copy(target)
    .add(new T.Vector3(Math.sin(a) * r, r * elevation + lift, Math.cos(a) * r));
  outside.visible = demo || state.progress < 0.29;
  hall.visible = !demo || dual;
  if (demo) {
    camera.updateProjectionMatrix();
    camera.lookAt(target);
  } else
    enterHall(camera, target, origin, state.progress, reduceMotion.matches);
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
if (!demo && new URLSearchParams(location.search).get("scene") === "rain")
  jump(0.64);
requestAnimationFrame(render);
