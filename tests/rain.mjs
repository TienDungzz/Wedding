import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { mkdirSync } from "node:fs";

const folder = process.env.FRAMES || "art/phase4/rain";
mkdirSync(folder, { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 4197 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});

async function at(page, p) {
  await page.evaluate(
    (p) =>
      scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)),
    p,
  );
  await page.waitForFunction(
    (p) =>
      Math.abs(
        JSON.parse(document.querySelector("output").dataset.stats).progress - p,
      ) < 0.001,
    p,
  );
}

async function capture(page, width, height, p) {
  await page.setViewportSize({ width, height });
  await page.waitForFunction(
    (w) => document.querySelector("canvas").width === w,
    width,
  );
  await at(page, p);
  const stats = JSON.parse(
    await page.locator("output").getAttribute("data-stats"),
  );
  assert.equal(stats.people, 2);
  assert.equal(stats.cars, 0);
  assert.equal(
    await page.locator("section").getAttribute("data-chapter"),
    "rain",
  );
  console.log(width, height, stats.progress, stats.calls, stats.triangles);
  return page.screenshot({
    path: folder + "/rain-" + width + "-" + p + ".jpg",
    quality: 96,
  });
}

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(server.resolvedUrls.local[0] + "?scene=rain");
  await page.waitForSelector('section[data-chapter="rain"]');
  await page.evaluate(() =>
    Promise.all(Array.from(document.images, (img) => img.decode())),
  );
  const initial = JSON.parse(
    await page.locator("output").getAttribute("data-stats"),
  );
  assert.ok(Math.abs(initial.progress - 0.64) < 0.001);
  await capture(page, 1280, 720, 0.64);
  const still = await capture(page, 390, 844, 0.64);
  await at(page, 0.74);
  assert.ok(
    still.equals(await capture(page, 390, 844, 0.64)),
    "Returning from the proposal should restore the bridge",
  );
  await capture(page, 844, 390, 0.64);
  await capture(page, 1594, 753, 0.64);
  if (!process.env.STILLS_ONLY) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const p of [0.586, 0.615, 0.685]) await capture(page, 390, 844, p);
    await capture(page, 1280, 720, 0.635);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
