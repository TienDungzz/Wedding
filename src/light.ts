import * as T from "three";

function radialGradient() {
  const surface = document.createElement("canvas");
  surface.width = surface.height = 64;
  const ctx = surface.getContext("2d")!;
  const fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, "#fff");
  fill.addColorStop(0.38, "#ffffff68");
  fill.addColorStop(1, "#ffffff00");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(surface);
}

export const glow = radialGradient();
const base = new T.PlaneGeometry();
const shade = new T.MeshBasicMaterial({
  map: glow,
  color: 0x3e1910,
  transparent: true,
  opacity: 0.57,
  depthWrite: false,
});
export function contact(
  parent: T.Group,
  width: number,
  length: number,
  height: number,
) {
  const patch = new T.Mesh(base, shade);
  patch.scale.set(width, length, 1);
  patch.position.y = height;
  patch.rotation.x = -Math.PI / 2;
  parent.add(patch);
}

export function aura(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  size: number,
  color: number,
) {
  const spot = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: glow,
      blending: T.AdditiveBlending,
      toneMapped: false,
      fog: false,
      transparent: true,
      depthWrite: false,
      opacity: 0.67,
    }),
  );
  spot.position.set(x, y, z);
  spot.scale.setScalar(size);
  parent.add(spot);
  return spot;
}

export function steam(parent: T.Group) {
  const chimney = parent.getObjectByName("Exhaust")!;
  const puffs = Array.from({ length: 11 }, () => {
    const puff = aura(chimney, 0, 0, 0, 1, 0xfff2d5);
    puff.material.blending = T.NormalBlending;
    return puff;
  });
  return (time: number) => {
    puffs.forEach((puff, i) => {
      const u = (i / puffs.length + time * 0.39) % 1;
      puff.scale.setScalar(0.53 + u * 2.57);
      puff.material.opacity = 0.84 * (1 - u);
      puff.position.set(-u * u * 6, u * 3.03, 0.155 * Math.sin(u * 8));
    });
  };
}
