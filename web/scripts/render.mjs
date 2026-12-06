import { createServer } from "vite";
import { chromium } from "playwright";
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, rm, access, mkdir, copyFile } from "node:fs/promises";
import { constants } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { once } from "node:events";

const args = process.argv.slice(2),
  silent = args.includes("--silent");
const output = resolve(
  args.find((a) => a !== "--silent") || "exports/agent-overload.mp4",
);
try {
  await access(output);
  throw new Error(`Output already exists: ${output}`);
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
await mkdir(dirname(output), { recursive: true });
const dir = await mkdtemp(join(tmpdir(), "agent-overload-"));
const temporaryOutput = join(dir, "video.mp4");
const server = await createServer({
  server: {
    host: "127.0.0.1",
    port: 0,
    hmr: false,
    watch: { ignored: ["**/*"] },
  },
  logLevel: "error",
});
let browser, encoder;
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
  page.on("pageerror", (error) => console.error("Browser error:", error));
  await page.goto(`http://127.0.0.1:${address.port}/web/?render=1`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction('typeof window.renderFrame === "function"');
  const input = [
    "-f",
    "image2pipe",
    "-vcodec",
    "png",
    "-framerate",
    "60",
    "-i",
    "pipe:0",
  ];
  if (!silent) {
    let result = spawnSync(
      "python3",
      ["web/scripts/synthesize-keystrokes.py", join(dir, "keyboard.wav")],
      { stdio: "inherit" },
    );
    if (result.status !== 0) throw Error("Could not synthesize keyboard audio");
    const { readFile } = await import("node:fs/promises");
    const filter = await readFile("audio/mix.ffgraph", "utf8");
    result = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        "audio/keystroke-tension.m4a",
        "-i",
        join(dir, "keyboard.wav"),
        "-filter_complex",
        filter,
        "-map",
        "[mix]",
        "-c:a",
        "pcm_s16le",
        join(dir, "mix.wav"),
      ],
      { stdio: "inherit" },
    );
    if (result.status !== 0) throw Error("Could not mix audio");
    input.push("-i", join(dir, "mix.wav"));
  }
  const options = [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    ...input,
    "-map",
    "0:v:0",
    ...(silent ? [] : ["-map", "1:a:0", "-c:a", "aac", "-b:a", "128k"]),
    "-vf",
    "scale=out_color_matrix=bt709,format=yuv420p",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "15",
    "-profile:v",
    "high",
    "-colorspace",
    "bt709",
    "-color_trc",
    "bt709",
    "-color_primaries",
    "bt709",
    "-movflags",
    "+faststart",
    temporaryOutput,
  ];
  encoder = spawn("ffmpeg", options, { stdio: ["pipe", "ignore", "inherit"] });
  let encoderError;
  encoder.on("error", (e) => {
    encoderError = e;
  });
  encoder.stdin.on("error", (e) => {
    encoderError = e;
  });
  const finished = once(encoder, "close");
  for (let frame = 0; frame < 855; frame++) {
    if (encoderError) throw encoderError;
    await page.evaluate((t) => window.renderFrame(t), frame / 60);
    const png = await page
      .locator("canvas")
      .screenshot({ animations: "disabled" });
    if (!encoder.stdin.write(png)) await once(encoder.stdin, "drain");
    if (frame % 120 === 0) console.log(`Rendered ${frame}/855 frames`);
  }
  encoder.stdin.end();
  const [code] = await finished;
  if (code !== 0) throw Error(`FFmpeg exited with ${code}`);
  await copyFile(temporaryOutput, output, constants.COPYFILE_EXCL);
  console.log(`Video: ${output}`);
} finally {
  if (encoder && !encoder.killed) encoder.stdin.destroy();
  if (browser) await browser.close();
  await server.close();
  await rm(dir, { recursive: true, force: true });
}
