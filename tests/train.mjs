import { chromium } from "playwright-core";
import { createServer } from "vite";
const server = await createServer({ server: { host: "127.0.0.1" } });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 850 },
  });
  page.on("pageerror", console.error);
  await page.goto(server.resolvedUrls.local[0] + "art/train/");
  await page.waitForSelector("output[data-view]");
  for (const view of ["coach", "side", "top", "ivory"]) {
    await page.click("#" + view);
    await page.waitForSelector('output[data-view="' + view + '"]');
    console.log(view, await page.innerText("output"));
    await page
      .locator("canvas")
      .screenshot({ path: "art/train/" + view + ".jpg", quality: 94 });
  }
} finally {
  await browser.close();
  await server.close();
}
