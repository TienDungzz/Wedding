import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4184 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: process.env.SOFTWARE ? ["--enable-unsafe-swiftshader"] : [],
});
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 750 } });
  p.on("pageerror", console.error);
  await p.goto(server.resolvedUrls.local[0] + "?engine");
  await p.waitForSelector("body[data-ready]", { state: "attached", timeout: 90000 });
  const stats = JSON.parse(await p.getAttribute("body", "data-ready"));
  console.log(stats);
  assert.equal(stats.parts, 13);
  await p.screenshot({ path: "art/engine/web.png" });
  await p.evaluate(() => document.querySelector("button").click());
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector("button").click());
  await p.mouse.move(600, 380);
  await p.mouse.down();
  await p.mouse.move(510, 345);
  await p.mouse.up();
  await p.screenshot({ path: "art/engine/angle.png" });
} finally {
  await browser.close();
  await server.close();
}
