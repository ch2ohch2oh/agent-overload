# Agent Overload

A staged macOS desktop film in which Ghostty agent windows multiply until the desktop crashes. The film is rendered in Chrome with TypeScript and HTML Canvas; it runs for 14.25 seconds. Rendered videos and review frames are generated locally and are not tracked in Git.

![Agent Overload: a crowded macOS desktop with terminals working on different projects](docs/screenshot.png)

## How the film is rendered

```mermaid
flowchart LR
    S["scene.ts<br/>timeline data"] --> R["TypeScript<br/>renderFrame(t)"]
    R --> C["Chrome<br/>1920×1080 canvas"]
    C -->|"PNG frames via Playwright"| F["FFmpeg"]
    A["Score + synthesized keystrokes"] --> F
    F --> V["H.264 MP4"]
```

## GitHub Pages

The Pages workflow builds a static site that renders the film in the viewer’s browser. GitHub Pages serves the files; playback does not require an application server.

## Setup and preview

Requires Node.js, Chrome (or Playwright-installed Chromium), Python 3, and FFmpeg with libx264. Install the JavaScript dependencies once:

```sh
npm install
just preview
```

Open [http://127.0.0.1:5173/web/](http://127.0.0.1:5173/web/) to play or scrub through the film with its soundtrack. Set `CHROME_PATH` to a browser executable if Chrome is unavailable. The `just` commands require `just`.

## Build

```sh
just build                              # score and synthesized keystrokes
just build exports/scored.mp4           # custom output path
just build --silent exports/silent.mp4  # no audio
```

The default output is `exports/agent-overload.mp4`. The build refuses to overwrite an existing file.

## Review

Render eight stills directly from the current scene and create an HTML review page:

```sh
just review-stills
```

Open `review/stills/index.html` to compare the frames. To extract seven evenly spaced frames from a rendered video instead, run `just review path/to/video.mp4` (requires FFmpeg and FFprobe).

## Project files

- `web/src/scene.ts` defines the timeline, transcripts, windows, and pointer movement; `web/src/renderer.ts` draws each frame and `web/src/main.ts` handles preview controls.
- `web/scripts/` contains the video export, preview audio, and still review scripts.
- `assets/` contains desktop imagery; `audio/` contains the score and mixing filter; `web/scripts/synthesize-keystrokes.py` synthesizes effects.
- `suno-soundtrack-prompt.txt` contains the soundtrack prompt.
