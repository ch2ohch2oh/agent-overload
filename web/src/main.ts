import { createFrameRenderer } from "./renderer";
const canvas = document.querySelector<HTMLCanvasElement>("#film")!;
const c = canvas.getContext("2d", { alpha: false })!;
const slider = document.querySelector<HTMLInputElement>("#time")!;
const clock = document.querySelector<HTMLOutputElement>("#clock")!;
const button = document.querySelector<HTMLButtonElement>("#play")!;
const renderMode = new URLSearchParams(location.search).has("render");
if (renderMode) document.body.classList.add("render");
const audio = renderMode ? null : new Audio("/web/preview-audio.m4a");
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
        img.src = `/assets/${name}`;
      }),
  ),
);
const drawFrame = createFrameRenderer(c, imgs);
function render(timestamp: number) {
  drawFrame(timestamp);
  slider.value = String(timestamp);
  clock.value = `${timestamp.toFixed(2)} s`;
}

Object.assign(window, { renderFrame: render });
render(0);
slider.addEventListener("input", () => {
  const t = Number(slider.value);
  render(t);
  if (audio) audio.currentTime = t;
});
let playing = false,
  last = 0;
button.onclick = () => {
  playing = !playing;
  button.textContent = playing ? "Pause" : "Play";
  last = performance.now();
  if (audio) {
    if (playing) {
      audio.currentTime = Number(slider.value);
      void audio
        .play()
        .catch((error) => console.error("Audio playback failed:", error));
    } else audio.pause();
  }
  if (playing) requestAnimationFrame(tick);
};
function tick(now: number) {
  if (!playing) return;
  let t = Number(slider.value) + (now - last) / 1000;
  last = now;
  if (t >= 14.25) {
    t = 14.2333;
    playing = false;
    button.textContent = "Play";
    audio?.pause();
  }
  render(t);
  if (playing) requestAnimationFrame(tick);
}
