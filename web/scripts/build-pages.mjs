import { spawnSync } from "node:child_process";
import { cp, copyFile, mkdir } from "node:fs/promises";

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`${command} exited with ${result.status}`);
}

const repository =
  process.env.GITHUB_REPOSITORY?.split("/")[1] || "agent-overload";
const basePath = process.env.PAGES_BASE_PATH || `/${repository}/`;

run(process.execPath, ["web/scripts/prepare-audio.mjs"]);
run(process.execPath, [
  "node_modules/vite/bin/vite.js",
  "build",
  `--base=${basePath}`,
]);
await mkdir("dist/film-assets", { recursive: true });
await cp("assets", "dist/film-assets", { recursive: true });
await copyFile("web/preview-audio.m4a", "dist/preview-audio.m4a");
await copyFile("dist/web/index.html", "dist/index.html");
console.log("GitHub Pages files: dist/");
