import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mountDrive } from "./drive";
import "./review.css";

document.title = "Wedding Express · Đầu tàu V3";
document.body.innerHTML = `
<header><div>ĐẦU TÀU &nbsp; / &nbsp; V.03</div><h1>Wedding Express</h1></header>
<canvas></canvas><div id="status" role="status">Đang tải đầu tàu…</div>
<nav hidden>
<div id="views" aria-label="Góc máy"></div>
<div id="motion" aria-label="Chuyển động"></div>
<p>Kéo để xoay · Cuộn hoặc chụm hai ngón để thu phóng</p></nav>`;
const status = document.querySelector<HTMLElement>("#status")!;
const canvas = document.querySelector("canvas")!;
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene();
const center = new T.Vector3(3.7, 1.37, 0);
const perspective = new T.PerspectiveCamera(22, 1, 0.05, 120);
const parallel = new T.OrthographicCamera(-5, 5, 3, -3, 0.01, 120);
let camera: T.Camera = perspective;
let orbit: OrbitControls;
const angles = {
  hero: ["Ba phần tư", 0.49, 0.14, 9.6],
  side: ["Bên", 0, 0, 9.3],
  front: ["Trước", Math.PI / 2, 0, 4.8],
  rear: ["Sau", -Math.PI / 2, 0, 4.8],
  drive: ["Bộ truyền", 0.07, 0.05, 5.75],
  ticket: ["Góc vé", 0.41, -0.042, 9.1],
} as const;
type View = keyof typeof angles;
let view: View = "hero";
let distance = 0,
  direction = 0,
  previous = 0;
let drive: (d: number) => void;
const metrics = { calls: 0, triangles: 0, geometry: 0, frames: 0 };

function lighting() {
  const env = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.025).texture;
  scene.environmentIntensity = 0.49;
  pmrem.dispose();
  env.dispose();
  const key = new T.DirectionalLight(0xffe2ba, 2.8);
  key.position.set(8, 7, 4);
  key.target.position.copy(center);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -5,
    right: 5,
    top: 4,
    bottom: -4,
    near: 0.1,
    far: 20,
  });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.004;
  key.shadow.bias = -0.00007;
  key.shadow.radius = 3;
  const back = new T.DirectionalLight(0xffbc65, 4.4);
  back.position.set(-1, 3, -4);
  scene.add(
    key,
    key.target,
    back,
    new T.HemisphereLight(0xffeedb, 0xefad72, 0.45),
  );
  const floor = new T.Mesh(
    new T.PlaneGeometry(80, 80),
    new T.ShadowMaterial({ opacity: 0.19, color: 0x4b1911 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.003;
  floor.receiveShadow = true;
  scene.add(floor);
}

function softTexture() {
  const surface = document.createElement("canvas");
  surface.width = surface.height = 128;
  const ctx = surface.getContext("2d")!;
  const fill = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, alpha] of [
    [0, 1],
    [0.25, 0.6],
    [0.55, 0.2],
    [1, 0],
  ])
    fill.addColorStop(at, "rgba(255,255,255," + alpha + ")");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(surface);
}

function accents() {
  const map = softTexture();
  function contact(
    x: number,
    z: number,
    w: number,
    d: number,
    opacity: number,
  ) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map,
        color: 0x36160b,
        transparent: true,
        opacity,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0, z);
    scene.add(mesh);
  }
  contact(3.6, 0, 9.3, 3, 0.6);
  for (const x of [1.55, 2.61, 3.67, 5, 6.12])
    for (const z of [-0.64, 0.64]) contact(x, z, 1, 0.56, 0.88);
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: 0xffad35,
      blending: T.AdditiveBlending,
      opacity: 0.74,
      depthWrite: false,
    }),
  );
  halo.position.set(6.79, 1.59, 0);
  halo.scale.setScalar(1.22);
  scene.add(halo);
}

function finishSurface(obj: T.Mesh) {
  const mat = obj.material;
  if (!(mat instanceof T.MeshStandardMaterial)) return;
  if (mat.name === "Amber") {
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec3 pane;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\npane=position;",
        );
      shader.fragmentShader =
        "varying vec3 pane;\n" +
        shader.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `
        float u = pane.x < 0.46 ? abs(pane.z)-0.343 : pane.x-(pane.x<1.28 ? 0.947 : 1.61);
        vec2 d=vec2(u*4.8,(pane.y-1.85)*3.5);
        float warmth=exp(-2.25*dot(d,d));
        totalEmissiveRadiance *= 0.22+warmth*vec3(4.,5.,8.);
        diffuseColor.rgb *= 0.35;
      `,
        );
    };
  }
}

function draw() {
  renderer.render(scene, camera);
  metrics.calls = renderer.info.render.calls;
  metrics.triangles = renderer.info.render.triangles;
  metrics.frames++;
  const phase = document.querySelector<HTMLInputElement>("#phase");
  if (phase && document.activeElement !== phase)
    phase.value = String(((((distance * 360) / Math.PI) % 360) + 360) % 360);
  canvas.dataset.stats = JSON.stringify({
    ...metrics,
    distance,
    view,
    at: performance.now(),
  });
}

function select(next: View) {
  view = next;
  const [, yaw, pitch, width] = angles[next];
  const aspect = innerWidth / innerHeight;
  const orthographic = ["front", "side", "rear"].includes(next);
  const height = Math.max(
    width / aspect,
    view === "drive" ? 3.15 : innerHeight < 540 ? 5.1 : 6.6,
  );
  document.body.dataset.view = view;
  Object.assign(parallel, {
    left: (-height * aspect) / 2,
    right: (height * aspect) / 2,
    top: height / 2,
    bottom: -height / 2,
  });
  perspective.aspect = aspect;
  camera = orthographic ? parallel : perspective;
  orbit?.dispose();
  orbit = new OrbitControls(camera, canvas);
  orbit.target.copy(center);
  if (view === "drive") orbit.target.set(3.41, 0.795, 0);
  const radius = orthographic
    ? 16
    : height / (2 * Math.tan(T.MathUtils.degToRad(perspective.fov / 2)));
  camera.position
    .setFromSphericalCoords(radius, Math.PI / 2 - pitch, yaw)
    .add(orbit.target);
  orbit.minDistance = 3;
  orbit.maxDistance = 110;
  orbit.maxPolarAngle = Math.PI / 2 + 0.07;
  orbit.enablePan = false;
  const current = orthographic ? parallel : perspective;
  current.zoom = 1;
  current.updateProjectionMatrix();
  orbit.update();
  orbit.addEventListener("change", draw);
  mark("views", next);
  draw();
}

function mark(group: string, active: string) {
  document
    .querySelectorAll("#" + group + " button")
    .forEach((btn) =>
      btn.setAttribute("aria-pressed", String(btn.id === active)),
    );
}
function button(group: string, id: string, label: string, action: () => void) {
  const btn = document.createElement("button");
  btn.id = id;
  btn.textContent = label;
  btn.onclick = action;
  document.getElementById(group)!.append(btn);
}
function frame(now: number) {
  if (!direction) return;
  distance +=
    (direction * Math.min((now - previous) / 1000, 0.12) * Math.PI) / 4;
  previous = now;
  drive(distance);
  draw();
  animation = requestAnimationFrame(frame);
}
let animation = 0;
function play(speed: number) {
  cancelAnimationFrame(animation);
  direction = speed;
  mark("motion", speed === 0 ? "stop" : speed > 0 ? "forward" : "reverse");
  previous = performance.now();
  if (speed) animation = requestAnimationFrame(frame);
}
function setup() {
  for (const key of Object.keys(angles) as View[])
    button("views", key, angles[key][0], () => select(key));
  button("motion", "reverse", "Chạy lùi", () => play(-1));
  button("motion", "stop", "Dừng", () => play(0));
  button("motion", "forward", "Chạy tiến", () => play(1));
  button("motion", "step", "Thêm 90°", () => {
    play(0);
    distance += Math.PI / 4;
    drive(distance);
    draw();
  });
  const scrub = document.createElement("input");
  scrub.type = "range";
  scrub.id = "phase";
  scrub.min = "0";
  scrub.max = "360";
  scrub.setAttribute("aria-label", "Góc quay bánh chủ động");
  scrub.oninput = () => {
    play(0);
    distance = (Number(scrub.value) * Math.PI) / 360;
    drive(distance);
    draw();
  };
  document.querySelector("#motion")!.after(scrub);
  play(0);
  onresize = () => {
    renderer.setSize(innerWidth, innerHeight);
    select(view);
  };
  window.dispatchEvent(new Event("resize"));
  document.querySelector("nav")!.hidden = false;
  status.hidden = true;
}
async function start() {
  lighting();
  accents();
  const { scene: model } = await new GLTFLoader().loadAsync("./engine-v3.glb");
  model.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return;
    finishSurface(obj);
    obj.castShadow = obj.receiveShadow = true;
    metrics.geometry +=
      (obj.geometry.index?.count ?? obj.geometry.attributes.position.count) / 3;
  });
  drive = mountDrive(model);
  drive(distance);
  scene.add(model);
  setup();
}
start().catch((error) => {
  status.textContent = "Không tải được đầu tàu. Hãy thử tải lại trang.";
  console.error(error);
});
