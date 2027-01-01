# AGENTS.md — Asteroids

## Run

```bash
npx serve .       # local dev server, visit http://localhost:3000
```

Or open `index.html` directly in a browser.

## Architecture

Single-file game: `game.js`. No build step, no dependencies.

- `Ship`, `Asteroid`, `Bullet`, `Particle`, `PowerUp`, `TriplePowerUp`, `ShieldPowerUp` — ES6 classes in `game.js`
- Global state (`ship`, `bullets`, `asteroids`, `particles`, `powerUp`, `triplePowerUp`, `shieldPowerUp`, `score`, `lives`, `level`, `state`)
- Canvas is 800×600, hard-coded via `W`/`H` constants
- Game loop: `requestAnimationFrame` → `update(dt)` → `draw()`

## Skins System

The ship's appearance can be customized via **color + shape** combos. Persisted in `localStorage`.

| Component | Details |
|-----------|---------|
| **Colors** (`SKIN_COLORS`) | 8 entries: white, cyan, red, green, purple, orange, gold, pink — each with `{ name, base, glow, thrust }` |
| **Shapes** (`SHAPES`) | 5 silhouettes: `classic`, `delta`, `arrowhead`, `stealth`, `xwing` |
| **Persistent state** | `skinColor` / `skinShape` read from localStorage on init; default `'white'` / `'classic'` |

Key functions (called from `Ship.draw()`):
- `drawShipSilhouette()` — draws the active shape with current color + pulsing glow
- `drawShipThrust(skin)` — draws thrust flame, color varies by skin, length varies by shape

UI: 🎨 button in HUD opens overlay panel → palette of colors + gallery of shapes. Click applies immediately.

## References

- [docs/overview.md](docs/overview.md) — Vista completa del proyecto, entidades, mecánicas y constantes clave.

## Constraints

- `'use strict';` at top of `game.js` — keep it that way
- All game logic is in one file; resist the urge to split unless asked
- Toroidal wrapping via `wrap(v, max)`, not edge-clamping
