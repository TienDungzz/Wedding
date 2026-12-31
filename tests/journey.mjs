import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4186 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  const url = server.resolvedUrls.local[0];
  let failedPhotos = 0;
  await page.route("**/04-*.png", (route) => {
    failedPhotos++;
    return route.fulfill({ status: 404 });
  });
  await page.goto(url);
  const check = async (chapter) => {
    await page.waitForSelector('section[data-chapter="' + chapter + '"]');
    assert.equal(
      await page.locator("canvas").isVisible(),
      ["ticket", "arrival"].includes(chapter),
    );
  };
  await check("ticket");
  await page.tap("#skip");
  await check("ceremony");
  assert.match(await page.innerText("#details"), /18:00/);
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    timezoneId: "America/New_York",
  });
  desktop.on("pageerror", (e) => errors.push(e));
  await desktop.goto(url);
  await desktop.locator('section[data-chapter="ticket"]').waitFor();
  await desktop.click("#skip");
  await desktop.locator("#details").waitFor();
  assert.equal(
    await desktop.innerText("#details"),
    await page.innerText("#details"),
  );
  assert.equal(
    await desktop.getAttribute("#details a", "href"),
    await page.getAttribute("#details a", "href"),
  );
  await page.tap("#replay");
  await check("ticket");
  assert.ok(await desktop.locator("#details").isVisible());
  await desktop.close();
  await check("ticket");
  const steps = [
    [0.2, "arrival"],
    [0.34, "arrival"],
    [0.4, "meeting"],
    [0.5, "summer"],
    [0.6, "rain"],
    [0.7, "proposal"],
    [0.85, "ceremony"],
    [1, "ending"],
  ];
  for (const [progress, chapter] of [...steps, ...steps.reverse()]) {
    await page.evaluate(
      (p) =>
        scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)),
      progress,
    );
    await check(chapter);
    if (chapter === "summer") {
      await page.locator("section img").waitFor({ state: "detached" });
      assert.ok(failedPhotos > 0);
      assert.match(await page.innerText("section h1"), /Mùa hè/);
      assert.ok(await page.locator("#skip").isVisible());
    }
    if (chapter === "rain") {
      await page.waitForFunction(
        () => document.querySelector("section img")?.naturalWidth > 0,
      );
    }
    if (chapter === "ceremony")
      assert.match(await page.innerText("#details"), /18:00/);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await check("ticket");
  assert.deepEqual(errors, []);
  console.log("Shared invitation, missing photo and mobile journey passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
