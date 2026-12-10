# SushilCut

**SushilCut** is a zero-dependency, 100% offline **Creative Cutout, VFX & ASCII Video/Photo Studio** built with HTML5 Canvas, procedural WebGL/2D visual effects, and a self-contained `205 KB` Windows desktop executable (`SushilCut.exe`).

![SushilCut Studio Preview](assets/preview.png)

---

## Key Features

### 1. Dual-Side Independent Cutout Engine
- **Two Equal, Independent Sides (`Top / Left` & `Bottom / Right`)**: Load a **Photo**, **Video**, **Solid Color**, or **Angled 2-Color Gradient** on either half—or mix Photo + Video, Video + Video, or Photo + Gradient.
- **Mutual Cutout Punching**: Stamping shapes, ASCII glyphs, text, or lightning arcs on one half punches directly through to reveal the opposite half at the exact matching coordinates.
- **Drag-and-Drop**: Drop photos or videos onto either half of the canvas (`drop on top` / `drop on bottom`).
- **Per-Side Crop & Framing**: Interactive pan + `1×–3×` zoom crop modal for both photos and live playing videos, plus adjustable **Divider Gap**, **Corner Radius**, **Swap Sides**, and **5 Aspect Ratios** (`3:4 1080×1440`, `1:1 1080×1080`, `9:16 1080×1920`, `3:2 1440×960`, `16:9 1920×1080`).

### 2. 54 Custom Vector Cutout Shapes + Live Motion
- **54 Vector Shapes across 6 Categories**: `geo`, `hearts`, `sky & ether`, `nature`, `symbols`, and `cyber`—searchable by name in a live preview grid.
- **4 Stamp Styles**: `mutual cutout`, `outline`, `ether glow cutout`, and `solid sticker`.
- **5 Live Stamp Animations**: `static`, `pulse`, `ether float`, `spin`, and `glitch jitter` (rendered live in previews and exported `.mp4` videos).

### 3. Procedural Ether & Lightning VFX
- **Midpoint-Displacement Lightning Generator**: Recursive perpendicular displacement with branching electric sub-arcs, neon plasma glow + white-hot core or **cutout arc** mode.
  - **Strike Lightning** button, interactive **Lightning Brush** (click or drag bolts across the canvas), and **Auto Storm** live flicker mode.
- **Ether & Aurora Field**: Real-time animated `aurora ribbons`, `nebula wisps`, `ether stardust`, and `prism halo` with selectable blend modes (`screen`, `lighter`, `overlay`), flow speed, and dual colors.

### 4. Text Cutouts, ASCII Codes & Live ASCII-fy
- **Text Layers**: Add `mutual cutout`, `neon glow`, or `solid` text in 5 font styles (`bold sans`, `mono code`, `editorial serif`, `outline stencil`, `italic script`), drag to reposition (`move text`), rotate, resize, and manage layers.
- **ASCII / Unicode Code Stamps**: Enter any decimal or hex code point (e.g., `65`, `9733`, `0x26A1`, `U+2605`) or pick from the 60-glyph bank to stamp or sprinkle characters as cutouts.
- **ASCII Pattern Generator**: Overlay or punch tiled ASCII art masks (`binary matrix`, `shade blocks`, `circuit box`, `crosshatch`, `waves`, `starfield`, `diagonal`, or custom strings).

### 5. Real-Time Creative Filters & Color Grading
- **Per-Side Creative Filters**: `Live ASCII-fy` (Rec. 709 luminance ramp), `Pixelate Mosaic`, `Halftone Dots`, `Duotone`, `Glitch Slices`, and `VHS Scanlines`—working in real time on both photos and playing videos.
- **Color Grading**: Per-side `Brightness`, `Contrast`, `Saturation`, `Hue Shift`, and `Blur`.

### 6. Studio Themes & Full-Resolution Offline Export
- **5 Built-in Studio Themes**: `Obsidian Neon`, `Cyber Terminal`, `Aurora Glass`, `Sunset Vapor`, and `Editorial Light`.
- **Client-Side Export**: Exports full-resolution `.png` images and `.mp4` / `.webm` videos (with multi-track `AudioContext` audio mixing when both sides have unmuted video) completely offline via `MediaRecorder` + `canvas.captureStream(30)`.
- **Full History**: Multi-step `Undo` / `Redo` (`Ctrl+Z` / `Ctrl+Y`).

---

## Quick Start

### Option A: Run Offline on Windows (`SushilCut.exe`)
Double-click **`SushilCut.exe`**—zero installation, zero internet connection, and zero external runtimes required.

`SushilCut.exe` embeds all studio assets inside a `205 KB` single-file binary, starts a private `127.0.0.1` loopback server on an ephemeral port, opens a dedicated standalone desktop window, and exits cleanly when closed.

### Option B: Run in Any Browser
Serve the directory with any local static server (for example, Python):
```bash
python -m http.server 8123
```
Then open `http://localhost:8123`.

### Option C: Rebuild `SushilCut.exe` from Source (Windows)
Requires only the built-in Windows `.NET Framework 4` C# compiler (`csc.exe`):
```powershell
.\build.ps1
```

---

## Project Architecture

```text
cutout-studio/
├── index.html          # Studio shell, tabbed inspector, tool ribbon & modals
├── styles.css          # 5 UI themes, responsive layout & grid controls
├── shapes.js           # 54 vector cutout paths + 60 ASCII/Unicode glyphs
├── fx.js               # Midpoint-displacement lightning, ether fields, ASCII-fy & pixel filters
├── app.js              # Dual-buffer renderer, text/pointer engine, undo/redo, crop & export
├── favicon.ico         # Multi-resolution application icon
├── build.ps1           # One-command Windows .exe compiler script
├── SushilCut.exe       # Standalone offline Windows desktop app
└── launcher/
    └── Program.cs      # Embedded-resource C# HTTP loopback server & desktop window host
```

---

## License

Released under the [MIT License](LICENSE).

