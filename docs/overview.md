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
| **Ship** | Nave triangular, propulsión, rotación, invencibilidad temporal al reaparecer (3s con parpadeo), timer de triple shot (`tripleShot`), soporte para skins (5 siluetas × 8 colores) |
| **Asteroid** | Polígonos irregulares de 3 tamaños que se dividen al destruirse (grande→mediano→pequeño). Tiene un flag `isStar` para estrellas fugaces doradas que viajan a ~180 px/s y se dividen en 2 asteroides normales |
| **Bullet** | Balas con vida útil de 1.1s y envolvente toroidal |
| **Particle** | Partículas de explosión con fade-out |
| **PowerUp** | Icono ⚡ giratorio que otorga doble velocidad por 5s al tocarlo; dura 15s en el mapa |
| **TriplePowerUp** | Icono III (color cian) giratorio que otorga triple shot por 5s al tocarlo; dura 15s en el mapa |
| **ShieldPowerUp** | Icono hexagonal cian (rombo) giratorio que otorga escudo protector por 10s al tocarlo; dura 15s en el mapa. El escudo destruye asteroides al contacto |

## Mecánicas clave

- **Campo toroidal**: `wrap(v, max)` envuelve objetos al salir por los bordes (canvas 800×600)
- **Física**: velocidad + arrastre (`drag = 0.987`) + propulsión (`260 px/s²`)
- **Colisiones**: bala→asteroide (divide), nave→asteroide (mata si no es invencible)
- **Niveles progresivos**: cada nivel añade +1 asteroide al spawn inicial
- **Power-ups periódicas**: cada 8-14 segundos aparece una power-up aleatoria durante el juego; tres tipos con igual probabilidad (33.3% c/u); pueden activarse simultáneamente múltiples power-ups del mismo tipo extendiendo su duración
- **Power-up Velocidad**: ícono ⚡ que aparece cada 8-14s durante el juego (independiente del nivel). Al tocarlo, el thrust se duplica (260→520 px/s²) por 5s. Múltiples recolecciones suman duración (+5s cada vez)
- **Power-up Triple Shot**: ícono III (color cian) que aparece cada 8-14s. Al tocarlo, dispara 3 balas en abanico de ±4° (8° total) durante 5s. Múltiples recolecciones suman duración (+5s cada vez)
- **Power-up Escudo**: ícono hexagonal cian que aparece cada 8-14s. Al tocarlo, activa escudo protector por 10s. Múltiples recolecciones suman duración (+10s cada vez). El escudo destruye asteroides al contacto (suma puntos)
- Los tres power-ups son independientes y pueden estar activos simultáneamente
- **Puntuación**: grande = 20 pts, mediano = 50 pts, pequeño = 100 pts
- **Estrella fugaz**: asteroide dorado que aparece cada ~6-14s. Viaja a ~180 px/s con estela luminosa y glow pulsante. Al destruirse se divide en **dos** asteroides normales del mismo tamaño. Daña la nave igual que cualquier otro asteroide

## Sistema de Skins

La apariencia de la nave se personaliza combinando un **color** y una **forma**. Ambos valores se persisten en `localStorage` (keys: `skinColor`, `skinShape`). Al iniciar, se lee de localStorage; si no existe, se usa `'white'` / `'classic'`.

### Colores (`SKIN_COLORS`)

| Key | Nombre | Base (contorno) | Glow (shadow) | Thrust (propulsor) |
|-----|--------|-----------------|---------------|---------------------|
| `white` | Blanco | `#ffffff` | `#ffffff` | naranja clásico |
| `cyan` | Cyan | `#00ffff` | `#00ffff` | cyan |
| `red` | Rojo | `#ff3355` | `#ff3355` | rojo intenso |
| `green` | Verde | `#44ff66` | `#44ff66` | verde |
| `purple` | Púrpura | `#bb44ff` | `#bb44ff` | púrpura |
| `orange` | Naranja | `#ff8800` | `#ffaa33` | naranja |
| `gold` | Dorado | `#ffcc22` | `#ffdd66` | dorado brillante |
| `pink` | Rosa | `#ff55aa` | `#ff77cc` | rosa |

### Formas (`SHAPES`)

Cada forma es un camino de canvas diferente dibujado por `drawShipSilhouette()`:

| Forma | Descripción | Características |
|-------|-------------|-----------------|
| `classic` | Triángulo con muesca trasera | El original; punta larga, alas extendidas |
| `delta` | Triángulo simétrico puntiagudo | Sin muesca; forma triangular pura |
| `arrowhead` | Más ancho, punta afilada | Largas líneas angulares; ala frontal + múltiples segmentos |
| `stealth` | Compacto angular | Silueta baja y corta; llama del propulsor más pequeña (×0.6) |
| `xwing` | Con acentos laterales en cruz | Silueta más compleja con 11 vértices; llama más larga (×1.4) |

### UI: Overlay de selección

- Botón 🎨 en el HUD (esquina superior izquierda, junto al score)
- Al hacer clic abre un panel oscuro semitransparente con borde glow del color actual
- Dos secciones: **paleta de colores** (8 círculos) y **galería de formas** (5 miniaturas)
- Clic en cualquier opción aplica inmediatamente + guarda en `localStorage`
- Clic fuera del panel o en 🎨 nuevamente cierra el overlay

### Implementación (`game.js`)

```js
// Variables globales de configuración
let skinColor = localStorage.getItem('skinColor') || 'white';
let skinShape = localStorage.getItem('skinShape') || 'classic';

// Funciones auxiliares llamadas desde Ship.draw()
drawShipSilhouette();   // dibuja la forma activa con el color + glow pulsante
drawShipThrust(skin);   // dibuja la llama del propulsor (color y longitud varían por forma)
```

La longitud de la llama se ajusta según la forma: stealth = 0.6×, xwing = 1.4×, otros = 1.0×.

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

const POWERUP_MIN = 8;   // segundos mínimos entre apariciones de power-ups
const POWERUP_MAX = 14;  // segundos máximos entre apariciones de power-ups

// Skins
const SKIN_COLORS = { … };  // 8 colores → { name, base, glow, thrust }
const SHAPES = […];         // 5 formas: 'classic', 'delta', 'arrowhead', 'stealth', 'xwing'
let skinColor, skinShape;   // estado persistente (localStorage)
```

## Notas para modificar el código

- `'use strict';` al inicio de `game.js` — mantenlo así
- Canvas fijo 800×600 (hardcoded en W/H)
- Todo en un solo archivo: no fragmentes a menos que se pida explícitamente
- Las constantes están en arrays indexados por tamaño (índice 1 = pequeño, 3 = grande)
