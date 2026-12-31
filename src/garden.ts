import * as T from "three";
import type { starts } from "./journey";

const loader = new T.TextureLoader();
const textures = Promise.all(
  ["garden", "horizon"].map(async (name) => {
    const t = await loader.loadAsync(
      import.meta.env.BASE_URL + "valley/" + name + ".webp",
    );
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }),
);
const [plants, sky] = await textures;

type Chapter = keyof typeof starts;
export function backdrop(scene: T.Object3D, chapter: Chapter) {
  const row = chapter === "proposal" ? 2 : chapter === "rain" ? 1 : 0;
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      atlas: { value: sky },
      row: { value: row },
      center: { value: row === 1 ? 0.69 : 0.537 },
    },
    vertexShader: `
    varying vec2 screen;
    void main(){
      screen=uv;
      gl_Position=vec4(position.xy,1.,1.);
    }`,
    fragmentShader: `
    varying vec2 screen;
    uniform sampler2D atlas;
    uniform float row,center;
    uniform mat4 projectionMatrix;
    void main(){
      float width=min(1.,projectionMatrix[1][1]/projectionMatrix[0][0]/2.67);
      float x=clamp(center,width*.5,1.-width*.5)+(screen.x-.5)*width;
      float y=(screen.y-.41)/.59;
      vec2 coord=vec2(x,(2.-row+clamp(y,.016,.984))/3.);
      vec3 rgb=texture2D(atlas,coord).rgb;
      vec3 base=row==2.?vec3(.014,.038,.081):vec3(.19,.21,.074);
      gl_FragColor=vec4(mix(base,rgb,smoothstep(-.06,.025,y)),1.);
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 100;
  scene.add(mesh);
}

type Plant = "orchard" | "cypress" | "maple" | "rose" | "sunflower";
const tiles: Record<Plant, number> = {
  orchard: 0,
  cypress: 1,
  maple: 2,
  rose: 3,
  sunflower: 4,
};
const quad = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
function leaves(index: number, night: boolean) {
  const material = new T.MeshBasicMaterial({
    map: plants,
    color: night ? 0xa6a5c5 : 0xffffff,
    alphaTest: 0.5,
    alphaToCoverage: true,
    side: T.DoubleSide,
    toneMapped: false,
  });
  material.onBeforeCompile = (shader) => {
    // Rotate around the tree's vertical axis only. Its base stays rooted on the bank.
    shader.vertexShader =
      "varying vec2 leafUV;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
    leafUV=position.xy;
    vec3 root=instanceMatrix[3].xyz;
    vec3 right=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
    vec3 v=root+right*position.x*instanceMatrix[0].x;
    v.y+=position.y*instanceMatrix[1].y;
    vec4 mvPosition=modelViewMatrix*vec4(v,1.);
    gl_Position=projectionMatrix*mvPosition;`,
      );
    shader.fragmentShader =
      "varying vec2 leafUV;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      #include <map_fragment>
      // Unassociated white matte survives in the atlas, even between cypresses.
      // Estimate coverage from the original texel before fog or instance tint.
      vec3 texel = sampledDiffuseColor.rgb;
      float high = max(texel.r,max(texel.g,texel.b));
      float low = min(texel.r,min(texel.g,texel.b));
      float chroma = (high-low)/max(.01,high);
      float matte = (1.-smoothstep(.20,.53,chroma))*smoothstep(.19,.54,low);
      float evergreen = step(.5,vMapUv.y)*step(.33334,vMapUv.x)*step(vMapUv.x,.66666);
      float coverage = smoothstep(.72,.98,sampledDiffuseColor.a);
      float detail = 1.-matte*max(evergreen,1.-smoothstep(.89,.985,sampledDiffuseColor.a));
      if(coverage*detail<.53) discard;
      // Do not let the coverage derivative turn a clear texel into a white pixel.
      diffuseColor.a = 1.;
      float boundary = 1.-smoothstep(.85,.98,sampledDiffuseColor.a);
      diffuseColor.rgb *= mix(vec3(1.),vec3(.48,.55,.26),boundary*matte);

      float edge=length(vec2(leafUV.x*1.97,(leafUV.y-.49)*1.91));
      if(vMapUv.y<.5) {
        diffuseColor.a*=1.-smoothstep(.81,1.01,edge-.13*chroma);
        diffuseColor.rgb*=.17+.86*smoothstep(.16,.85,leafUV.y);
      } else {
        diffuseColor.rgb*=.40+.66*smoothstep(.06,.79,leafUV.y);
      }
      `,
      );
  };
  material.customProgramCacheKey = () => "rooted-tree";
  return { shape: tileGeometry(index), material };
}

function tileGeometry(index: number) {
  const shape = quad.clone();
  const uv = shape.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      ((index % 3) + 0.008 + uv.getX(i) * 0.984) / 3,
      (1 - Math.floor(index / 3) + 0.008 + uv.getY(i) * 0.984) / 2,
    );
  }
  return shape;
}

export function nursery(parent: T.Object3D, night = false) {
  const plots = new Map<Plant, T.Matrix4[]>();
  function add(
    type: Plant,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
  ) {
    const items = plots.get(type) ?? [];
    items.push(
      new T.Matrix4()
        .makeScale(items.length % 2 ? width : -width, height, 1)
        .setPosition(x, y, z),
    );
    plots.set(type, items);
  }
  function plant() {
    for (const [type, items] of plots) {
      const { shape, material } = leaves(tiles[type], night);
      const group = new T.InstancedMesh(shape, material, items.length);
      items.forEach((matrix, i) => {
        group.setMatrixAt(i, matrix);
        group.setColorAt(
          i,
          new T.Color().setScalar(0.56 + 0.44 * Math.sin(i * 38) ** 2),
        );
      });
      group.frustumCulled = false;
      parent.add(group);
    }
  }
  return { add, plant };
}
