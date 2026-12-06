<div align="center">

# 🌸 Four-Seasons AI Input

[简体中文](./README.md) | **English** | [日本語](./README.ja.md)

A lightweight, zero-dependency **Four-Seasons dynamic canvas engine** for AI chat input boxes — seamlessly mountable into the **Antigravity** desktop app or any web chat interface.

[![License: MIT](https://img.shields.io/badge/License-MIT-a3e635.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-38bdf8.svg)](https://jianghuihu.github.io/four-seasons-input/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646cff.svg)](https://vitejs.dev/)

<br />

![Four-Seasons AI Input Demo](./docs/four-seasons-demo.gif)

</div>

---

## ✨ Features

- **Four Procedural Canvas Themes (Zero External Image Assets)**:
  - 🌸 **Spring · Bloom**: Drifting cherry petals & tender leaves, swaying grass blades & blossoms on the top edge, vine & dewdrop rim texture
  - 🌧️ **Summer · Rain**: Slanted rainfall & distant lightning flashes, top-edge water ripples & splashes, condensation streaks & droplets
  - 🍁 **Autumn · Leaves**: Falling maple, ginkgo & willow leaves, balanced leaf pile on the top edge with gentle auto-breeze cleanup, skeletal leaf veins
  - ❄️ **Winter · Frost**: Snowfall, real-time accumulating snowdrift & icicles along the top edge, crystalline frost rim texture
- **Floating Control Panel (Shadow DOM Isolated)**:
  - Compact glassmorphism pill in the bottom-right corner — **click to expand/collapse, drag anywhere to reposition (auto-saved)**
  - Built-in **Chinese / English / Japanese** UI language switcher
  - Real-time sliders for **Particle Density, Wind Speed, Edge Texture Opacity, Fall Height (up to 1080px)**, plus Reset Top Edge, Simulate AI Thinking, Pause/Resume, and Reset Defaults
  - All preferences persist automatically in `localStorage` across restarts
  - Global shortcut `Ctrl + Alt + S` to cycle through seasons
- **Tailored for Antigravity Desktop**:
  - Automatically tracks the active chat composer across conversation switches & window resizes
  - Uses `evenodd` clipping to keep the input interior completely clear — **never obscures text or blocks pointer events**
  - Built-in **Hide Native Snow (`hidesnow`)** toggle to prevent overlap with Antigravity's built-in December snow effect
  - Coexists cleanly with `Antigravity2-cn` localization; uninstalling only removes the Four-Seasons block

---

## 🚀 Install into Antigravity

### Option 1: Ready-to-Use GitHub Release (No Build Required)
1. Download and extract the latest ZIP from **Releases** (requires [Node.js](https://nodejs.org/)).
2. **Fully quit** Antigravity (including the system tray icon).
3. **Windows**: double-click `安装到Antigravity.bat`; **macOS**: double-click `安装到Antigravity.command`.
4. Relaunch Antigravity — the floating season pill will appear in the bottom-right corner.

### Option 2: Build from Source
```bash
git clone https://github.com/JianghuiHu/four-seasons-input.git
cd four-seasons-input
npm install
npm run build:bundle

# Fully quit Antigravity first, then run:
npm run patch:install
```

### Uninstall & Safe Rollback
- **Remove effects only (keeps localization intact)**: Quit Antigravity and run `从Antigravity卸载.bat` (Windows) / `从Antigravity卸载.command` (macOS), or `npm run patch:uninstall`.
- **Check patch status**: `npm run patch:status`.
- **Restore backup**: A backup `app.asar.fourseasons.bak` is created automatically on first install (never overwrites `app.asar.bak`). Restore via:
  ```bash
  node scripts/antigravity-patch.mjs uninstall --restore-backup
  ```

> **Note**: Official Antigravity auto-updates overwrite `app.asar`. Simply quit Antigravity and re-run the install script to re-apply.

---

## 💻 Local Development & Web Usage

```bash
# Start interactive playground
npm run dev

# Type check
npm run typecheck

# Build standalone IIFE bundle -> dist/four-seasons-inject.iife.js
npm run build:bundle

# Build static playground for GitHub Pages -> dist-playground/
npm run build:playground
```

### Embed in Any Web Page
Load `dist/four-seasons-inject.iife.js` directly to auto-mount, or import the ES module:

```ts
import { mountAntigravity } from './dist/four-seasons.es.js';

const ctrl = mountAntigravity({
  season: 'auto',      // 'spring' | 'summer' | 'autumn' | 'winter' | 'auto'
  densityScale: 1.0,
  baseWind: 0.3,
  textureOpacity: 0.78,
  fallHeight: 280,
  showControls: true,
});

ctrl?.setSeason('autumn');
ctrl?.setThinking(true);
```

You can also control it from Antigravity's DevTools Console (`Ctrl + Shift + I`):
```js
__FOUR_SEASONS_CTRL__.setSeason('spring') // 'spring' | 'summer' | 'autumn' | 'winter'
```

---

## ⚠️ Disclaimer
This is an independent open-source visual enhancement that patches `dist/preload.js` inside Antigravity's local `app.asar`. It is not affiliated with Google or the Antigravity team. A backup is created automatically before patching.

## 📄 License
[MIT](./LICENSE)
