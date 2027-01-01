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

function iris(c: Brush, side: number, bride: boolean) {
  c.save();
  oval(c, 0, 3, 44, 49, "#ffedcf");
  c.clip();
  const dx = (bride ? -1 : 1) * side * 10;
  const dy = bride ? -5 : 6;
  c.translate(dx, dy);
  const amber = c.createLinearGradient(0, -46, 0, 51);
  amber.addColorStop(0, "#100a13");
  amber.addColorStop(0.55, "#43201b");
  amber.addColorStop(0.91, bride ? "#d07d36" : "#b76522");
  amber.addColorStop(1, "#49221c");
  oval(c, 0, 0, 40, 52, "#2d1416");
  oval(c, 0, 0, 37, 48, amber);
  oval(c, 0, -5, 27, 36, "#140d12");
  tint(c, -12 * side, -17, 23, 25, "#fff8ea70");
  oval(c, -12 * side, -17, 10, 12, "#fffdfa");
  oval(c, 17 * side, 16, 5, 6, "#ffefbb");
  c.restore();
}

function eyes(c: Brush, bride: boolean, closed: boolean, side: number) {
  c.save();
  c.scale(side, 1);
  c.translate(104, 12);
  c.scale(bride ? 1.035 : 0.94, bride ? 1.02 : 0.94);
  tint(c, 0, -19, 88, 75, "#903d2870");
  c.fillStyle = bride ? "#5a291d" : "#361815";
  c.fill(
    new Path2D(
      bride
        ? "M-42 -66 C-36 -86 4 -106 53 -69 C9 -87 -7 -87 -33 -64 Q-40 -60 -42 -66"
        : "M-45 -72 Q-6 -105 55 -71 Q21 -78 -32 -58 Q-48 -55 -45 -72",
    ),
  );
  if (!closed) iris(c, side, bride);
  c.fillStyle = "#231118";
  c.fill(
    new Path2D(
      closed
        ? "M-47 3 Q-4 45 57 -5 Q6 78 -47 3"
        : "M-44 8 C-43 -60 20 -70 55 -14 L43 -18 C8 -55 -29 -40 -44 8",
    ),
  );
  if (bride) {
    c.translate(0, closed ? 30 : 0);
    c.fill(
      new Path2D(
        "M19 -34 Q48 -17 65 -46 Q57 -16 35 -18 M32 -24 Q48 -8 72 -25 Q56 2 38 -10",
      ),
    );
  }
  c.restore();
}

function smile(c: Brush, bride: boolean, closed: boolean) {
  c.save();
  c.translate(0, 104);
  c.scale(closed ? 0.97 : 0.88, closed ? 0.78 : 0.96);
  tint(c, 0, 30, 61, 26, bride ? "#e646469a" : "#c4483d69");
  tint(c, 0, 49, 37, 14, "#99432261");
  for (const side of [-1, 1]) tint(c, side * 56, 0, 17, 19, "#b2302d8b");
  c.fillStyle = bride ? "#94202a" : "#702021";
  c.fill(new Path2D("M-59 -3 C-27 21 21 25 59 -4 C33 40 -21 49 -59 -3"));
  if (!closed) {
    c.fillStyle = "#f89074";
    c.fill(new Path2D("M-20 26 Q2 17 23 23 Q6 34 -20 26"));
  }
  c.restore();
}

function paintFace(c: Brush, bride: boolean, closed: boolean) {
  c.fillStyle = bride ? "#ffb286" : "#f9a576";
  c.fillRect(0, 0, 1536, 576);
  c.translate(768, 288);
  tint(c, 0, 0, 225, 225, "#ffe3b377");
  tint(c, 0, -177, 384, 125, "#62211baf");
  tint(c, 0, 268, 411, 97, "#c1533c91");
  for (const s of [-1, 1]) {
    tint(c, s * 215, -79, 102, 134, "#7721179a");
    tint(c, s * 208, 146, 101, 129, "#b74c285c");
    tint(c, s * 152, 88, 108, 61, "#ef5946a8");
    tint(c, s * 169, 82, 64, 44, "#ff776d9c");
    tint(c, s * 158, 68, 47, 15, "#ffd7b76c");
    tint(c, s * 19, 70, 12, 8, "#94301eb5");
    eyes(c, bride, closed, s);
  }
  tint(c, 0, 65, 35, 22, "#db523883");
  tint(c, 0, 47, 20, 16, "#fff6cd99");
  smile(c, bride, closed);
}

const complexions = new Map<
  string,
  { material: T.MeshStandardMaterial; shape: T.BufferGeometry }
>();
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
function complexion(bride: boolean, closed: boolean) {
  const key = String(bride) + closed;
  if (!complexions.has(key)) {
    const map = painted(1536, 576, (c) => paintFace(c, bride, closed));
    complexions.set(key, {
      material: new T.MeshStandardMaterial({ map, roughness: 0.88 }),
      shape: sculpt(bride, closed),
    });
  }
  return complexions.get(key)!;
}

// Compress the aperture of the painted iris as the eyelid mesh closes.
// Keep brows and smile still during a blink.
function eyelids(head: T.Group, bride: boolean) {
  const open = complexion(bride, false);
  const shut = complexion(bride, true);
  const shape = open.shape;
  if (!shape.morphAttributes.position) {
    shape.morphAttributes.position = [shut.shape.attributes.position];
    shape.morphAttributes.normal = [shut.shape.attributes.normal];
  }
  const material = open.material.clone();
  const face = new T.Mesh(shape, material);
  const lids = { value: 0 };
  head.add(face);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lids = lids;
    shader.uniforms.restingFace = { value: shut.material.map };
    shader.fragmentShader =
      "uniform float lids;\nuniform sampler2D restingFace;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec2 p=(vMapUv-0.5)*vec2(1536.,-576.);
      float d=abs(abs(p.x)-104.);
      float area=1.-smoothstep(.83,1.,max(d/79.,abs(p.y-12.)/66.));
      vec2 uv=vMapUv;
      float squeeze=min(.83,lids)*area;
      float y=(p.y-12.-19.*squeeze)/(1.-squeeze);
      uv.y=mix(uv.y,0.5-(12.+clamp(y,-53.,52.))/576.,area);
      vec4 pigment=texture2D(map,uv);
      vec4 closed=texture2D(restingFace,vMapUv);
      diffuseColor*=mix(pigment,closed,area*smoothstep(.62,.93,lids));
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
