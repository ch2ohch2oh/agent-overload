import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const server = await createServer({
  server: {
    host: "127.0.0.1",
    port: 0,
    hmr: false,
    watch: { ignored: ["**/*"] },
  },
  logLevel: "error",
});
let browser;
try {
  await server.listen();
  const address = server.httpServer.address();
  const executablePath = process.env.CHROME_PATH || undefined;
  try {
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : { channel: "chrome" }),
    });
  } catch (e) {
    if (executablePath) throw e;
    browser = await chromium.launch({ headless: true });
  }
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:${address.port}/web/?render=1`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction('typeof window.renderFrame === "function"');
  await mkdir("review/stills", { recursive: true });
  const times = [0, 2, 4, 6, 8, 10, 12, 13];
  for (const time of times) {
    await page.evaluate((t) => window.renderFrame(t), time);
    await page.locator("canvas").screenshot({
      path: `review/stills/${String(time).padStart(2, "0")}.png`,
    });
  }
  const figures = times
    .map((time) => {
      const name = String(time).padStart(2, "0");
      return `<figure><figcaption>${time} seconds</figcaption><a href="${name}.png"><img src="${name}.png" alt="Film frame at ${time} seconds" loading="lazy"></a></figure>`;
    })
    .join("\n");
  await writeFile(
    "review/stills/index.html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agent Overload — frame review</title><style>
*{box-sizing:border-box}body{margin:0;padding:36px 24px;color:#ececf0;background:#111216;font:16px/1.5 system-ui,sans-serif}main{max-width:1600px;margin:auto}h1{margin:0 0 5px;font-size:clamp(24px,3vw,36px)}p{color:#a8abb4;margin:0 0 26px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}figure{margin:0;min-width:0}figcaption{margin-bottom:8px;font-weight:650}img{display:block;width:100%;border:1px solid #41434a;border-radius:8px}a{color:inherit}@media(max-width:800px){.grid{grid-template-columns:1fr}body{padding:24px 16px}}
</style></head><body><main><h1>Agent Overload — frame review</h1><p>Stills rendered from the current scene. Select any frame to see it at full size.</p><div class="grid">${figures}</div></main></body></html>`,
  );
  console.log("Review page: review/stills/index.html");
} finally {
  if (browser) await browser.close();
  await server.close();
}
