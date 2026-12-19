# Sugar Island Adventure

A 100-level 3D browser platformer built with Three.js. Explore 10 themed pastel worlds as Mili, leap across turning courses, vertical climbs, and star branches, unlock outfits, and reach the golden gate on desktop, mobile, or gamepad.

**Play it live:** https://sugarisland.vercel.app/  
**Repository:** https://github.com/bhuvana-g-dev/Sugar-Island-Adventure

## How to play

- Open **🗺 Map** to browse all **10 worlds × 10 levels** (100 levels total) or play the **🌞 Daily Challenge**.
- Collect **stars** along the main course and optional side branches, pass **checkpoints**, and enter the **golden gate** within par time for up to **3★**.
- Repeated falls unlock an optional **🛡 Assist** toggle that slows movers and hazards.
- Jump directly to any level for testing with `?level=N` and toggle the FPS counter with `?fps=1`.

## Controls

| Action | Desktop | Mobile / Touch | Gamepad |
| --- | --- | --- | --- |
| Move | `W` `A` `S` `D` or arrow keys | Drag the left virtual joystick | Left stick |
| Jump / Double Jump | `Space` | Tap **▲ JUMP** | Button A / South |
| Walk (slower) | `Shift` | Tilt joystick partway | Partial stick tilt |
| Rotate camera | Drag mouse, or `Q` / `E` | Drag anywhere on screen | Right stick |
| Restart level | `R` or **Restart** button | Tap **Restart** button | — |

## Worlds & Mechanics

10 themed worlds (10 levels each, ending in a hand-designed Boss/Gauntlet level):

1. **Sugar Meadow** (L1–10): Walk, jump, checkpoints, tutorial levels
2. **Candy Beach** (L11–20): Moving platforms, bouncy mushrooms
3. **Jelly Lagoon** (L21–30): Crumbling pads, rotating candy bars
4. **Cloud Kingdom** (L31–40): Wind zones, timed platforms, unlocks **Double Jump**
5. **Crystal Caves** (L41–50): Double-jump courses, crystal keys & gates
6. **Lava Cake Volcano** (L51–60): Frosting cannons, conveyor belts
7. **Ice Cream Glacier** (L61–70): Slippery ice floors, **Wall Slide**
8. **Neon Night Island** (L71–80): Multi-mechanic neon gauntlets
9. **Storm Skies** (L81–90): High-tempo wind, timed & cannon runs
10. **Rainbow Citadel** (L91–100): Final tight-timing gauntlets & Level 100 Finale

## Features

- Modular ES-module architecture (`engine`, `world`, `levels`, `ui`, `audio`, `save`) with `InstancedMesh` batching and full resource `dispose()` between levels
- Headless physics-bot level validator (`scripts/validate-levels.mjs`) that verifies reachability, jump-reach limits, safe timing windows (`>= 0.8s`), and every mechanic across all 100 levels
- Winding-path world map with 1–3★ ratings, Mili outfits unlocked by stars, settings (mute, reduced motion, sensitivity, FPS), and `localStorage` persistence
- Procedural Web Audio sound effects and system-matched light/dark UI

## Tech

- Vanilla HTML, CSS, and ES Modules (no build step)
- [Three.js](https://threejs.org/) r128
- Web Audio API & `localStorage`

## Run locally

Because the modular code uses native ES module imports (`type="module"`), browsers block opening `index.html` over `file://`. Serve the repository over a local HTTP server instead:

1. Clone the repository:
   ```bash
   git clone https://github.com/bhuvana-g-dev/Sugar-Island-Adventure.git
   cd Sugar-Island-Adventure
   ```
2. Start the included Node static server (Node 18+):
   ```bash
   node scripts/serve.mjs
   ```
3. Open `http://127.0.0.1:4173/` in your browser (or `http://127.0.0.1:4173/?level=30&fps=1`).

### Validate all 100 levels

Run the headless physics validator to check every level and mechanic:

```bash
node scripts/validate-levels.mjs
```

## Project structure

```text
.
├── index.html                  # App shell, HUD, map/modals, SEO meta & module entry
├── styles/main.css             # Pastel light/dark UI, map, and touch controls
├── scripts/
│   ├── serve.mjs               # Zero-dependency local HTTP dev server
│   └── validate-levels.mjs     # Headless physics-bot validator for all 100 levels
└── src/
    ├── main.js                 # Loop, level lifecycle, adaptive quality, FPS monitor
    ├── audio/sound.js          # Web Audio SFX & per-world chimes
    ├── engine/                 # physics.js, camera.js, input.js
    ├── levels/                 # handbuilt.js, generator.js, index.js, validator.js
    ├── save/storage.js         # localStorage progress, stars, outfits & settings
    ├── ui/                     # hud.js, screens.js (winding-path world map & modals)
    └── world/                  # themes.js, materials.js, player.js, builder.js
```

## Author

Built by **Bhuvaneshwari G**.
- GitHub: [@bhuvana-g-dev](https://github.com/bhuvana-g-dev)
- Portfolio: https://bhuvana.dev
