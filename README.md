# Sugar Island Adventure

A 3D platformer that runs in the browser. Explore the island, jump across the course, collect all 8 stars and reach the golden gate.

**Play it live:** [https://sugarisland.vercel.app/]

<!-- Add a screenshot or GIF here: ![Sugar Island Adventure](screenshot.png) -->

## How to play

- Collect all **8 stars** (the counter at the top left tracks them).
- Pass the **checkpoints** along the way.
- Reach the **golden gate** to finish the level.
- Fell off? Press **R** (or the Restart button) to start over.

## Controls

| Action | Keys |
| --- | --- |
| Move | `W` `A` `S` `D` or arrow keys |
| Jump | `Space` |
| Walk (slower) | `Shift` |
| Rotate camera | Drag with the mouse, or `Q` / `E` |
| Restart | `R` |

Keyboard and mouse only. There are no touch controls yet, so use a desktop browser.

## Features

- 3D world rendered with WebGL, with soft shadows and a rotatable camera
- Checkpoints and a level-complete screen with a "Play again" button
- Sound effects generated in code with the Web Audio API
- Light and dark interface that follows your system theme
- No external assets: textures are drawn in code on a canvas

## Tech

- HTML, CSS and JavaScript in a single `index.html` (about 21 KB)
- [Three.js](https://threejs.org/) r128, loaded from the cdnjs CDN
- Web Audio API for sound
- Hosted on GitHub Pages

## Run locally

No install or build step.

1. Clone the repository:
   ```bash
   git clone https://github.com/bhuvana-g-dev/bhuvana-g-dev.github.io.git
   cd bhuvana-g-dev.github.io
   ```
2. Open `index.html` in your browser. An internet connection is needed to load Three.js from the CDN.

## Project structure

```
.
├── index.html   # the whole game: markup, styles and code
└── README.md
```

## Author

Built by **Bhuvaneshwari G**.
- GitHub: [@bhuvana-g-dev](https://github.com/bhuvana-g-dev)
- Portfolio: https://bhuvana.dev


