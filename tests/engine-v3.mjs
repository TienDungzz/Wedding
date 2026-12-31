import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4187 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const base = "art/engine/v3/";
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error" && !e.location().url.endsWith("/favicon.ico"))
      errors.push(e.text());
  });
  await page.goto(server.resolvedUrls.local[0] + "?engine=v3");
  await page.waitForSelector("canvas[data-stats]", { timeout: 15000 });
  const gpu = await page.evaluate(() => {
    const gl = document.querySelector("canvas").getContext("webgl2");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
  });
  console.log(gpu);
  const stats = () =>
    page.locator("canvas").evaluate((el) => JSON.parse(el.dataset.stats));
  console.log(await stats());
  for (const view of ["hero", "side", "front", "rear", "drive", "ticket"]) {
    await page.locator("#" + view).click();
    assert.equal((await stats()).view, view);
    await page.screenshot({ path: base + view + ".png" });
  }
  await page.locator("#drive").click();
  for (let i = 1; i <= 4; i++) {
    await page.locator("#step").click();
    assert.ok(Math.abs((await stats()).distance - (i * Math.PI) / 4) < 1e-6);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#hero").click();
  await page.screenshot({ path: base + "mobile.png" });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  for (const sign of [1, -1]) {
    const before = await stats();
    await page.locator(sign > 0 ? "#forward" : "#reverse").click();
    const begin = await stats();
    await page.waitForFunction(
      (n) =>
        JSON.parse(document.querySelector("canvas").dataset.stats).frames >= n,
      begin.frames + 15,
    );
    const last = await stats();
    console.log(
      "390x844 FPS",
      (1000 * (last.frames - begin.frames)) / (last.at - begin.at),
    );
    await page.locator("#stop").click();
    assert.ok(sign * ((await stats()).distance - before.distance) > 0);
  }
  if (process.env.FRAMES) await capture(page, process.env.FRAMES);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}

async function capture(page, folder) {
  await page.setViewportSize({ width: 720, height: 450 });
  await page.locator("#drive").click();
  for (let i = 0; i < 36; i++) {
    await page.locator("#phase").evaluate((el, angle) => {
      el.value = String(angle);
      el.dispatchEvent(new Event("input"));
    }, i * 10);
    await page.screenshot({
      path: folder + "/" + i + ".png",
      clip: { x: 0, y: 110, width: 720, height: 235 },
    });
  }
}
