import * as T from "three";
import { randomStream } from "./surfaces";

export type Brush = CanvasRenderingContext2D;
export function painted(w: number, h: number, draw: (ctx: Brush) => void) {
  const surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  const ctx = surface.getContext("2d")!;
  draw(ctx);
  const map = new T.CanvasTexture(surface);
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function finish(map: T.Texture) {
  return new T.MeshBasicMaterial({
    map,
    side: T.DoubleSide,
    toneMapped: false,
  });
}

export async function wall(name: string) {
  const map = await new T.TextureLoader().loadAsync(
    import.meta.env.BASE_URL + "station/" + name + ".webp",
  );
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return finish(map);
}

function wash(c: Brush, x: number, y: number, r: number, color: string) {
  const glow = c.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "#fff0cd00");
  c.fillStyle = glow;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

export function skylight() {
  return finish(
    painted(1024, 2048, (c) => {
      const sky = c.createLinearGradient(0, 2048, 0, 0);
      sky.addColorStop(0, "#81b2d8");
      sky.addColorStop(0.52, "#c0dff4");
      sky.addColorStop(1, "#fff6e3");
      c.fillStyle = sky;
      c.fillRect(0, 0, 1024, 2048);
      const random = randomStream(302);
      for (let i = 0; i < 130; i++)
        wash(c, random() * 1024, random() * 2048, random() * 200, "#ffffff53");
      for (let i = 0; i < 36; i++) {
        for (let j = 0; j < 60; j++) {
          const x = (i * 1024) / 36,
            y = (j * 2048) / 60;
          c.fillStyle = random() > 0.5 ? "#fff9e01c" : "#3979bb12";
          c.fillRect(x, y, 1024 / 36, 2048 / 60);
          c.lineWidth = 1.65;
          c.strokeStyle = "#726954";
          c.strokeRect(x, y, 1024 / 36, 2048 / 60);
          c.lineWidth = 0.92;
          c.strokeStyle = "#fff6ce";
          c.strokeRect(x + 1.4, y + 1.4, 1024 / 36 - 2.8, 2048 / 60 - 2.8);
        }
      }
      wash(c, 793, 1290, 410, "#ffdea4cd");
      wash(c, 793, 1290, 160, "#fff7dc");
      wash(c, 793, 1290, 56, "white");
    }),
  );
}

function tiles(c: Brush) {
  const random = randomStream(22);
  c.fillStyle = "#a98770";
  c.fillRect(0, 0, 1024, 2048);
  for (let row = 0; row < 77; row++) {
    for (let col = -1; col < 18; col++) {
      const x = (col + 0.5 * (row % 2)) * 60,
        y = row * 27;
      c.fillStyle = "hsl(28 44% " + (73 + random() * 9) + "%)";
      c.fillRect(x, y, 59.4, 26.45);
      c.fillStyle = "#ffffff70";
      c.fillRect(x, y + 0.5, 60, 0.85);
    }
  }
  for (let i = 0; i < 55000; i++) {
    c.fillStyle = random() > 0.5 ? "#65381a15" : "#fff8de42";
    c.fillRect(random() * 1024, random() * 2048, random() * 4, 1.4);
  }
}

export function marble() {
  return finish(
    painted(1024, 2048, (c) => {
      tiles(c);
      c.save();
      c.transform(1, -0.4, 0, 1, 0, 0);
      for (let i = 0; i < 25; i++) {
        const sunlight = c.createLinearGradient(0, 104 * i, 0, 104 * i + 104);
        sunlight.addColorStop(0, "#5f352039");
        sunlight.addColorStop(0.26, "#994e2e16");
        sunlight.addColorStop(0.43, "#fff6cd96");
        sunlight.addColorStop(0.71, "#fff9dcb9");
        sunlight.addColorStop(1, "#5f352032");
        c.fillStyle = sunlight;
        c.fillRect(0, i * 104, 1024, 104);
      }
      c.restore();
      const gloss = c.createLinearGradient(0, 0, 1024, 0);
      for (const [x, col] of [
        [0, "#673b28ad"],
        [0.32, "#673b2833"],
        [0.5, "#fff6d786"],
        [0.68, "#673b281c"],
        [1, "#673b28aa"],
      ] as const)
        gloss.addColorStop(x, col);
      c.fillStyle = gloss;
      c.fillRect(0, 0, 1024, 2048);
      wash(c, 512, 280, 388, "#fffadbcd");
    }),
  );
}
