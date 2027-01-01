# Asteroids — Overview del Proyecto

## Estructura del repositorio

```
03-asteroids/
├── index.html        # Página principal con canvas y estilos inline
├── game.js           # Lógica completa del juego (~687 líneas)
├── favicon.svg       # Icono: nave + asteroide estilizado
├── README.md         # Descripción y controles rápidos
├── AGENTS.md         # Notas para agentes (comandos, arquitectura, constraints)
└── docs/
    └── overview.md   # Este archivo — vista general del proyecto
```

## Game Loop

`requestAnimationFrame` → `update(dt)` → `draw()` → repite. Delta-time para movimiento suave independiente del framerate.

## Entidades (en `game.js`)

| Clase | Descripción |
|---|---|
| **Ship** | Nave triangular, propulsión, rotación, invencibilidad temporal al reaparecer (3s con parpadeo), timer de triple shot (`tripleShot`) |
| **Asteroid** | Polígonos irregulares de 3 tamaños que se dividen al destruirse (grande→mediano→pequeño). Tiene un flag `isStar` para estrellas fugaces doradas que viajan a ~180 px/s y se dividen en 2 asteroides normales |
| **Bullet** | Balas con vida útil de 1.1s y envolvente toroidal |
| **Particle** | Partículas de explosión con fade-out |
| **PowerUp** | Icono ⚡ giratorio que otorga doble velocidad por 5s al tocarlo; dura 15s en el mapa |
| **TriplePowerUp** | Icono III (color cian) giratorio que otorga triple shot por 5s al tocarlo; dura 15s en el mapa |

## Mecánicas clave

- **Campo toroidal**: `wrap(v, max)` envuelve objetos al salir por los bordes (canvas 800×600)
- **Física**: velocidad + arrastre (`drag = 0.987`) + propulsión (`260 px/s²`)
- **Colisiones**: bala→asteroide (divide), nave→asteroide (mata si no es invencible)
- **Niveles progresivos**: cada nivel añade +1 asteroide al spawn inicial, y ~20% de probabilidad de power-up
- **Power-up Velocidad**: aparece aleatoriamente tras completar un nivel; al tocarlo, el thrust se duplica (260→520 px/s²) por 5s. Múltiples recolecciones solo extienden el tiempo, no se acumula velocidad
- **Power-up Triple Shot**: aparece aleatoriamente tras completar un nivel (~10% de probabilidad); al tocarlo, dispara 3 balas en abanico de ±4° (8° total) durante 5s. Múltiples recolecciones solo extienden el tiempo
- Ambos power-ups son independientes y pueden estar activos simultáneamente
- **Puntuación**: grande = 20 pts, mediano = 50 pts, pequeño = 100 pts
- **Estrella fugaz**: asteroide dorado que aparece cada ~6-14s. Viaja a ~180 px/s con estela luminosa y glow pulsante. Al destruirse se divide en **dos** asteroides normales del mismo tamaño. Daña la nave igual que cualquier otro asteroide

## Input

Captura con `keydown`/`keyup` + buffer de "just pressed" para disparos instantáneos.

| Tecla | Acción |
|---|---|
| ← → | Rotar nave |
| ↑ | Propulsar |
| Espacio | Disparar / Reiniciar |

## Constantes clave (en `game.js`)

```js
const W = 800, H = 600;          // canvas dimensions
const RADII = [0, 16, 30, 50];   // radio por tamaño (índice 1–3)
const SPEEDS = [0, 85, 55, 32];  // velocidad base por tamaño
const POINTS = [0, 100, 50, 20]; // puntos por tamaño

const ROT = 3.5;     // rad/s — velocidad de rotación
const THRUST = 260;  // px/s² — aceleración del propulsor
const DRAG   = 0.987;  // fricción del aire

const STAR_SPEED = 180;  // px/s — velocidad base de la estrella fugaz (~140-220 con variación)
const STAR_MIN   = 6;    // segundos mínimos entre apariciones
const STAR_MAX   = 14;   // segundos máximos entre apariciones
```

## Notas para modificar el código

- `'use strict';` al inicio de `game.js` — mantenlo así
- Canvas fijo 800×600 (hardcoded en W/H)
- Todo en un solo archivo: no fragmentes a menos que se pida explícitamente
- Las constantes están en arrays indexados por tamaño (índice 1 = pequeño, 3 = grande)
