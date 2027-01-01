'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  justPressed[e.code] = !keys[e.code];
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Bullet ────────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl  = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Asteroid ──────────────────────────────────────────────────────────────────
const RADII     = [0, 16, 30, 50];   // radio por tamaño (índice 1–3)
const SPEEDS    = [0, 85, 55, 32];   // velocidad base por tamaño
const POINTS    = [0, 100, 50, 20];  // puntos por tamaño
const STAR_SPEED = 180;              // velocidad de la estrella fugaz

// Temporizador para estrellas fugaces periódicas
let starSpawnTimer  = rand(6, 12);
const STAR_MIN      = 6;             // segundos mínimos entre apariciones
const STAR_MAX      = 14;            // segundos máximos entre apariciones

class Asteroid {
  constructor(x, y, size = 3, isStar = false) {
    this.x    = x;
    this.y    = y;
    this.size = size;
    this.radius = RADII[size];
    this.isStar = isStar;
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = isStar
      ? STAR_SPEED + rand(-40, 40)
      : SPEEDS[size] + rand(-15, 15);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);

    // Polígono irregular
    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split() {
    if (this.isStar) {
      // Estrella fugaz → 2 asteroides normales del mismo tamaño
      return [
        new Asteroid(this.x, this.y, this.size),
        new Asteroid(this.x, this.y, this.size),
      ];
    }
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = this.isStar ? '#ffcc33' : '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();

    // Glow pulsante para estrellas fugaces
    if (this.isStar) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(performance.now() * 0.008));
      ctx.shadowColor   = 'rgba(255, 204, 51, 0.7)';
      ctx.shadowBlur    = 10 * pulse;
      ctx.fill();
      ctx.strokeStyle = '#ffdd66';
      ctx.lineWidth   = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      ctx.stroke();
    }

    ctx.restore();

    // Estela discreta: puntos a lo largo de la cola del cometa
    if (this.isStar) {
      const spd = Math.hypot(this.vx, this.vy);
      if (spd > 0.1) {
        const nx = -this.vx / spd;
        const ny = -this.vy / spd;
        const dotCount = 14;
        for (let i = 0; i < dotCount; i++) {
          const t = (i + 1) / dotCount;
          const alpha = Math.max(0, (1 - t * 1.2)) * 0.55;
          if (alpha <= 0) continue;
          const cx = this.x + nx * (this.radius * 1.2 + t * this.radius * 4);
          const cy = this.y + ny * (this.radius * 1.2 + t * this.radius * 4);
          ctx.fillStyle = `rgba(255, 204, 51, ${alpha.toFixed(2)})`;
          const dotSize = Math.max(0.8, 2.2 * (1 - t * 0.9));
          ctx.beginPath();
          ctx.arc(cx, cy, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

// ── Ship ──────────────────────────────────────────────────────────────────────
class Ship {
  constructor() { this.reset(); }

  reset() {
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12;
    this.thrusting     = false;
    this.invincible    = 3;
    this.shootCooldown = 0;
    this.dead          = false;
    this.speedBoost    = 0;
    this.tripleShot    = 0;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.speedBoost    > 0) this.speedBoost    -= dt;
    if (this.tripleShot    > 0) this.tripleShot    -= dt;

    const ROT   = 3.5;   // rad/s
    const THRUST = this.speedBoost > 0 ? 520 : 260;  // px/s²
    const DRAG   = 0.987;

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * THRUST * dt;
      this.vy += Math.sin(this.angle) * THRUST * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;

    if (this.tripleShot > 0) {
      const HALF   = Math.PI / 24;  // 8° total spread → ±4°
      return [
        new Bullet(ox, oy, this.angle - HALF),
        new Bullet(ox, oy, this.angle),
        new Bullet(ox, oy, this.angle + HALF),
      ];
    }

    return [new Bullet(ox, oy, this.angle)];
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    // Indicador visual cuando está el boost activo
    if (this.speedBoost > 0) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(performance.now() * 0.008));
      ctx.shadowColor = '#ffcc00';
      ctx.shadowBlur = 12 * pulse;
      ctx.strokeStyle = 'rgba(255, 204, 0, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';

    // Silueta clásica: triángulo con muesca trasera
    ctx.beginPath();
    ctx.moveTo( 20,  0);   // nariz
    ctx.lineTo(-12, -9);   // ala izquierda
    ctx.lineTo( -7,  0);   // muesca trasera
    ctx.lineTo(-12,  9);   // ala derecha
    ctx.closePath();
    ctx.stroke();

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-8 - rand(6, 14), 0);
      ctx.lineTo(-8,  4);
      ctx.strokeStyle = 'rgba(255, 130, 0, 0.85)';
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ── Partículas (explosión) ────────────────────────────────────────────────────
class Particle {
  constructor(x, y) {
    this.x  = x;
    this.y  = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

// ── Power-up "Velocidad" ──────────────────────────────────────────────────────
class PowerUp {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.ttl   = 15;
    this.rot   = 0;
    this.dead  = false;
  }

  update(dt) {
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
    this.rot += 1.8 * dt;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth   = 2;
    ctx.lineJoin    = 'round';

    // Rayo: zigzag de 5 puntos
    const s = this.radius * 0.75;
    const pts = [
      [ 0, -s],
      [ s*0.4, -s*0.15],
      [-s*0.15, -s*0.15],
      [ s*0.15,  s*0.35],
      [-s*0.3,  s*0.05],
      [ 0,   s],
    ];
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++)
      ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // Brillo pulsante
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(performance.now() * 0.006));
    ctx.strokeStyle = `rgba(255, 220, 80, ${pulse.toFixed(2)})`;
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}

// ── Power-up "Triple Shot" ────────────────────────────────────────────────────
class TriplePowerUp {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.ttl   = 15;
    this.rot   = 0;
    this.dead  = false;
  }

  update(dt) {
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
    this.rot += 1.8 * dt;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = '#00ccff';
    ctx.lineWidth   = 2;
    ctx.lineJoin    = 'round';

    // Tres líneas en abanico (representando triple shot)
    const spread = Math.PI / 12;  // ±15°
    const len = this.radius * 0.7;
    for (const offset of [-spread, 0, spread]) {
      ctx.beginPath();
      ctx.moveTo(-len, -1);
      ctx.lineTo(0, 0);
      ctx.lineTo(len * Math.cos(offset + Math.PI / 2), len * Math.sin(offset + Math.PI / 2));
      ctx.stroke();
    }

    // Brillo pulsante
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(performance.now() * 0.006));
    ctx.strokeStyle = `rgba(0, 204, 255, ${pulse.toFixed(2)})`;
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles, powerUp, triplePowerUp;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer;

function spawnAsteroids(count) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function spawnShootingStar() {
  const SAFE_DIST = 160;
  let x, y;
  do {
    x = rand(0, W);
    y = rand(0, H);
  } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);

  const size = randInt(1, 3);
  asteroids.push(new Asteroid(x, y, size, true));
}

function initGame() {
  ship          = new Ship();
  bullets   = [];
  asteroids = [];
  particles = [];
  powerUp   = null;
  triplePowerUp = null;
  score  = 0;
  lives  = 3;
  level  = 1;
  state  = 'playing';
  starSpawnTimer = rand(6, 12);
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets   = [];
  particles = [];
  ship.reset();
  spawnAsteroids(3 + level);

  // ~20% de probabilidad de un power-up por nivel
  if (!powerUp && !triplePowerUp && Math.random() < 0.2) {
    const SAFE_DIST = 130;
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);

    // 50/50 entre speed boost y triple shot
    if (Math.random() < 0.5 && !powerUp) {
      powerUp = new PowerUp(x, y);
    } else if (!triplePowerUp) {
      triplePowerUp = new TriplePowerUp(x, y);
    } else if (!powerUp) {
      powerUp = new PowerUp(x, y);
    }
  }
}

function explode(x, y, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  powerUp   = null;
  triplePowerUp = null;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
function update(dt) {
  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  // Temporizador de estrellas fugaces
  starSpawnTimer -= dt;
  if (starSpawnTimer <= 0) {
    spawnShootingStar();
    starSpawnTimer = rand(STAR_MIN, STAR_MAX);
  }

  ship.update(dt);
  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));

  bullets   = bullets.filter(b => !b.dead);
  particles = particles.filter(p => !p.dead);

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += POINTS[a.size];
        explode(a.x, a.y, a.size * 5);
        newAsteroids.push(...a.split());
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);
  bullets   = bullets.filter(b => !b.dead);

  // Nave vs asteroide
  if (ship.invincible <= 0) {
    for (const a of asteroids) {
      if (dist(ship, a) < ship.radius + a.radius * 0.82) {
        killShip();
        break;
      }
    }
  }

  // Nave vs power-up de velocidad
  if (powerUp && !powerUp.dead) {
    if (dist(ship, powerUp) < ship.radius + powerUp.radius * 0.7) {
      powerUp.dead = true;
      powerUp = null;
      ship.speedBoost = Math.max(ship.speedBoost, 5);
    }
  }

  // Nave vs power-up triple shot
  if (triplePowerUp && !triplePowerUp.dead) {
    if (dist(ship, triplePowerUp) < ship.radius + triplePowerUp.radius * 0.7) {
      triplePowerUp.dead = true;
      triplePowerUp = null;
      ship.tripleShot = Math.max(ship.tripleShot, 5);
    }
  }

  // Power-up update & cleanup
  if (powerUp && powerUp.dead) powerUp = null;
  if (powerUp) powerUp.update(dt);

  if (triplePowerUp && triplePowerUp.dead) triplePowerUp = null;
  if (triplePowerUp) triplePowerUp.update(dt);

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawLifeIcon(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 1.2;
  ctx.lineJoin    = 'round';
  ctx.beginPath();
  ctx.moveTo( 9,  0);
  ctx.lineTo(-6, -5);
  ctx.lineTo(-3,  0);
  ctx.lineTo(-6,  5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);

  ctx.textAlign = 'center';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  // Indicador de boost de velocidad
  if (ship.speedBoost > 0) {
    const t = Math.max(0, ship.speedBoost).toFixed(1);
    ctx.fillStyle = '#ffcc00';
    ctx.fillText(`⚡ ${t}`, W / 2, 48);
  }

  // Indicador de triple shot
  if (ship.tripleShot > 0) {
    const t = Math.max(0, ship.tripleShot).toFixed(1);
    ctx.fillStyle = '#00ccff';
    ctx.fillText(`🔥 triple: ${t}`, W / 2, 68);
  }

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  bullets.forEach(b => b.draw());
  ship.draw();
  if (powerUp && !powerUp.dead) powerUp.draw();
  if (triplePowerUp && !triplePowerUp.dead) triplePowerUp.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);
}

// ── Loop principal ────────────────────────────────────────────────────────────
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
