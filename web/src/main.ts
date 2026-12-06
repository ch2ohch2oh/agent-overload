import { createFrameRenderer } from "./renderer";
const canvas = document.querySelector<HTMLCanvasElement>("#film")!;
const c = canvas.getContext("2d", { alpha: false })!;
const slider = document.querySelector<HTMLInputElement>("#time")!;
const clock = document.querySelector<HTMLOutputElement>("#clock")!;
const button = document.querySelector<HTMLButtonElement>("#play")!;
const renderMode = new URLSearchParams(location.search).has("render");
if (renderMode) document.body.classList.add("render");
const base = import.meta.env.BASE_URL;
const audioPath = import.meta.env.PROD
  ? `${base}preview-audio.m4a`
  : "/web/preview-audio.m4a";
const audio = renderMode ? null : new Audio(audioPath);
const assetNames = [
  "macos-wallpaper.jpg",
  "finder.png",
  "notes.png",
  "code.png",
  "ghostty.png",
  "trash.png",
  "beachball.png",
];
const imgs: Record<string, HTMLImageElement> = {};
await Promise.all(
  assetNames.map(
    (name) =>
      new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          imgs[name] = img;
          resolve();
        };
        img.onerror = () => reject(new Error(`Missing asset: ${name}`));
        img.src = import.meta.env.PROD
          ? `${base}film-assets/${name}`
          : `/assets/${name}`;
      }),
  ),
);
const drawFrame = createFrameRenderer(c, imgs);
function render(timestamp: number) {
  drawFrame(timestamp);
  slider.value = String(timestamp);
  clock.value = `${timestamp.toFixed(2)} s`;
}

const duration = 14.25;
const lastFrame = 14.2333;
let playhead = 0;
let playing = false;
let lastTick = 0;
let animationFrame = 0;

Object.assign(window, { renderFrame: render });
render(playhead);

slider.addEventListener("input", () => {
  playhead = Number(slider.value);
  render(playhead);
  if (audio) audio.currentTime = playhead;
  // A seek while playing starts a new interval at the selected position.
  lastTick = performance.now();
});

button.onclick = () => {
  if (playing) {
    playing = false;
    button.textContent = "Play";
    cancelAnimationFrame(animationFrame);
    audio?.pause();
    return;
  }

  if (playhead >= lastFrame) {
    playhead = 0;
    render(playhead);
  }
  playing = true;
  button.textContent = "Pause";
  lastTick = performance.now();
  if (audio) {
    audio.currentTime = playhead;
    void audio
      .play()
      .catch((error) => console.error("Audio playback failed:", error));
  }
  animationFrame = requestAnimationFrame(tick);
};

function tick(now: number) {
  if (!playing) return;
  // Keep the accumulated time independent of the slider's frame-sized steps.
  playhead += (now - lastTick) / 1000;
  lastTick = now;
  if (playhead >= duration) {
    playhead = lastFrame;
    playing = false;
    button.textContent = "Play";
    audio?.pause();
  }
  render(playhead);
  if (playing) animationFrame = requestAnimationFrame(tick);
}
