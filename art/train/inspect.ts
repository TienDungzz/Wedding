import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { loadFleet } from "../../src/fleet";
import { route } from "../../src/path";
const scene = new T.Scene();
const canvas = document.querySelector("canvas")!;
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.toneMapping = T.ACESFilmicToneMapping;
const studio = new RoomEnvironment();
const pmrem = new T.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(studio, 0.025).texture;
scene.environmentIntensity = 0.49;
studio.dispose();
pmrem.dispose();
const sun = new T.DirectionalLight(0xffe2ba, 2.8);
sun.position.set(8, 7, 4);
const back = new T.DirectionalLight(0xffbc65, 3.4);
back.position.set(-1, 3, -4);
scene.add(sun, back, new T.HemisphereLight(0xffeedb, 0xefad72, 0.8));
const paths = [route(-1), route(1)];
const trains = await loadFleet(scene, paths);
const camera = new T.OrthographicCamera(-10, 10, 5, -5, 0.1, 80);
const output = document.querySelector("output")!;
let view = "coach";
function draw() {
  const coach = view === "coach",
    top = view === "top";
  const selected = view === "ivory" ? 1 : 0;
  const train = trains[selected];
  const d = top ? 26 : 12;
  trains.forEach((t, i) => (t.group.visible = i === selected));
  train.place(d);
  train.group.children.forEach(
    (child) => (child.visible = !coach || child === train.cars[1].pivot),
  );
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const size = Math.max(coach ? 3.81 : 9.39, aspect * (top ? 1.88 : 1.29));
  camera.left = -size;
  camera.right = size;
  camera.top = size / aspect;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  const center = paths[selected](d - 7.05).position;
  center.y = 1.01;
  camera.position
    .copy(center)
    .add(new T.Vector3(0, top ? 24 : 0, top ? 0.001 : 24));
  camera.lookAt(center);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.render(scene, camera);
  for (const b of document.querySelectorAll("button"))
    b.setAttribute("aria-pressed", String(b.id === view));
  const { calls, triangles } = renderer.info.render;
  output.value = calls + " lệnh vẽ · " + triangles + " tam giác";
  output.dataset.view = view;
}
for (const b of document.querySelectorAll("button"))
  b.onclick = () => {
    view = b.id;
    draw();
  };
window.onresize = draw;
draw();
