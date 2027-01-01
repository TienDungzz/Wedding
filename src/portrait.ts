import * as T from "three";
import { sculpt } from "./faceShape";
import { ball, gold, ivory, part } from "./model";
import { painted, type Brush } from "./hallMaterials";

export const skin = 0xf1a072;

function oval(
  ctx: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | CanvasGradient,
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function tint(
  ctx: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color.slice(0, 7) + "00");
  oval(ctx, 0, 0, 1, 1, grad);
  ctx.restore();
}

// The eyelid clips a stationary iris. Both arcs converge on the same
// curve at full closure, including the outer corner of the eye.
function lashes(c: Brush, bride: boolean, side: number, blink: number) {
  const upper = -58 + 88 * blink;
  const lower = 56 - 26 * blink;
  const span = 40 - 19 * blink;
  c.save();
  c.beginPath();
  c.moveTo(-44, 4);
  c.bezierCurveTo(-span, upper, span - 4, upper, 44, -4);
  c.bezierCurveTo(span - 4, lower, -span, lower, -44, 4);
  c.closePath();
  c.clip();
  c.fillStyle = "#fff0d7";
  c.fillRect(-52, -55, 104, 110);
  c.translate((bride ? -1 : 1) * side * 5, bride ? -3 : 4);
  const amber = c.createLinearGradient(0, -42, 0, 48);
  amber.addColorStop(0, "#130d17");
  amber.addColorStop(0.55, "#41211c");
  amber.addColorStop(0.91, bride ? "#c6793a" : "#aa5f27");
  amber.addColorStop(1, "#49221c");
  oval(c, 0, 0, 37, 47, "#301815");
  oval(c, 0, 0, 34, 44, amber);
  oval(c, 0, -4, 25, 34, "#170e12");
  tint(c, -12 * side, -16, 21, 24, "#fff8ea70");
  oval(c, -11 * side, -16, 9, 11, "#fffdfa");
  oval(c, 15 * side, 14, 4, 5, "#ffefbb");
  c.restore();
  c.beginPath();
  c.moveTo(-45, 5);
  c.bezierCurveTo(-span, upper - 7, span - 3, upper - 7, 46, -6);
  if (bride) {
    c.quadraticCurveTo(55, -3, 63, -17);
    c.quadraticCurveTo(59, 1, 44, 0);
  }
  c.bezierCurveTo(span - 5, upper + 5, -span, upper + 5, -45, 5);
  c.fillStyle = "#27151a";
  c.fill();
}

function eyes(c: Brush, bride: boolean, blink: number, side: number) {
  c.save();
  c.scale(side, 1);
  c.translate(103, 13);
  c.scale(bride ? 1 : 0.93, bride ? 1 : 0.94);
  tint(c, 0, -19, 88, 75, "#903d2838");
  c.fillStyle = bride ? "#5a291d" : "#41231c";
  c.fill(
    new Path2D(
      bride
        ? "M-42 -64 Q-18 -101 49 -65 Q-4 -85 -35 -61 Q-43 -57 -42 -64"
        : "M-46 -66 Q-24 -102 51 -67 Q-3 -82 -35 -58 Q-46 -54 -46 -66",
    ),
  );
  lashes(c, bride, side, blink);
  c.restore();
}

function smile(c: Brush, bride: boolean) {
  c.save();
  c.translate(0, 105);
  tint(c, 0, 21, 59, 22, bride ? "#e646466f" : "#c4483d44");
  for (const side of [-1, 1]) tint(c, side * 51, 0, 15, 15, "#b2302d62");
  c.fillStyle = bride ? "#aa3640" : "#79272a";
  c.fill(new Path2D("M-55 -4 Q0 31 55 -4 C33 27 -31 30 -55 -4"));
  c.restore();
}

function paintFace(c: Brush, bride: boolean, blink: number) {
  c.fillStyle = bride ? "#ffb286" : "#f9a576";
  c.fillRect(0, 0, 1536, 576);
  c.translate(768, 288);
  tint(c, 0, 0, 225, 225, "#ffe3b377");
  tint(c, 0, -177, 384, 125, "#62211baf");
  tint(c, 0, 268, 411, 97, "#c1533c91");
  for (const s of [-1, 1]) {
    tint(c, s * 215, -79, 102, 134, "#7721179a");
    tint(c, s * 208, 146, 101, 129, "#b74c285c");
    tint(c, s * 152, 88, 108, 61, "#f669578c");
    tint(c, s * 169, 82, 64, 44, "#ff776d80");
    tint(c, s * 158, 68, 47, 15, "#ffd7b76c");
    tint(c, s * 19, 70, 12, 8, "#ad45255f");
    eyes(c, bride, blink, s);
  }
  tint(c, 0, 65, 35, 22, "#db523883");
  tint(c, 0, 47, 20, 16, "#fff6cd78");
  smile(c, bride);
}

const pearl = new T.LatheGeometry(
  [
    [0, -0.031],
    [0.014, -0.028],
    [0.019, -0.017],
    [0.018, -0.005],
    [0.009, 0.016],
    [0, 0.028],
  ].map(([r, h]) => new T.Vector2(r, h)),
  16,
);
// Only the 384 x 144 band around the eyes changes. Share one texture
// per character across all scenes, including intermediate blink poses.
function blinkStrip(bride: boolean) {
  return painted(4 * 384, 3 * 144, (c) => {
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate((i % 4) * 384, Math.floor(i / 4) * 144);
      c.beginPath();
      c.rect(0, 0, 384, 144);
      c.clip();
      c.translate(192 - 768, 65 - 288);
      paintFace(c, bride, i / 11);
      c.restore();
    }
  });
}

function complexion(bride: boolean) {
  const map = painted(1536, 576, (c) => paintFace(c, bride, 0));
  const shape = sculpt(bride, false);
  const shut = sculpt(bride, true);
  shape.morphAttributes.position = [shut.attributes.position];
  shape.morphAttributes.normal = [shut.attributes.normal];
  return { shape, map, strip: blinkStrip(bride) };
}

const complexions = new Map<boolean, ReturnType<typeof complexion>>();
function eyelids(head: T.Group, bride: boolean) {
  if (!complexions.has(bride)) complexions.set(bride, complexion(bride));
  const { shape, map, strip } = complexions.get(bride)!;
  const material = new T.MeshStandardMaterial({ map, roughness: 0.91 });
  const face = new T.Mesh(shape, material);
  head.add(face);
  const lids = { value: 0 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lids = lids;
    shader.uniforms.strip = { value: strip };
    shader.fragmentShader =
      `
      uniform float lids;
      uniform sampler2D strip;
      vec4 blinkFrame(float frame,vec2 uv){
        vec2 tile=vec2(mod(frame,4.),2.-floor(frame/4.));
        return texture2D(strip,(tile+uv)/vec2(4.,3.));
      }
    ` +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      #include <map_fragment>
      vec2 p=(vMapUv-.5)*vec2(1536.,-576.);
      vec2 uv=vec2(.5+p.x/384.,(79.-p.y)/144.);
      float border=max(abs(p.x)/192.,abs(p.y-7.)/72.);
      float index=11.*lids;
      vec4 eye=mix(blinkFrame(floor(index),uv),blinkFrame(ceil(index),uv),fract(index));
      diffuseColor=mix(diffuseColor,eye,1.-smoothstep(.83,.99,border));
    `,
      );
  };
  return (amount: number) => {
    lids.value = amount;
    face.morphTargetInfluences![0] = amount;
  };
}

export function portrait(head: T.Group, bride: boolean) {
  for (const s of [-1, 1]) {
    part(head, skin, s * 0.312, -0.044, 0.008, 0.112, 0.156, 0.115, ball);
    part(head, 0xd87552, s * 0.339, -0.04, 0.04, 0.055, 0.091, 0.04, ball);
    part(head, skin, s * 0.343, -0.055, 0.053, 0.041, 0.059, 0.03, ball);
    if (bride) {
      part(head, gold, s * 0.332, -0.108, 0.038, 0.041, 0.046, 0.04, ball);
      part(head, ivory, s * 0.333, -0.134, 0.037, 1, 1, 1, pearl);
    }
  }
  return () => eyelids(head, bride);
}

function neckShape() {
  const curve = [
    [0.145, 0.485],
    [0.112, 0.525],
    [0.081, 0.566],
    [0.073, 0.616],
    [0.075, 0.685],
    [0.091, 0.749],
    [0.105, 0.815],
  ];
  const geo = new T.LatheGeometry(
    curve.map(([r, h]) => new T.Vector2(r, h)),
    28,
  );
  const pos = geo.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const t = T.MathUtils.smoothstep(pos.getY(i), 0.559, 0.759);
    pos.setZ(i, pos.getZ(i) + t * 0.042);
    colors.push(1 - 0.38 * t, 1 - 0.59 * t, 1 - 0.65 * t);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
const neck = neckShape();
export function neckline(torso: T.Group, bride: boolean) {
  const piece = part(torso, skin, 0, 0, 0, bride ? 0.927 : 1.05, 1, 1, neck);
  piece.material = piece.material.clone();
  piece.material.vertexColors = true;
}
