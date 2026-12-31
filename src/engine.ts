import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
document.body.innerHTML =
  '<button style="position:fixed;bottom:3%;left:50%;transform:translateX(-50%);z-index:2">Thử bánh xe</button>';
const renderer = new T.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(26, 1, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.85, 0);
controls.maxDistance = 48;
controls.minDistance = 5;
controls.maxPolarAngle = Math.PI / 2;
scene.background = new T.Color(0xf5ebd6);
scene.fog = new T.FogExp2(0xfff3dc, 0.018);
const env = new RoomEnvironment();
scene.environment = new T.PMREMGenerator(renderer).fromScene(env, 0.04).texture;
env.dispose();
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
const sun = new T.DirectionalLight(0xffdfab, 3.5);
sun.position.set(4, 7, -3);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun, new T.HemisphereLight(0xfff4de, 0xe0b697, 0.9));
function block(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  const obj = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshStandardMaterial({ color }),
  );
  obj.position.set(x, y, z);
  obj.receiveShadow = true;
  scene.add(obj);
}
block(0, -0.32, 0, 200, 0.1, 200, 0x889478);
for (let i = -15; i <= 15; i++)
  block(i * 0.54, -0.216, 0, 0.32, 0.1, 2.58, 0x543429);
for (const z of [-0.82, 0.82]) block(0, -0.08, z, 18, 0.16, 0.145, 0x655952);
let running = false,
  time = 0;
function draw() {
  renderer.render(scene, camera);
}
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.position
    .set(8, 4.8, 17)
    .multiplyScalar(Math.max(0.74, 0.93 / camera.aspect));
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  controls.update();
  draw();
}
new GLTFLoader().load("./engine.glb", ({ scene: model }) => {
  model.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  scene.add(model);
  const nodes = model.children.map((o) => ({
    o,
    start: o.position.clone(),
    q: o.quaternion.clone(),
  }));
  function tick() {
    if (!running) return;
    time += 0.04;
    for (const { o, start, q } of nodes) {
      if (o.name.startsWith("Wheel")) {
        o.quaternion.copy(q);
        o.rotateOnWorldAxis(new T.Vector3(0, 0, 1), (-time * 0.67) / start.y);
      }
      if (o.name.startsWith("Link")) {
        o.position.x = start.x - 0.29 * Math.sin(time);
        o.position.y = start.y + 0.29 * (1 - Math.cos(time));
      }
    }
    draw();
    requestAnimationFrame(tick);
  }
  const btn = document.querySelector("button")!;
  btn.onclick = () => {
    running = !running;
    btn.textContent = running ? "Dừng" : "Thử bánh xe";
    if (running) tick();
  };
  controls.addEventListener("change", draw);
  onresize = resize;
  resize();
  document.body.dataset.ready = JSON.stringify({
    parts: nodes.length,
    triangles: renderer.info.render.triangles,
  });
});
