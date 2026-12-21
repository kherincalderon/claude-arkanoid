# SPEC 01 — MVP de Arkanoid en HTML y JavaScript

> **Status:** Aprobado
> **Depends on:** Ninguna
> **Date:** 2026-12-21
> **Objective:** Un juego de Arkanoid jugable en el navegador, hecho solo con HTML y JavaScript, con paleta, pelota, bloques, vidas, puntaje y pantallas de Game Over y victoria.

---

## Scope

**In:**

- `index.html` en la raíz con un `<canvas>` de 640x480 y los scripts cargados con `<script>` (sin módulos ES, sin build, sin dependencias).
- `game.js` en la raíz con toda la lógica del juego.
- Sprites existentes de `assets/spritesheet.js` (paleta, pelota y bloques), cargados con `loadSpritesheet(cb)`.
- Paleta controlada con teclado (flechas izquierda/derecha y A/D) y con mouse.
- Pelota que rebota en pared izquierda, derecha y techo, en la paleta y en los bloques.
- Rejilla de 7 filas x 10 columnas, una fila por color del spritesheet. Los bloques desaparecen al ser golpeados.
- Puntaje con valor distinto por fila y 3 vidas, ambos visibles en un HUD.
- Estados: `ready` (pelota pegada a la paleta), `playing`, `gameover` y `win`.
- Lanzamiento automático de la pelota tras una breve pausa, al inicio y tras perder una vida.
- Pantalla de Game Over al quedarse sin vidas y pantalla de victoria al destruir todos los bloques, ambas con reinicio.

**Out of scope (para specs futuras):**

- Sonidos (`assets/sounds/*`).
- Animación de explosión (`EXPLOSION_FRAMES`, `EXPLOSION_DURATION`).
- Power-ups, múltiples niveles, bloques con más de un golpe.
- Pantalla de inicio/menú y pausa.
- Persistencia (high score en `localStorage`).
- Soporte táctil y diseño responsive.

---

## Data model

Esta feature introduce las estructuras de juego en `game.js`. Reutiliza `SPRITES` y `drawSprite` de `assets/spritesheet.js` sin modificarlos.

```js
const CANVAS = { width: 640, height: 480 };

const BLOCK_ROWS = [            // de arriba hacia abajo
  { color: 'gray',    points: 70 },
  { color: 'red',     points: 60 },
  { color: 'yellow',  points: 50 },
  { color: 'cyan',    points: 40 },
  { color: 'magenta', points: 30 },
  { color: 'hotpink', points: 20 },
  { color: 'green',   points: 10 },
];

const state = {
  mode: 'ready',                // 'ready' | 'playing' | 'gameover' | 'win'
  score: 0,
  lives: 3,
  launchAt: 0,                  // timestamp en ms en que la pelota sale sola
  paddle: { x, y, w, h, speed },
  ball:   { x, y, w, h, vx, vy },
  blocks: [/* { x, y, w, h, color, points, alive } */],
};
```

Convenciones:

- Origen de coordenadas arriba a la izquierda.
- Velocidades en píxeles por segundo, escaladas con `dt` (delta de tiempo del `requestAnimationFrame`).
- Bloques de 56x20 px con separación de 4 px, 10 columnas, centradas en el canvas.
- Paleta de 96x16 px y pelota de 16x16 px, dibujadas con `drawSprite`.
- El ángulo de rebote en la paleta depende del punto de impacto (centro = vertical, bordes = más inclinado).
- Constantes de juego (`LIVES_START = 3`, `LAUNCH_DELAY = 1000` ms) definidas arriba de `game.js`.

---

## Implementation plan

1. Crear `index.html` con el `<canvas id="game" width="640" height="480">`, estilos mínimos y los scripts `assets/spritesheet.js` y `game.js`. Crear `game.js` con el bucle `requestAnimationFrame` que limpia el canvas y espera a `loadSpritesheet`. Prueba manual: abrir `index.html`, ver el canvas sin errores en consola.
2. Dibujar la paleta con `drawSprite` y moverla con teclado (flechas y A/D) y mouse, limitada a los bordes del canvas. Prueba manual: mover la paleta con ambos controles sin salirse.
3. Dibujar la pelota pegada a la paleta (`ready`) y lanzarla sola tras `LAUNCH_DELAY`. Implementar rebote en paredes y techo. Prueba manual: la pelota sale sola y rebota en los tres bordes.
4. Implementar colisión pelota–paleta con ángulo según el punto de impacto. Prueba manual: la pelota rebota en la paleta y cambia de ángulo según dónde pega.
5. Crear la rejilla de 7x10 bloques desde `BLOCK_ROWS` y dibujarla. Prueba manual: se ven 7 filas de colores distintos.
6. Implementar colisión pelota–bloque: el bloque desaparece, la pelota rebota y se suma `points` al puntaje. Prueba manual: los bloques desaparecen y el puntaje sube según la fila.
7. Implementar vidas y HUD (puntaje y vidas). Al caer la pelota por el borde inferior se resta una vida y la pelota vuelve a `ready`. Prueba manual: perder una vida baja el contador y reinicia la pelota.
8. Implementar los estados `gameover` y `win` con su pantalla y reinicio (Espacio o clic) que restablece puntaje, vidas y bloques. Prueba manual: perder 3 vidas muestra Game Over, destruir todos los bloques muestra victoria, y ambos reinician.

---

## Acceptance criteria

- [ ] Abrir `index.html` desde el navegador carga el juego sin errores en la consola.
- [ ] El juego no usa ninguna librería, framework ni paso de build.
- [ ] La paleta se mueve con flechas izquierda/derecha, con A/D y con el mouse, y nunca sale del canvas.
- [ ] La pelota empieza pegada a la paleta y sale sola 1000 ms después, al inicio y tras perder una vida.
- [ ] La pelota rebota en la pared izquierda, la derecha y el techo.
- [ ] La pelota rebota en la paleta y el ángulo de salida cambia según el punto de impacto.
- [ ] Se dibujan 70 bloques (7 filas x 10 columnas) con los sprites `block_gray`, `block_red`, `block_yellow`, `block_cyan`, `block_magenta`, `block_hotpink` y `block_green`, uno por fila.
- [ ] Al golpear un bloque este desaparece, la pelota rebota y el puntaje sube 70, 60, 50, 40, 30, 20 o 10 según su fila.
- [ ] El HUD muestra el puntaje y las vidas, y se actualizan al instante.
- [ ] Se empieza con 3 vidas. Si la pelota cruza el borde inferior se pierde una vida y la pelota vuelve a la paleta.
- [ ] Al llegar a 0 vidas aparece la pantalla de Game Over con el puntaje final.
- [ ] Al destruir los 70 bloques aparece la pantalla de victoria con el puntaje final.
- [ ] En Game Over y en victoria, pulsar Espacio o hacer clic reinicia el juego con 3 vidas, puntaje 0 y los 70 bloques.
- [ ] No se carga ni se reproduce ningún sonido, y los bloques no muestran animación de explosión.

---

## Decisions

- **Sí:** `index.html` + `game.js` como script global. Es simple, funciona abriendo el archivo directo (`file://`) y es coherente con `spritesheet.js`, que no es un módulo ES.
- **No:** un solo `index.html` con todo inline ni varios `.js`. El primero es difícil de mantener y el segundo es demasiado para un MVP.
- **Sí:** teclado y mouse. Se descartó teclado solo porque el mouse da más precisión y cuesta poco.
- **Sí:** pantalla de victoria al limpiar la rejilla. Se descartó regenerar la rejilla porque se pidió una pantalla de victoria explícita.
- **Sí:** la pelota sale sola tras 1000 ms. Se descartó lanzar con Espacio para el inicio y tras perder vida; el reinicio tras Game Over/victoria sí usa Espacio o clic.
- **Sí:** 7 filas, una por color del spritesheet, con puntaje decreciente de arriba hacia abajo.
- **Sí:** usar solo los sprites existentes. Sonidos y explosión quedan fuera por pedido explícito del MVP.
- **Sí:** movimiento con `dt` para que la velocidad no dependa de los FPS del monitor.
- **Sí:** canvas fijo de 640x480, sin responsive.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| La pelota atraviesa bloques o paleta a velocidad alta (efecto túnel) | Limitar `dt` a un máximo (por ejemplo 1/30 s) y mantener la velocidad de la pelota moderada. |
| Rebote en bloques con dirección errónea (esquinas) | Resolver por eje según la menor penetración, y destruir como máximo un bloque por frame. |
| Dibujar antes de que cargue el spritesheet | `drawSprite` ignora la llamada, así que se arranca el bucle dentro del callback de `loadSpritesheet`. |
| La ruta `assets/spritesheet-breakout.png` falla si `index.html` no está en la raíz | `index.html` vive en la raíz del repo. |
| La pelota queda en un bucle horizontal sin bajar | Asegurar un `vy` mínimo tras cada rebote en la paleta. |

---

## What is **not** in this spec

- Sonidos y animación de explosión.
- Power-ups, niveles múltiples y bloques resistentes.
- Menú de inicio y pausa.
- High score persistente.
- Soporte táctil y móvil.

Cada uno de estos, si se hace, va en su propia spec.
