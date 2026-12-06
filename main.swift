import AppKit
import CoreGraphics
import CoreText
import Foundation
import ImageIO
import UniformTypeIdentifiers

let width = 1920
let height = 1080
let fps = 60
let frameCount = 855

let ink: UInt32 = 0xe3e2df

func shade(_ rgb: UInt32, _ alpha: CGFloat = 1) -> CGColor {
    CGColor(red: CGFloat((rgb >> 16) & 255) / 255,
            green: CGFloat((rgb >> 8) & 255) / 255,
            blue: CGFloat(rgb & 255) / 255, alpha: alpha)
}

func clamp(_ value: Double) -> Double { max(0, min(1, value)) }
func ease(_ value: Double) -> Double { let x = clamp(value); return x * x * (3 - 2 * x) }
func mix(_ a: CGFloat, _ b: CGFloat, _ t: CGFloat) -> CGFloat { a + (b - a) * t }

func box(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect {
    CGRect(x: x, y: y, width: w, height: h)
}

enum TextFace: Hashable { case mono, monoBold, ui, uiBold }

struct TextKey: Hashable {
    let value: String
    let size: CGFloat
    let face: TextFace
    let rgb: UInt32
}

struct StyledText {
    let line: CTLine
    let width: CGFloat
    let ascent: CGFloat
    let descent: CGFloat
}

final class Canvas {
    let space = CGColorSpace(name: CGColorSpace.sRGB)!
    let bytes = UnsafeMutableRawPointer.allocate(byteCount: width * height * 4, alignment: 64)
    let ctx: CGContext
    private var lines: [TextKey: StyledText] = [:]
    private var fonts: [String: NSFont] = [:]

    init() {
        let info = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
        ctx = CGContext(data: bytes, width: width, height: height, bitsPerComponent: 8,
                        bytesPerRow: width * 4, space: space, bitmapInfo: info)!
        ctx.translateBy(x: 0, y: CGFloat(height))
        ctx.scaleBy(x: 1, y: -1)
        ctx.setLineCap(.round)
        ctx.setLineJoin(.round)
        ctx.setAllowsFontSubpixelPositioning(true)
    }

    deinit { bytes.deallocate() }

    func textLine(_ value: String, _ size: CGFloat, _ rgb: UInt32, _ face: TextFace) -> StyledText {
        let key = TextKey(value: value, size: size, face: face, rgb: rgb)
        if let cached = lines[key] { return cached }
        let fontKey = "\(face) \(size)"
        let font: NSFont
        if let cached = fonts[fontKey] { font = cached } else {
            switch face {
            case .mono: font = .monospacedSystemFont(ofSize: size, weight: .regular)
            case .monoBold: font = .monospacedSystemFont(ofSize: size, weight: .semibold)
            case .ui: font = .systemFont(ofSize: size, weight: .medium)
            case .uiBold: font = .systemFont(ofSize: size, weight: .semibold)
            }
            fonts[fontKey] = font
        }
        let attributed = NSAttributedString(string: value, attributes: [
            .font: font, .foregroundColor: NSColor(cgColor: shade(rgb))!
        ])
        let line = CTLineCreateWithAttributedString(attributed)
        var ascent: CGFloat = 0
        var descent: CGFloat = 0
        let advance = CTLineGetTypographicBounds(line, &ascent, &descent, nil)
        let result = StyledText(line: line, width: advance, ascent: ascent, descent: descent)
        if lines.count > 6000 { lines.removeAll(keepingCapacity: true) }
        lines[key] = result
        return result
    }

    func text(_ value: String, _ x: CGFloat, _ centerY: CGFloat, _ size: CGFloat,
              _ rgb: UInt32 = ink, _ face: TextFace = .mono, limit: CGFloat? = nil) {
        guard !value.isEmpty else { return }
        var made = textLine(value, size, rgb, face)
        if let limit, made.width > limit {
            guard limit > size * 1.8 else { return }
            let token = textLine("…", size, rgb, face).line
            guard let truncated = CTLineCreateTruncatedLine(made.line, limit, .end, token) else { return }
            made = StyledText(line: truncated, width: limit, ascent: made.ascent, descent: made.descent)
        }
        ctx.saveGState()
        ctx.translateBy(x: x, y: centerY + (made.ascent - made.descent) / 2)
        ctx.scaleBy(x: 1, y: -1)
        ctx.textMatrix = .identity
        ctx.textPosition = .zero
        CTLineDraw(made.line, ctx)
        ctx.restoreGState()
    }

    func rightText(_ value: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat,
                   _ rgb: UInt32 = ink, _ face: TextFace = .mono) {
        text(value, x - textLine(value, size, rgb, face).width, y, size, rgb, face)
    }

    func centered(_ value: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat,
                  _ rgb: UInt32 = ink, _ face: TextFace = .uiBold) {
        text(value, x - textLine(value, size, rgb, face).width / 2, y, size, rgb, face)
    }

    func fill(_ rect: CGRect, _ color: UInt32, _ alpha: CGFloat = 1) {
        ctx.setFillColor(shade(color, alpha))
        ctx.fill(rect)
    }

    func round(_ rect: CGRect, _ radius: CGFloat, _ color: UInt32, _ alpha: CGFloat = 1) {
        ctx.addPath(CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil))
        ctx.setFillColor(shade(color, alpha))
        ctx.fillPath()
    }

    func border(_ rect: CGRect, _ radius: CGFloat, _ color: UInt32, _ thickness: CGFloat = 1,
                _ alpha: CGFloat = 1) {
        let rect = rect.insetBy(dx: thickness / 2, dy: thickness / 2)
        ctx.addPath(CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil))
        ctx.setStrokeColor(shade(color, alpha))
        ctx.setLineWidth(thickness)
        ctx.strokePath()
    }

    func line(_ points: [CGPoint], _ color: UInt32, _ thickness: CGFloat = 1, _ alpha: CGFloat = 1) {
        guard let first = points.first else { return }
        ctx.beginPath()
        ctx.move(to: first)
        for point in points.dropFirst() { ctx.addLine(to: point) }
        ctx.setStrokeColor(shade(color, alpha))
        ctx.setLineWidth(thickness)
        ctx.strokePath()
    }

    func dot(_ x: CGFloat, _ y: CGFloat, _ radius: CGFloat, _ color: UInt32, _ alpha: CGFloat = 1) {
        ctx.setFillColor(shade(color, alpha))
        ctx.fillEllipse(in: box(x - radius, y - radius, 2 * radius, 2 * radius))
    }

    func clip(_ rect: CGRect, radius: CGFloat, draw: () -> Void) {
        ctx.saveGState()
        ctx.addPath(CGPath(roundedRect: rect, cornerWidth: radius, cornerHeight: radius, transform: nil))
        ctx.clip()
        draw()
        ctx.restoreGState()
    }

    func image(_ image: CGImage, _ destination: CGRect) {
        ctx.saveGState()
        ctx.translateBy(x: destination.minX, y: destination.maxY)
        ctx.scaleBy(x: 1, y: -1)
        ctx.draw(image, in: box(0, 0, destination.width, destination.height))
        ctx.restoreGState()
    }
}

func loadImage(_ name: String) -> CGImage {
    let path = URL(fileURLWithPath: "assets").appendingPathComponent(name)
    guard let source = CGImageSourceCreateWithURL(path as CFURL, nil),
          let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
        fatalError("Missing asset at \(path.path)")
    }
    return image
}

let wallpaper = loadImage("macos-wallpaper.jpg")
let icons = ["finder.png", "notes.png", "code.png", "ghostty.png"].map(loadImage)
let trash = loadImage("trash.png")
let beachballImage = loadImage("beachball.png")
let colors = (background: UInt32(0x1b1d21), bar: UInt32(0x202125), divider: UInt32(0x393b41),
              quiet: UInt32(0x979aa4), soft: UInt32(0xb9bbc1), green: UInt32(0xa8cc98),
              deletion: UInt32(0xe89799), amber: UInt32(0xe4bd83))
let desktop = box(0, 0, CGFloat(width), CGFloat(height))
let separator: CGFloat = 1
let titlebar: CGFloat = 32
let arc: CGFloat = 11.2

struct ShadowKey: Hashable {
    let id: Int
    let active: Bool
}
var shadowCache: [ShadowKey: CGImage] = [:]

func shadow(_ id: Int, active: Bool) -> CGImage {
    let key = ShadowKey(id: id, active: active)
    if let previous = shadowCache[key] { return previous }
    let rect = terminals[id].rect
    let pad: CGFloat = 72
    let context = CGContext(data: nil, width: Int(rect.width + pad * 2), height: Int(rect.height + pad * 2),
                            bitsPerComponent: 8, bytesPerRow: 0,
                            space: CGColorSpace(name: CGColorSpace.sRGB)!,
                            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    context.setShadow(offset: CGSize(width: 0, height: active ? -18 : -10),
                      blur: active ? 31 : 21, color: shade(0x08080b, active ? 0.62 : 0.45))
    context.setFillColor(shade(0x16151b))
    context.addPath(CGPath(roundedRect: box(pad, pad, rect.width, rect.height),
                           cornerWidth: arc, cornerHeight: arc, transform: nil))
    context.fillPath()
    let image = context.makeImage()!
    shadowCache[key] = image
    return image
}

func rowColor(_ tone: Tone, _ accent: UInt32) -> UInt32 {
    switch tone {
    case .dim: colors.quiet
    case .shell, .tool, .ask: accent
    case .add, .ok: colors.green
    case .remove: colors.deletion
    case .warn: colors.amber
    case .plain, .progress: ink
    }
}

func rowsScanned(_ t: Double) -> String {
    let fraction = clamp((floor(t * 9) / 9 - 5.43) / 7.88)
    let current = Int(clamp(fraction + sin(fraction * .pi * 5) * 0.012) * 1_248_000)
    let count = min(18, Int(Double(current) / 1_248_000 * 18))
    let bar = String(repeating: "=", count: count) + String(repeating: " ", count: 18 - count)
    return "[\(bar)]  \(Int(fraction * 100))%"
}

struct Row {
    let content: String
    let tone: Tone
}

func wrapped(_ line: Line, columns: Int, t: Double) -> [Row] {
    let value = switch line.tone {
    case .shell: "❯ " + line.value
    case .ask: "› " + line.value
    case .progress: rowsScanned(t)
    default: line.value
    }
    guard value.count > columns else { return [Row(content: value, tone: line.tone)] }
    var rest = value[...]
    var result: [Row] = []
    while !rest.isEmpty {
        let part = rest.prefix(columns)
        result.append(Row(content: String(part), tone: line.tone))
        rest = rest.dropFirst(part.count)
    }
    return result
}

func pane(_ c: Canvas, _ data: Pane, _ rect: CGRect, active: Bool, primary: Bool,
          split: Bool, t: Double, scroll: Int = 0) {
    let size: CGFloat = primary ? 16.6 : 15.35
    let cell = c.textLine("M", size, ink, .mono).width
    let lineHeight: CGFloat = primary ? 22 : 20.5
    let padX: CGFloat = primary ? 13 : 11
    let padY: CGFloat = 9
    let columns = max(6, Int((rect.width - padX * 2) / cell))
    let maxRows = max(1, Int((rect.height - padY - 4) / lineHeight))
    let editing = data.prompts.first { $0.start <= t && t < $0.end }
    let typed = editing?.typed(t) ?? ""
    let nextOutput = data.lines.first { $0.at > t && (!$0.value.isEmpty || $0.tone == .progress) }
    let shellIsRunning = data.prompts.isEmpty && nextOutput != nil && nextOutput?.tone != .shell
    let prompter = shellIsRunning ? "" : data.input + typed
    let blockCursor = active && !prompter.isEmpty && (editing != nil || t.truncatingRemainder(dividingBy: 1.1) < 0.67)
    var content = data.history(t).flatMap { wrapped($0, columns: columns, t: t) }
    let cursorRows = prompter.isEmpty ? [] : wrapped(Line(t, prompter, .plain), columns: columns, t: t)
    content.append(contentsOf: cursorRows)
    let endIndex = max(0, content.count - scroll)
    let startIndex = max(0, endIndex - maxRows)
    c.clip(rect, radius: 0) {
        for index in startIndex..<endIndex {
            let row = content[index]
            let y = rect.minY + padY + lineHeight * (CGFloat(index - startIndex) + 0.5)
            let x = rect.minX + padX
            if row.tone == .shell || row.tone == .ask, row.content.count > 1,
               row.content.hasPrefix("❯ ") || row.content.hasPrefix("› ") {
                c.text(String(row.content.prefix(1)), x, y, size, data.color, .monoBold)
                c.text(String(row.content.dropFirst(2)), x + 2 * cell, y, size, ink, .mono)
            } else {
                c.text(row.content, x, y, size, rowColor(row.tone, data.color), .mono)
            }
            if blockCursor && index == content.count - 1 {
                c.fill(box(x + cell * CGFloat(row.content.count), y - lineHeight * 0.42,
                           cell, lineHeight * 0.84), 0xd6d3c9, 0.94)
            }
        }
        if split && !active {
            c.fill(rect, colors.background, 0.24)
        }
        if scroll > 0 {
            let b = box(rect.maxX - 6, rect.minY + rect.height * 0.38, 4, max(20, rect.height * 0.22))
            c.round(b, 2, 0xa9abb4, 0.45)
        }
    }
}

func drawTrafficLights(_ c: Canvas, _ r: CGRect, active: Bool) {
    let traffic: [UInt32] = [0xff5f57, 0xfebc2e, 0x28c840]
    for i in traffic.indices {
        let x = r.minX + 17 + CGFloat(i) * 20
        let y = r.minY + titlebar / 2
        c.dot(x, y, 6, active ? traffic[i] : 0x595a60)
        c.border(box(x - 6, y - 6, 12, 12), 6, 0x08090c, 0.7, 0.25)
    }
}


func window(_ c: Canvas, _ id: Int, active: Bool, t: Double) {
    let w = terminals[id]
    let movement = drags.first { $0.window == id }?.offset(at: t) ?? .zero
    let rect = w.rect.offsetBy(dx: movement.width, dy: movement.height)
    let age = t - w.birth
    let animation = w.birth >= 10.38 ? 0.09 : 0.14
    let pop = w.birth >= 0 && age < animation
    let popup = ease(age / animation)
    if pop {
        c.ctx.saveGState()
        c.ctx.setAlpha(0.58 + popup * 0.42)
        c.ctx.beginTransparencyLayer(auxiliaryInfo: nil)
        c.ctx.translateBy(x: rect.midX, y: rect.midY + 6 * (1 - popup))
        c.ctx.scaleBy(x: 0.97 + popup * 0.03, y: 0.97 + popup * 0.03)
        c.ctx.translateBy(x: -rect.midX, y: -rect.midY)
    }
    c.image(shadow(id, active: active), rect.insetBy(dx: -72, dy: -72))
    c.clip(rect, radius: arc) {
        c.fill(rect, colors.background)
        c.fill(box(rect.minX, rect.minY, rect.width, titlebar), colors.bar)
        c.fill(box(rect.minX, rect.minY + titlebar - 1, rect.width, 1), 0x15161b, 0.64)
        drawTrafficLights(c, rect, active: active)
        c.centered(w.title, rect.midX, rect.minY + titlebar / 2, 13.3,
                   active ? 0xe1e1e3 : 0xa0a0a6, .uiBold)
        let body = box(rect.minX, rect.minY + titlebar, rect.width, rect.height - titlebar)
        if (id == 0 && t >= 1.46) || id == 1 {
            let rightShare = id == 0
                ? (0.352 + 0.046 * ease((t - 6.78) / 0.19)) * max(0.21, ease((t - 1.46) / 0.17))
                : 0.36
            let divider = body.minX + body.width * (1 - rightShare)
            let left = box(body.minX, body.minY, divider - body.minX, body.height)
            let right = box(divider + separator, body.minY, body.maxX - divider - separator, body.height)
            let rightFocus = id == 0 && (6.65..<6.80).contains(t)
            let rewind = id == 0 && active && (10.04..<10.14).contains(t) ? 2 : 0
            pane(c, w.panes[0], left, active: active && !rightFocus, primary: true, split: true, t: t, scroll: rewind)
            if id == 0 && t >= 6.57 {
                let mid = right.minY + right.height * 0.54
                pane(c, w.panes[1], box(right.minX, right.minY, right.width, mid - right.minY),
                     active: active && rightFocus, primary: false, split: true, t: t)
                pane(c, w.panes[2], box(right.minX, mid + 1, right.width, right.maxY - mid - 1),
                     active: false, primary: false, split: true, t: t)
                c.fill(box(right.minX, mid, right.width, 1), colors.divider)
            } else {
                pane(c, w.panes[1], right, active: false, primary: false, split: true, t: t)
            }
            c.fill(box(divider, body.minY, 1, body.height), colors.divider)
        } else if id == 2 && t >= 4.68 {
            let mid = body.minY + body.height * 0.68
            let scanFocus = (4.68..<5.18).contains(t) || (12.18..<12.59).contains(t)
            pane(c, w.panes[0], box(body.minX, body.minY, body.width, mid - body.minY),
                 active: active && !scanFocus, primary: true, split: true, t: t)
            pane(c, w.panes[1], box(body.minX, mid + 1, body.width, body.maxY - mid - 1),
                 active: active && scanFocus, primary: false, split: true, t: t)
            c.fill(box(body.minX, mid, body.width, 1), colors.divider)
        } else if id > 2 && w.panes.count == 2 {
            let divider = body.minX + body.width * 0.605
            let left = box(body.minX, body.minY, divider - body.minX, body.height)
            let right = box(divider + 1, body.minY, body.maxX - divider - 1, body.height)
            pane(c, w.panes[0], left, active: active, primary: false, split: true, t: t)
            pane(c, w.panes[1], right, active: false, primary: false, split: true, t: t)
            c.fill(box(divider, body.minY, 1, body.height), colors.divider)
        } else {
            pane(c, w.panes[0], body, active: active, primary: id < 4, split: false, t: t)
        }
    }
    c.border(rect, arc, active ? 0x555457 : 0x414146, 1.1, active ? 0.82 : 0.7)
    if pop {
        c.ctx.endTransparencyLayer()
        c.ctx.restoreGState()
    }
}

func dock(_ c: Canvas) {
    let dock = box(815, 1008, 290, 65)
    c.round(dock.offsetBy(dx: 0, dy: 3), 16, 0x000000, 0.33)
    c.round(dock, 16, 0x39353a, 0.76)
    c.border(dock, 16, 0xefebee, 1, 0.35)
    for (index, icon) in icons.enumerated() {
        let x = dock.minX + 10 + CGFloat(index) * 56
        c.image(icon, box(x, dock.minY + 2, 53, 53))
        if index == 0 || index == 3 { c.dot(x + 26, dock.maxY - 6, 1.7, 0xf5f2ee, 0.94) }
    }
    c.fill(box(dock.maxX - 54, dock.minY + 11, 1, 43), 0xffffff, 0.24)
    c.image(trash, box(dock.maxX - 53, dock.minY + 5, 49, 49))
}

func menuBar(_ c: Canvas) {
    c.fill(box(0, 0, 1920, 27), 0x222026, 0.53)
    c.fill(box(0, 26, 1920, 1), 0x170f17, 0.18)
    c.centered("", 25, 13.5, 17, 0xffffff, .uiBold)
    c.text("Ghostty", 54, 13.5, 14.8, 0xffffff, .uiBold)
    let items: [(String, CGFloat)] = [("File", 132), ("Edit", 173), ("View", 217), ("Window", 270), ("Help", 354)]
    for (item, x) in items { c.text(item, x, 13.5, 14.2, 0xffffff, .ui) }
    let center: CGFloat = 1679
    c.line([CGPoint(x: center - 7, y: 13), CGPoint(x: center - 3, y: 10), CGPoint(x: center, y: 9),
            CGPoint(x: center + 3, y: 10), CGPoint(x: center + 7, y: 13)], 0xffffff, 1.45)
    c.line([CGPoint(x: center - 4, y: 16), CGPoint(x: center, y: 14), CGPoint(x: center + 4, y: 16)], 0xffffff, 1.35)
    c.dot(center, 19, 1.15, 0xffffff)
    c.border(box(1703, 9, 22, 10), 2.6, 0xf4f2f1, 1.15)
    c.round(box(1705, 11, 17, 6), 1.4, 0xffffff)
    c.round(box(1726, 12, 1.7, 4), 0.8, 0xffffff, 0.72)
    for (offset, dot) in [(0.0, 4.0), (6.0, 10.0)] {
        c.round(box(1743, 8 + offset, 14, 4.8), 2.35, 0xffffff, 0.82)
        c.dot(1743 + dot, 10.4 + offset, 1.65, 0x4c4850)
    }
    c.rightText("Sat Dec 5   2:38 PM", 1906, 13.5, 14.4, 0xffffff, .ui)
}

func cursorPoint(at t: Double) -> CGPoint? {
    guard let next = points.firstIndex(where: { $0.at > t }), next > 0 else { return nil }
    let a = points[next - 1]
    let b = points[next]
    let k = ease((t - a.at) / (b.at - a.at))
    if let drag = drags.first(where: { $0.start <= t && t <= $0.end }) {
        let movement = drag.offset(at: t)
        return CGPoint(x: drag.grab.x + movement.width, y: drag.grab.y + movement.height)
    }
    return CGPoint(x: mix(a.point.x, b.point.x, k),
                   y: mix(a.point.y, b.point.y, k) + sin(k * .pi) * min(17, hypot(b.point.x - a.point.x, b.point.y - a.point.y) / 19))
}

func mouse(_ c: Canvas, _ t: Double) {
    guard let p = cursorPoint(at: t) else { return }
    if (6.78..<6.98).contains(t) {
        c.line([CGPoint(x: p.x - 8, y: p.y), CGPoint(x: p.x + 8, y: p.y)], 0xffffff, 3.4)
        c.line([CGPoint(x: p.x - 8, y: p.y), CGPoint(x: p.x + 8, y: p.y)], 0x08080b, 1.6)
        for sign in [-1.0, 1.0] {
            c.line([CGPoint(x: p.x + sign * 4, y: p.y - 4), CGPoint(x: p.x + sign * 8, y: p.y),
                    CGPoint(x: p.x + sign * 4, y: p.y + 4)], 0xffffff, 3)
            c.line([CGPoint(x: p.x + sign * 4, y: p.y - 4), CGPoint(x: p.x + sign * 8, y: p.y),
                    CGPoint(x: p.x + sign * 4, y: p.y + 4)], 0x08080b, 1.5)
        }
        return
    }
    let arrow = CGMutablePath()
    arrow.move(to: p)
    for (x, y) in [(0.2, 18.3), (4.9, 14.2), (8.3, 21.7), (11.5, 20.2), (8.2, 12.9), (15.3, 12.9)] {
        arrow.addLine(to: CGPoint(x: p.x + x, y: p.y + y))
    }
    arrow.closeSubpath()
    c.ctx.saveGState()
    c.ctx.setShadow(offset: CGSize(width: 0, height: -1), blur: 2, color: shade(0x000000, 0.7))
    c.ctx.addPath(arrow)
    c.ctx.setFillColor(shade(0x08080a))
    c.ctx.setStrokeColor(shade(0xfffefe))
    c.ctx.setLineWidth(1.2)
    c.ctx.drawPath(using: .fillStroke)
    c.ctx.restoreGState()
}

let frozenCursorPoint = cursorPoint(at: freezeDesktopAt) ?? points.last!.point

let focusEvents = (raises + terminals.indices.compactMap { id in
    terminals[id].birth >= 0 ? Raise(terminals[id].birth, id) : nil
}).sorted { $0.at < $1.at }

func beachball(_ c: Canvas, _ t: Double, at point: CGPoint) {
    let size: CGFloat = 18
    c.ctx.saveGState()
    c.ctx.translateBy(x: point.x, y: point.y)
    c.ctx.rotate(by: CGFloat(t) * 12.7)
    c.ctx.translateBy(x: -point.x, y: -point.y)
    c.image(beachballImage, box(point.x - size / 2, point.y - size / 2, size, size))
    c.ctx.restoreGState()
}

// The user keeps shaking the mouse after the system stops responding.
func beachballPoint(at t: Double) -> CGPoint {
    let dt = max(0, t - freezeDesktopAt)
    let ramp = ease(dt / 0.10)
    let orbitX = cos(dt * 27.0) * 38
    let orbitY = sin(dt * 27.0) * 29
    let jitterX = sin(dt * 53.0) * 9
    let jitterY = cos(dt * 47.0) * 7
    return CGPoint(x: frozenCursorPoint.x + CGFloat((orbitX + jitterX) * ramp),
                   y: frozenCursorPoint.y + CGFloat((orbitY + jitterY) * ramp))
}

func render(_ c: Canvas, _ timestamp: Double) {
    let t = min(timestamp, freezeDesktopAt)
    c.image(wallpaper, desktop)
    c.fill(desktop, 0x0b0611, 0.13)
    var order = [0]
    for event in focusEvents where event.at <= t {
        order.removeAll { $0 == event.id }
        order.append(event.id)
    }
    let front = order.last ?? 0
    for id in order { window(c, id, active: id == front, t: t) }
    menuBar(c)
    dock(c)
    if timestamp < freezeDesktopAt {
        mouse(c, t)
    }
    if timestamp > fadeOutStartAt {
        let fade = ease((timestamp - fadeOutStartAt) / (fadeOutEndAt - fadeOutStartAt))
        c.fill(desktop, 0x000000, CGFloat(fade))
    }
    if timestamp >= freezeDesktopAt {
        beachball(c, timestamp, at: beachballPoint(at: timestamp))
    }
}

let canvas = Canvas()
let arguments = CommandLine.arguments
if arguments.count >= 4 && arguments[1] == "still" {
    var i = 2
    while i + 1 < arguments.count {
        render(canvas, Double(arguments[i]) ?? 0)
        let url = URL(fileURLWithPath: arguments[i + 1])
        let file = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
        CGImageDestinationAddImage(file, canvas.ctx.makeImage()!, nil)
        guard CGImageDestinationFinalize(file) else { fatalError("Could not write review frame") }
        i += 2
    }
} else {
    let output = FileHandle.standardOutput
    let pixels = Data(bytesNoCopy: canvas.bytes, count: width * height * 4, deallocator: .none)
    for frame in 0..<frameCount {
        autoreleasepool {
            render(canvas, Double(frame) / Double(fps))
            output.write(pixels)
        }
    }
}
