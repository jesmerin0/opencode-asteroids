# AGENTS.md — Asteroids

## Run

```bash
npx serve .       # local dev server, visit http://localhost:3000
```

Or open `index.html` directly in a browser.

## Architecture

Single-file game: `game.js` (~687 lines). No build step, no dependencies.

- `Ship`, `Asteroid`, `Bullet`, `Particle`, `PowerUp`, `TriplePowerUp` — ES6 classes in `game.js`
- Global state (`ship`, `bullets`, `asteroids`, `particles`, `powerUp`, `triplePowerUp`, `score`, `lives`, `level`, `state`)
- Canvas is 800×600, hard-coded via `W`/`H` constants
- Game loop: `requestAnimationFrame` → `update(dt)` → `draw()`

## References

- [docs/overview.md](docs/overview.md) — Vista completa del proyecto, entidades, mecánicas y constantes clave.

## Constraints

- `'use strict';` at top of `game.js` — keep it that way
- All game logic is in one file; resist the urge to split unless asked
- Toroidal wrapping via `wrap(v, max)`, not edge-clamping
