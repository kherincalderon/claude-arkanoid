# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Idioma

Siempre responde en español en este proyecto.

## Project state

El MVP de Arkanoid (spec `01-mvp-arkanoid`, estado Aprobado) está implementado y es jugable en el navegador. El repo es un repositorio git (rama principal `main`). No hay `package.json`, build, lint ni tests: no inventes comandos para ellos. Para probar, abre `index.html` en el navegador (idealmente con un servidor estático desde la raíz del repo). Revisa qué existe antes de asumir.

Archivos principales:

- `index.html`: canvas de 640x480 y carga de scripts con `<script>` (sin módulos ES). Orden: `assets/spritesheet.js` y luego `game.js`.
- `game.js`: toda la lógica del juego (~270 líneas), sin dependencias.
- `specs/01-mvp-arkanoid.md`: spec del MVP.

## Arquitectura de `game.js`

- Constantes arriba: `CANVAS`, `PADDLE`, `BALL`, `BALL_SPEED`, `MAX_BOUNCE_ANGLE` (60°), `BLOCK_ROWS` (7 filas, de gray=70 pts a green=10 pts), `BLOCK` (10 columnas), `LIVES_START` (3), `LAUNCH_DELAY` (1000 ms), `MAX_DT` (1/30 s).
- Un único objeto `state` con `mode` (`ready` | `playing` | `gameover` | `win`), `muted`, `score`, `lives`, `launchAt`, `blocks`, `ball` y `paddle`.
- Bucle con `requestAnimationFrame`, `update(dt)` y `draw()`, con `dt` limitado a `MAX_DT`. El bucle arranca solo cuando `loadSpritesheet` termina.
- Entrada: flechas o A/D y mouse mueven la paleta; Espacio o clic reinician en `gameover`/`win`.
- La pelota se pega a la paleta en `ready` y sale sola tras `LAUNCH_DELAY`. El ángulo de rebote en la paleta depende del punto de impacto y la velocidad es constante (`BALL_SPEED`).
- Colisión con bloques: como máximo uno por frame (el de mayor solapamiento); rebota por el eje de menor penetración.
- HUD de puntaje, vidas y estado del sonido (`Sonido: ON/OFF`), y pantalla final con reinicio (`restartGame`).
- Sonido (spec `02-sonidos`): `SOUND_FILES`, `sounds` y `playSound(name)` (clona el `Audio` para solapar y captura el rechazo de `play()`). `ball-bounce.mp3` suena en paredes, techo y paleta; `break-sound.mp3` al romper un bloque. La tecla `M` alterna `state.muted`, que `restartGame` no reinicia.

Fuera del alcance por ahora (specs futuras): sonidos de vida perdida/Game Over/victoria, música, volumen, animación de explosión, power-ups, varios niveles, menú/pausa, high score y soporte táctil.

## Workflow: spec-driven development

Features are meant to be built through two project skills (installed from `Klerith/fernando-skills`, pinned in `skills-lock.json`). The real files live in `.agents/skills/`, and `.claude/skills/` holds symlinks to them.

- `/spec <description>` asks clarifying questions, then writes `specs/NN-slug.md` with status `Draft`. It never writes code. `specs/` ya existe (con `01-mvp-arkanoid.md` y `.spec-config.yml`).
- `/spec-impl <NN-slug>` implements a spec only if its status means "Approved". Only the human changes the status. It creates the branch `spec-NN-slug` and works one plan step at a time, pausing for review after each.
- `specs/.spec-config.yml` has two flags. `AutoCreateBranch` defaults to true. `AutoCommitSteps` defaults to false, and when true each step is committed as `spec-NN-step-MM`.
- `/spec-impl` runs `git` commands; el repo ya es un repositorio git.
- Implement what the spec says. Put changes to the plan into the spec, not into the code.
- Spec language and wording follow the existing specs (the user may write in Spanish).

## Assets and sprite system

`assets/spritesheet.js` is a plain global script, not an ES module. Load it with a `<script>` tag. It depends on the browser DOM and expects the page to sit at the repo root, because the image path `assets/spritesheet-breakout.png` is relative.

- `SPRITES` maps `paddle`, `ball` and `blocks.<color>` to source rectangles (`sx, sy, sw, sh`) in `spritesheet-breakout.png` (559x337). The block colors are gray, red, yellow, cyan, magenta, hotpink and green.
- `EXPLOSION_FRAMES.<color>` holds 4 frames per color for the block-break animation, and `EXPLOSION_DURATION` is 150 ms. `gray` reuses the red frames.
- `loadSpritesheet(cb)` must finish before anything is drawn. It copies the image onto an offscreen canvas and queues callbacks until it loads. `drawSprite` and `drawFrame` silently do nothing until then.
- `drawSprite(ctx, name, x, y, w, h)` takes block names with a `block_` prefix, such as `block_red`. `drawFrame(ctx, frame, x, y, w, h)` draws an explosion frame.
- Sounds are `assets/sounds/ball-bounce.mp3` and `assets/sounds/break-sound.mp3`.
