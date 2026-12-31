import * as T from "three";

export function randomStream(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function tile(
  paint: (ctx: CanvasRenderingContext2D, random: () => number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const random = randomStream(5);
  paint(ctx, random);
  const image = ctx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < image.data.length; i += 4) {
    const shade = 1 + (random() - 0.5) * 0.33;
    for (let c = i; c < i + 3; c++) image.data[c] *= shade;
  }
  ctx.putImageData(image, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

const stone = tile((ctx, random) => {
  ctx.fillStyle = "#736157";
  ctx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 12; row++) {
    for (let col = -1; col < 6; col++) {
      const x = ((col + (row % 2) * 0.5) * 512) / 6,
        y = (row * 512) / 12;
      const brightness = 52 + random() * 20;
      const fill = ctx.createLinearGradient(x, y, x, y + 42);
      fill.addColorStop(0, "#ffecd3");
      fill.addColorStop(0.096, `hsl(32 26% ${brightness + 6}%)`);
      fill.addColorStop(0.88, `hsl(31 25% ${brightness}%)`);
      fill.addColorStop(1, "#846955");
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, 83.4, 40.7, 2 + random() * 3);
      ctx.fill();
    }
  }
});

export function masonry(wet = false) {
  return new T.MeshStandardMaterial({
    map: stone,
    color: wet ? 0x9994a0 : 0xfff5e6,
    roughness: wet ? 0.25 : 0.8,
    bumpMap: stone,
    bumpScale: 0.015,
    side: T.DoubleSide,
  });
}

const grass = tile((ctx, random) => {
  ctx.fillStyle = "#556028";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 42000; i++) {
    ctx.fillStyle = ["#273815", "#405019", "#75813a", "#94a446", "#c3bb62"][
      i % 5
    ];
    const x = random() * 512,
      y = random() * 512;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y);
    ctx.lineTo(x + random() * 6 - 3, y - random() * 10);
    ctx.fill();
  }
});

export function meadow(night = false) {
  return new T.MeshLambertMaterial({
    map: grass,
    color: night ? 0x657393 : 0xfffadf,
    side: T.DoubleSide,
  });
}

export function paving(
  parent: T.Object3D,
  w: number,
  d: number,
  z: number,
  material: T.Material,
) {
  const plane = new T.PlaneGeometry(w, d);
  const uv = plane.getAttribute("uv");
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (uv.getX(i) * w) / 3, (uv.getY(i) * d) / 3);
  const mesh = new T.Mesh(plane, material);
  mesh.position.set(0, 0, z);
  mesh.rotation.x = -Math.PI / 2;
  parent.add(mesh);
}

const random = randomStream(428);
const samples = Uint8Array.from({ length: 512 * 512 }, () =>
  Math.floor(random() * 256),
);
const noise = new T.DataTexture(samples, 512, 512, T.RedFormat);
noise.wrapS = noise.wrapT = T.RepeatWrapping;
noise.minFilter = noise.magFilter = T.LinearFilter;
noise.needsUpdate = true;
export function water(
  parent: T.Object3D,
  y: number,
  river: boolean,
  night = false,
) {
  const material = new T.ShaderMaterial({
    uniforms: {
      noiseMap: { value: noise },
      river: { value: river },
      night: { value: night },
    },
    vertexShader: `
      varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: `
      varying vec3 world;
      uniform sampler2D noiseMap;
      uniform bool river,night;
      float wave(vec2 p){return texture2D(noiseMap,p).r;}
      void main(){
        vec3 view=normalize(cameraPosition-world);
        vec2 p=world.xz;
        float bend=clamp((p.x+13.)/19.,0.,1.);
        float center=1.7*(smoothstep(0.,1.,bend)-1.)+.76*sin(p.x*.62);
        float bank=abs(p.y-center);
        vec2 uv=river?p.yx:p;
        uv*=vec2(.011,.08);
        float n=wave(uv*.56+wave(uv*.11)*.009)*.62+wave(uv*1.31)*.38;
        vec3 deep=night?vec3(.012,.028,.074):vec3(.04,.127,.133);
        vec3 sky=night?vec3(.069,.137,.236):vec3(.43,.59,.62);
        vec3 color=mix(deep,sky,clamp(.46+n*.61-view.y*.68,0.,1.));
        float reflection=exp(-abs(uv.x*92.+(night?1.5:0.)+n*.58)*.9);
        float glitter=smoothstep(.58,.79,n);
        color+=vec3(1.,.66,.29)*reflection*(.12+n*.41+glitter*1.56)*(night?.28:1.);
        color+=glitter*(night?.071:.36);
        if(river)color*=1.-.78*smoothstep(.41,2.,bank);
        if(night) color*=vec3(.52,.61,.85);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(
    new T.PlaneGeometry(river ? 79 : 34, river ? 45 : 19),
    material,
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, y, river ? 0 : -6);
  parent.add(mesh);
}
