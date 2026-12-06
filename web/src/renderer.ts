import { scene, type Pane, type Rect } from "./scene";

export function createFrameRenderer(
  c: CanvasRenderingContext2D,
  imgs: Record<string, HTMLImageElement>,
) {
  const colorHex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const ease = (n: number) => {
    const x = clamp(n);
    return x * x * (3 - 2 * x);
  };
  function drawRect(r: Rect, color: string, alpha = 1, radius = 0) {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(...r, radius);
    c.fill();
    c.restore();
  }
  function drawText(
    s: string,
    x: number,
    y: number,
    size: number,
    color: string,
    mono = false,
    bold = false,
    align: CanvasTextAlign = "left",
  ) {
    c.font = `${bold ? "600" : "400"} ${size}px ${mono ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "-apple-system, BlinkMacSystemFont, sans-serif"}`;
    c.fillStyle = color;
    c.textBaseline = "middle";
    c.textAlign = align;
    c.fillText(s, x, y);
  }
  function rowColor(tone: string, accent: number): string {
    switch (tone) {
      case "dim":
        return "#979aa4";
      case "shell":
      case "tool":
      case "ask":
        return colorHex(accent);
      case "add":
      case "ok":
        return "#a8cc98";
      case "remove":
        return "#e89799";
      case "warn":
        return "#e4bd83";
      default:
        return "#e3e2df";
    }
  }
  function drawPane(
    pane: Pane,
    rect: Rect,
    active: boolean,
    primary: boolean,
    split: boolean,
    time: number,
  ) {
    const [x, y, w, h] = rect;
    const size = primary ? 16.6 : 15.35,
      lineHeight = primary ? 22 : 20.5,
      padding = primary ? 13 : 11;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.font = `${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    const cellWidth = c.measureText("M").width,
      columns = Math.max(6, Math.floor((w - 2 * padding) / cellWidth)),
      maxRows = Math.max(1, Math.floor((h - 13) / lineHeight));
    const history = [
      ...pane.lines.filter((l) => l.at <= time),
      ...pane.prompts
        .filter((q) => q.end <= time)
        .map((q) => ({ at: q.end, value: q.value, tone: "ask" })),
    ].sort((a, b) => a.at - b.at);
    const activePrompt = pane.prompts.find(
      (q) => q.start <= time && time < q.end,
    );
    const typed = activePrompt
      ? activePrompt.value.slice(
          0,
          Math.max(
            0,
            Math.floor(
              clamp(
                (time - activePrompt.start) /
                  (activePrompt.ready - activePrompt.start),
              ) * activePrompt.value.length,
            ),
          ),
        )
      : "";
    const nextLine = pane.lines.find(
      (l) => l.at > time && (l.value !== "" || l.tone === "progress"),
    );
    const shellRunning =
      !pane.prompts.length && nextLine && nextLine.tone !== "shell";
    const promptText = shellRunning ? "" : pane.input + typed;
    const rows: { value: string; tone: string }[] = [];
    for (const line of history) {
      let content = line.value;
      if (line.tone === "shell") content = "❯ " + line.value;
      if (line.tone === "ask") content = "› " + line.value;
      if (line.tone === "progress") {
        const fraction = clamp((time - 5.43) / 7.88);
        const bar = "=".repeat(Math.floor(fraction * 18)).padEnd(18, " ");
        content = `[${bar}]  ${Math.floor(fraction * 100)}%`;
      }
      const chars = Array.from(content);
      if (!chars.length) rows.push({ value: "", tone: line.tone });
      while (chars.length)
        rows.push({
          value: chars.splice(0, columns).join(""),
          tone: line.tone,
        });
    }
    if (promptText) rows.push({ value: promptText, tone: "plain" });
    const visibleRows = rows.slice(-maxRows);
    visibleRows.forEach((row, i) => {
      const color = rowColor(row.tone, pane.color);
      const rowY = y + 9 + lineHeight * (i + 0.5);
      if (["shell", "ask"].includes(row.tone) && row.value.length > 2) {
        drawText(
          row.value.slice(0, 1),
          x + padding,
          rowY,
          size,
          color,
          true,
          true,
        );
        drawText(
          row.value.slice(2),
          x + padding + 2 * cellWidth,
          rowY,
          size,
          "#e3e2df",
          true,
        );
      } else drawText(row.value, x + padding, rowY, size, color, true);
      if (
        active &&
        promptText &&
        i === visibleRows.length - 1 &&
        (activePrompt || time % 1.1 < 0.67)
      )
        drawRect(
          [
            x + padding + cellWidth * Array.from(row.value).length,
            rowY - lineHeight * 0.42,
            cellWidth,
            lineHeight * 0.84,
          ],
          "#d6d3c9",
        );
    });
    if (split && !active) drawRect(rect, "#1b1d21", 0.24);
    c.restore();
  }
  function drawWindow(id: number, t: number, active: boolean) {
    const item = scene.terminals[id];
    let [x, y, w, h] = item.rect;
    const drag = scene.drags.find((d) => d.window === id);
    if (drag) {
      const k = ease((t - drag.start) / (drag.end - drag.start));
      x += drag.delta[0] * k;
      y += drag.delta[1] * k;
    }
    const age = t - item.birth,
      pop = item.birth >= 0 && age < (item.birth >= 10.38 ? 0.09 : 0.14);
    c.save();
    if (pop) {
      const k = ease(age / (item.birth >= 10.38 ? 0.09 : 0.14));
      c.globalAlpha = 0.58 + k * 0.42;
      c.translate(x + w / 2, y + h / 2 + 6 * (1 - k));
      c.scale(0.97 + k * 0.03, 0.97 + k * 0.03);
      c.translate(-(x + w / 2), -(y + h / 2));
    }
    c.shadowColor = "rgba(0,0,0,.55)";
    c.shadowBlur = active ? 32 : 24;
    c.shadowOffsetY = 8;
    drawRect([x, y, w, h], "#1b1d21", 1, 11);
    c.shadowColor = "transparent";
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, 11);
    c.clip();
    drawRect([x, y, w, h], "#1b1d21");
    drawRect([x, y, w, 32], "#202125");
    drawRect([x, y + 31, w, 1], "#15161b", 0.64);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => {
      c.fillStyle = active ? color : "#595a60";
      c.beginPath();
      c.arc(x + 17 + i * 20, y + 16, 6, 0, Math.PI * 2);
      c.fill();
    });
    drawText(
      item.title,
      x + w / 2,
      y + 16,
      13.3,
      active ? "#e1e1e3" : "#a0a0a6",
      false,
      true,
      "center",
    );
    const body: Rect = [x, y + 32, w, h - 32];
    const [bx, by, bw, bh] = body;
    if ((id === 0 && t >= 1.46) || id === 1) {
      const share =
        id === 0
          ? (0.352 + 0.046 * ease((t - 6.78) / 0.19)) *
            Math.max(0.21, ease((t - 1.46) / 0.17))
          : 0.36;
      const div = bx + bw * (1 - share),
        rw = bx + bw - div - 1;
      drawPane(item.panes[0], [bx, by, div - bx, bh], active, true, true, t);
      if (id === 0 && t >= 6.57) {
        const mid = by + bh * 0.54;
        drawPane(
          item.panes[1],
          [div + 1, by, rw, mid - by],
          false,
          false,
          true,
          t,
        );
        drawPane(
          item.panes[2],
          [div + 1, mid + 1, rw, by + bh - mid - 1],
          false,
          false,
          true,
          t,
        );
        drawRect([div + 1, mid, rw, 1], "#393b41");
      } else
        drawPane(item.panes[1], [div + 1, by, rw, bh], false, false, true, t);
      drawRect([div, by, 1, bh], "#393b41");
    } else if (id === 2 && t >= 4.68) {
      const mid = by + bh * 0.68;
      drawPane(item.panes[0], [bx, by, bw, mid - by], active, true, true, t);
      drawPane(
        item.panes[1],
        [bx, mid + 1, bw, by + bh - mid - 1],
        false,
        false,
        true,
        t,
      );
      drawRect([bx, mid, bw, 1], "#393b41");
    } else if (id > 2 && item.panes.length === 2) {
      const div = bx + bw * 0.605;
      drawPane(item.panes[0], [bx, by, div - bx, bh], active, false, true, t);
      drawPane(
        item.panes[1],
        [div + 1, by, bx + bw - div - 1, bh],
        false,
        false,
        true,
        t,
      );
      drawRect([div, by, 1, bh], "#393b41");
    } else drawPane(item.panes[0], body, active, id < 4, false, t);
    c.restore();
    c.strokeStyle = active ? "#555457" : "#414146";
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 11);
    c.stroke();
    c.restore();
  }
  function cursorPosition(t: number): [number, number] {
    const i = scene.points.findIndex((p) => p.at > t);
    if (i <= 0) return [421, 447];
    const a = scene.points[i - 1],
      b = scene.points[i],
      k = ease((t - a.at) / (b.at - a.at));
    const d = scene.drags.find((d) => d.start <= t && t <= d.end);
    if (d) {
      const p = ease((t - d.start) / (d.end - d.start));
      return [d.grab[0] + d.delta[0] * p, d.grab[1] + d.delta[1] * p];
    }
    return [
      a.x + (b.x - a.x) * k,
      a.y +
        (b.y - a.y) * k +
        Math.sin(k * Math.PI) *
          Math.min(17, Math.hypot(b.x - a.x, b.y - a.y) / 19),
    ];
  }
  function drawStatusIcons() {
    c.save();
    c.strokeStyle = "rgba(255,255,255,.93)";
    c.fillStyle = "rgba(255,255,255,.93)";
    c.lineWidth = 1.45;
    c.lineCap = "round";
    c.lineJoin = "round";
    // Bluetooth: the familiar angular rune.
    c.beginPath();
    c.moveTo(1643, 5);
    c.lineTo(1643, 22);
    c.lineTo(1649, 17);
    c.lineTo(1638, 8);
    c.moveTo(1638, 19);
    c.lineTo(1649, 9);
    c.lineTo(1643, 5);
    c.stroke();
    // Wi-Fi: three nested arcs and a dot.
    c.beginPath();
    c.arc(1679, 20, 12, Math.PI * 1.24, Math.PI * 1.76);
    c.stroke();
    c.beginPath();
    c.arc(1679, 20, 8, Math.PI * 1.24, Math.PI * 1.76);
    c.stroke();
    c.beginPath();
    c.arc(1679, 20, 4, Math.PI * 1.24, Math.PI * 1.76);
    c.stroke();
    c.beginPath();
    c.arc(1679, 20, 1.05, 0, 2 * Math.PI);
    c.fill();
    // Battery outline, fill, and positive terminal.
    c.beginPath();
    c.roundRect(1703, 8.5, 22, 10, 2.4);
    c.stroke();
    drawRect([1705, 10.5, 17, 6], "#fff", 0.93, 1.2);
    drawRect([1726, 11.5, 1.6, 4], "#fff", 0.8, 0.8);
    // Control Center's pair of toggle switches.
    drawRect([1743, 8, 14, 4.8], "#fff", 0.85, 2.4);
    drawRect([1743, 14, 14, 4.8], "#fff", 0.85, 2.4);
    c.fillStyle = "#4c4850";
    c.beginPath();
    c.arc(1747, 10.4, 1.55, 0, 2 * Math.PI);
    c.fill();
    c.beginPath();
    c.arc(1753, 16.4, 1.55, 0, 2 * Math.PI);
    c.fill();
    c.restore();
  }
  function render(timestamp: number) {
    const t = Math.min(timestamp, 13.2);
    c.drawImage(imgs["macos-wallpaper.jpg"], 0, 0, 1920, 1080);
    drawRect([0, 0, 1920, 1080], "#0b0611", 0.13);
    const events = [
      ...scene.raises,
      ...scene.terminals.flatMap((w, id) =>
        w.birth >= 0 ? [{ at: w.birth, id }] : [],
      ),
    ].sort((a, b) => a.at - b.at);
    const order = [0];
    for (const event of events) {
      if (event.at > t) break;
      const i = order.indexOf(event.id);
      if (i >= 0) order.splice(i, 1);
      order.push(event.id);
    }
    order.forEach((id, i) => drawWindow(id, t, i === order.length - 1));
    drawRect([0, 0, 1920, 27], "#222026", 0.53);
    drawText("", 25, 13.5, 17, "#fff", false, true, "center");
    drawText("Ghostty", 54, 13.5, 14.8, "#fff", false, true);
    [
      ["File", 132],
      ["Edit", 173],
      ["View", 217],
      ["Window", 270],
      ["Help", 354],
    ].forEach(([s, x]) => drawText(String(s), Number(x), 13.5, 14.2, "#fff"));
    drawStatusIcons();
    drawText(
      "Sat Dec 5   2:38 PM",
      1906,
      13.5,
      14.4,
      "#fff",
      false,
      false,
      "right",
    );
    drawRect([815, 1008, 290, 65], "#39353a", 0.76, 16);
    ["finder.png", "notes.png", "code.png", "ghostty.png", "trash.png"].forEach(
      (name, i) => c.drawImage(imgs[name], 825 + i * 56, 1010, 53, 53),
    );
    if (timestamp < 13.2) {
      const [x, y] = cursorPosition(t);
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0.2, 18.3);
      c.lineTo(4.9, 14.2);
      c.lineTo(8.3, 21.7);
      c.lineTo(11.5, 20.2);
      c.lineTo(8.2, 12.9);
      c.lineTo(15.3, 12.9);
      c.closePath();
      c.fillStyle = "#08080a";
      c.strokeStyle = "white";
      c.lineWidth = 1.2;
      c.fill();
      c.stroke();
      c.restore();
    }
    if (timestamp > 13.6)
      drawRect([0, 0, 1920, 1080], "#000", ease((timestamp - 13.6) / 0.55));
    if (timestamp >= 13.2) {
      const [fx, fy] = cursorPosition(13.2),
        dt = timestamp - 13.2,
        r = ease(dt / 0.1),
        x = fx + (Math.cos(dt * 27) * 38 + Math.sin(dt * 53) * 9) * r,
        y = fy + (Math.sin(dt * 27) * 29 + Math.cos(dt * 47) * 7) * r;
      c.save();
      c.translate(x, y);
      c.rotate(timestamp * 12.7);
      c.drawImage(imgs["beachball.png"], -9, -9, 18, 18);
      c.restore();
    }
  }

  return render;
}
