import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = await mkdtemp(join(tmpdir(), "agent-preview-"));
try {
  const keys = join(dir, "keys.wav");
  let result = spawnSync(
    "python3",
    ["web/scripts/synthesize-keystrokes.py", keys],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error("Unable to synthesize keystrokes");
  const filter = await readFile("audio/mix.ffgraph", "utf8");
  result = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      "audio/keystroke-tension.m4a",
      "-i",
      keys,
      "-filter_complex",
      filter,
      "-map",
      "[mix]",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "web/preview-audio.m4a",
    ],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error("Unable to prepare preview audio");
} finally {
  await rm(dir, { recursive: true, force: true });
}
