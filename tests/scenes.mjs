import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { mkdirSync } from "node:fs";
const server = await preview({ preview: { host: "127.0.0.1", port: 4190 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const folder =
  process.env.FRAMES ||
  (process.env.TRANSITIONS ? "art/phase4/transitions" : "art/phase4");
mkdirSync(folder, { recursive: true });
async function measure(page) {
  const fps = await page.evaluate(async () => {
    const gl = document.querySelector("canvas").getContext("webgl2");
    const pixel = new Uint8Array(4);
    let start;
    for (let i = 0; i <= 10; i++) {
      scrollTo(
        0,
        (0.14 + i * 0.009) *
          (document.documentElement.scrollHeight - innerHeight),
      );
      await new Promise(requestAnimationFrame);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      if (!i) start = performance.now();
    }
    return 10000 / (performance.now() - start);
  });
  console.log("Two trains, mobile, 10 synchronized frames", fps, "FPS");
}
async function capture(width, height) {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width, height },
  });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (error) => errors.push(error));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("section[data-chapter]");
  const progress = process.env.TRANSITIONS
    ? [0, 0.021, 0.04, 0.056, 0.063, 0.08, 0.11, 0.21, 0.26, 0.32]
    : [0, 0.18, 0.34, 0.42, 0.53, 0.64, 0.74, 0.86, 1];
  for (const [i, p] of progress.entries()) {
    await page.evaluate(
      (p) =>
        scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)),
      p,
    );
    await page.waitForFunction(
      (p) =>
        Math.abs(
          JSON.parse(document.querySelector("output").dataset.stats).progress -
            p,
        ) < 0.001,
      p,
    );
    await page.evaluate(() =>
      Promise.all(Array.from(document.images, (img) => img.decode())),
    );
    console.log(
      width,
      p,
      await page.locator("output").getAttribute("data-stats"),
    );
    await page.screenshot({
      path: folder + "/" + width + "-" + i + ".jpg",
      quality: 90,
    });
  }
  if (width === 390 && process.env.MEASURE) await measure(page);
  assert.deepEqual(errors, []);
  await page.close();
}
try {
  if (!process.env.TRANSITIONS) await capture(1280, 720);
  await capture(390, 844);
} finally {
  await browser.close();
  server.httpServer.close();
}
