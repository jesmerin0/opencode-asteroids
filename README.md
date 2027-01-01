# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Incluye power-ups especiales y tipos de asteroides únicos como la estrella fugaz (cometa dorado con estela de puntos).

<!-- -->

> [!INFO]
> Ver [`docs/overview.md`](docs/overview.md) para arquitectura, mecánicas y estructura del código.

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js` (~687 líneas)
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción     |
| --------- | ---------- |
| `←` `→`   | Rotar nave |
| `↑`       | Propulsar  |
| `Espacio` | Disparar   |

## Puntuación

| Asteroide | Puntos |
| --------- | ------ |
| Grande    | 20     |
| Mediano   | 50     |
| Pequeño   | 100    |

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Partículas de explosión al destruir asteroides
- Power-up **Velocidad**: ícono de rayo ⚡ que aparece cada 8-14s durante el juego. Al tocarlo, la nave acelera el doble durante 5 segundos. Múltiples recolecciones suman duración
- Power-up **Triple Shot**: ícono III (color cian) que aparece cada 8-14s. Al tocarlo, la nave dispara 3 balas en un abanico de 8° durante 5 segundos. Múltiples recolecciones suman duración
- Power-up **Escudo**: ícono hexagonal cian 🛡️ que aparece cada 8-14s. Al tocarlo, activa escudo protector por 10 segundos que destruye asteroides al contacto. Múltiples recolecciones suman duración
- Los tres power-ups aparecen de forma periódica con igual probabilidad (33% c/u), y son independientes entre sí (puedes tener todos activos al mismo tiempo)
- Estrellas fugaces: cometa dorado con estela de puntos que aparece cada ~6-14s; al destruirse genera 2 asteroides normales del mismo tamaño (daña la nave como cualquier asteroide)
- **Skins**: personaliza tu nave eligiendo color + forma. Clic en 🎨 del HUD → selector de 8 colores y 5 siluetas. La elección se guarda automáticamente en `localStorage` y persiste al reiniciar

## Skins

| Color | Forma |
|-------|-------|
| Blanco, Cyan, Rojo, Verde, Púrpura, Naranja, Dorado, Rosa | Classic, Delta, Arrowhead, Stealth, X-wing |

El botón 🎨 en el HUD abre un panel de selección. La paleta muestra círculos de color con nombre; la galería muestra miniaturas de las siluetas disponibles. Al hacer clic se aplica **inmediatamente** y se guarda en `localStorage`.
