import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4183 } });
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: process.env.SOFTWARE ? ["--enable-unsafe-swiftshader"] : [],
});
try {
  for (const [width, height, name] of [
    [1280, 720, "desktop"],
    [390, 844, "mobile"],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: name === "mobile",
    });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.error(e);
    });
    await p.goto(server.resolvedUrls.local[0] + "?poc");
    await p.waitForSelector("output[data-stats]", {
      state: "attached",
      timeout: 30000,
    });
    const stats = () =>
      p.evaluate(() =>
        JSON.parse(document.querySelector("output").dataset.stats),
      );
    const shot = (s) => p.screenshot({ path: "art/poc/" + name + s + ".png" });
    await shot("-close");
    await p.evaluate((sel) => document.querySelector(sel).click(), "#view");
    await p.waitForFunction(
      () => JSON.parse(document.querySelector("output").dataset.stats).dual,
    );
    await shot("-pair");
    await p.evaluate((sel) => document.querySelector(sel).click(), "#auto");
    await p.waitForTimeout(900);
    const sample = await p.evaluate(async () => {
      const gl = document.querySelector("canvas").getContext("webgl2");
      const gpu = gl.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
      );
      const start = performance.now();
      let n = 0;
      do {
        await new Promise(requestAnimationFrame);
        n++;
      } while (performance.now() - start < 4000);
      return {
        gpu,
        n,
        fps: (n * 1000) / (performance.now() - start),
        bytes: [
          ...performance.getEntriesByType("navigation"),
          ...performance.getEntriesByType("resource"),
        ].reduce((a, r) => a + r.transferSize, 0),
      };
    });
    const s = await stats();
    console.log(name, s, sample);
    assert(s.progress > 0 && s.calls > 0 && s.triangles > 0);
    await p.evaluate((sel) => document.querySelector(sel).click(), "#auto");
    if (name === "mobile") {
      const cdp = await p.context().newCDPSession(p);
      for (const [type, y] of [
        ["touchStart", 600],
        ["touchMove", 480],
        ["touchMove", 300],
        ["touchEnd", 0],
      ]) {
        await cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: y ? [{ x: 180, y }] : [],
        });
      }
      await p.waitForFunction(
        (old) =>
          scrollY / (document.documentElement.scrollHeight - innerHeight) > old,
        s.progress,
      );
      await p.waitForTimeout(1000);
    }
    await p.mouse.wheel(0, -3000);
    await p.waitForFunction(() => scrollY === 0);
    await p.evaluate((sel) => document.querySelector(sel).click(), "#orbit");
    await p.waitForFunction(
      () =>
        JSON.parse(document.querySelector("output").dataset.stats).angle > 0.6,
    );
    assert.equal(errors.length, 0);
    await p.close();
  }
} finally {
  await b.close();
  await server.close();
}
