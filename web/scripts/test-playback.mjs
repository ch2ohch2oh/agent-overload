import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";

const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
let browser;
try {
  await server.listen();
  const executablePath = process.env.CHROME_PATH || undefined;
  try {
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : { channel: "chrome" }),
    });
  } catch (error) {
    if (executablePath) throw error;
    browser = await chromium.launch({ headless: true });
  }
  const page = await browser.newPage();
  await page.addInitScript(() => {
    let now = 0;
    let nextId = 0;
    const callbacks = new Map();
    Object.defineProperty(performance, "now", { value: () => now });
    window.requestAnimationFrame = (callback) => {
      const id = ++nextId;
      callbacks.set(id, callback);
      return id;
    };
    window.cancelAnimationFrame = (id) => callbacks.delete(id);
    window.advanceFrames = (count, interval) => {
      for (let i = 0; i < count; i++) {
        now += interval;
        const current = [...callbacks.values()];
        callbacks.clear();
        for (const callback of current) callback(now);
      }
    };
    HTMLMediaElement.prototype.play = function () {
      window.testAudio = this;
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () {};
  });
  const address = server.httpServer.address();
  await page.goto(`http://127.0.0.1:${address.port}/web/`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction('typeof window.renderFrame === "function"');
  await page.locator("button").click();
  await page.evaluate(() => window.advanceFrames(120, 8));
  assert.equal(await page.locator("output").innerText(), "0.96 s");
  await page.locator("button").click();
  await page.locator("input").fill("14.2333");
  await page.locator("input").dispatchEvent("input");
  await page.locator("button").click();
  assert.equal(await page.locator("output").innerText(), "0.00 s");
  assert.equal(await page.evaluate(() => window.testAudio.currentTime), 0);
  await page.evaluate(() => window.advanceFrames(1, 14300));
  assert.equal(await page.locator("button").innerText(), "Play");
  await page.locator("button").click();
  assert.equal(await page.locator("output").innerText(), "0.00 s");
  await page.evaluate(() => window.advanceFrames(125, 8));
  assert.equal(await page.locator("output").innerText(), "1.00 s");
  console.log("Playback timing and replay checks passed.");
} finally {
  if (browser) await browser.close();
  await server.close();
}
