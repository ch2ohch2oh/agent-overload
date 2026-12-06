# Agent Overload

A staged macOS desktop film in which Ghostty agent windows multiply until the desktop crashes. The renderer produces a 14.25-second film. Rendered videos and review frames are generated locally and are not tracked in Git.

![Agent Overload: a crowded macOS desktop with terminals working on different projects](docs/screenshot.png)

## How the film is rendered

```mermaid
flowchart LR
    S["Scene.swift<br/>timeline data"] --> R["render(t)"]
    M["main.swift<br/>frame loop + drawing code"] --> R
    R --> C["Core Graphics<br/>1920x1080 BGRA canvas"]
    C -->|"one raw frame"| F["ffmpeg stdin"]
    F --> V["H.264 MP4"]
```

## Rebuild

Requires macOS, Swift, Python 3, and FFmpeg with libx264. The output path must not already exist.

```sh
just build exports/scored.mp4           # score and synthesized keystrokes
just build --silent exports/silent.mp4  # no audio
```

Without arguments, the script writes `exports/agent-overload.mp4`. It builds in a temporary directory and cleans up afterward. You can also run `./rebuild.sh` directly. The `just` commands require `just`.

## Review

Render eight stills directly from the current scene and create an HTML review page:

```sh
just review-stills
```

Open `review/stills/index.html` to compare the frames. To extract seven evenly spaced frames from a rendered video instead, run `just review path/to/video.mp4` (requires FFmpeg and FFprobe).

## Project files

- `Scene.swift` defines the timeline, transcripts, windows, and pointer movement; `main.swift` renders frames.
- `assets/` contains desktop imagery; `audio/` contains the score and mixing filter; `sound.py` synthesizes effects.
- `suno-soundtrack-prompt.txt` contains the soundtrack prompt.
