# SPEC 02 — Sonidos del juego

> **Status:** Aprobado
> **Depends on:** SPEC 01
> **Date:** 2026-12-21
> **Objective:** Reproducir `ball-bounce.mp3` al rebotar la pelota en paredes, techo y paleta, y `break-sound.mp3` al destruir un bloque, con una tecla M para silenciar.

---

## Scope

**In:**

- Carga de `assets/sounds/ball-bounce.mp3` y `assets/sounds/break-sound.mp3` con `new Audio(...)` desde `game.js` (sin librerías ni módulos ES).
- `ball-bounce.mp3` suena cuando la pelota rebota en la pared izquierda, la derecha, el techo o la paleta.
- `break-sound.mp3` suena cuando la pelota destruye un bloque. En ese golpe **no** suena `ball-bounce.mp3`.
- Varios sonidos pueden solaparse (por ejemplo, rebotes rápidos seguidos): cada reproducción empieza desde el inicio sin esperar a que termine la anterior.
- Tecla `M` para silenciar y reactivar todo el audio, y un indicador de estado en el HUD (`Sonido: ON` / `Sonido: OFF`).
- Si el navegador bloquea la reproducción (política de autoplay) o el archivo no carga, el juego sigue funcionando sin errores visibles.

**Out of scope (para specs futuras):**

- Sonidos nuevos para perder una vida, Game Over, victoria o lanzamiento de la pelota.
- Música de fondo.
- Control de volumen y persistencia de la preferencia de mute (`localStorage`).
- Animación de explosión (`EXPLOSION_FRAMES`, `EXPLOSION_DURATION`).
- Uso de Web Audio API (`AudioContext`).

---

## Data model

Esta feature agrega estructuras de audio en `game.js` y un campo a `state`. No modifica `assets/spritesheet.js`.

```js
const SOUND_FILES = {
  bounce: 'assets/sounds/ball-bounce.mp3',
  brk:    'assets/sounds/break-sound.mp3',
};

const sounds = {
  bounce: new Audio(SOUND_FILES.bounce),
  brk:    new Audio(SOUND_FILES.brk),
};

const state = {
  // ...campos existentes de SPEC 01
  muted: false,                 // true = no suena nada; se alterna con la tecla M
};
```

Convenciones:

- `playSound(name)` es la única puerta de entrada al audio: no reproduce si `state.muted` es `true`, reinicia el sonido (`currentTime = 0`) o clona el elemento para permitir solapamiento, y captura el rechazo de `play()` con `.catch(() => {})`.
- `state.muted` no se reinicia en `restartGame`: el mute sobrevive a Game Over y victoria, pero no a recargar la página.
- Los nombres de archivo viven solo en `SOUND_FILES`, arriba de `game.js` junto al resto de constantes.

---

## Implementation plan

1. Agregar `SOUND_FILES`, `sounds` y `playSound(name)` arriba de `game.js`, con `state.muted = false`. Prueba manual: abrir `index.html`, llamar `playSound('bounce')` desde la consola y oír el sonido, sin errores.
2. Llamar `playSound('bounce')` en los rebotes de pared izquierda, derecha, techo y paleta. Prueba manual: oír el sonido en cada uno de los cuatro rebotes.
3. Llamar `playSound('brk')` al destruir un bloque, sin llamar a `playSound('bounce')` en ese golpe. Prueba manual: al romper un bloque suena solo `break-sound.mp3`.
4. Implementar la tecla `M` que alterna `state.muted` y mostrar `Sonido: ON/OFF` en el HUD. Prueba manual: con `M` se silencia y reactiva todo, y el indicador cambia al instante.
5. Actualizar `README.md` (controles: tecla `M`; estructura: `sounds/` ya no es "aún sin usar") y la sección de `CLAUDE.md` que describe `game.js` y lo "fuera de alcance". Prueba manual: leer ambos archivos y confirmar que no mencionan los sonidos como pendientes.

---

## Acceptance criteria

- [ ] Abrir `index.html` carga el juego sin errores en la consola.
- [ ] No se agrega ninguna librería, framework ni paso de build.
- [ ] Al rebotar en la pared izquierda, la derecha, el techo y la paleta suena `ball-bounce.mp3`.
- [ ] Al destruir un bloque suena `break-sound.mp3` y no suena `ball-bounce.mp3` en ese mismo golpe.
- [ ] Dos rebotes seguidos separados por menos que la duración del sonido producen dos reproducciones (el segundo no se pierde).
- [ ] Pulsar `M` silencia todos los sonidos y pulsarla otra vez los reactiva.
- [ ] El HUD muestra `Sonido: ON` o `Sonido: OFF` y cambia al pulsar `M`.
- [ ] El estado de mute se mantiene al reiniciar tras Game Over o victoria.
- [ ] Si el navegador rechaza `play()`, no aparece ningún error sin capturar en la consola y el juego sigue.
- [ ] No suena nada al perder una vida, en Game Over ni en victoria.
- [ ] El puntaje, las vidas, los estados y el reinicio de SPEC 01 se comportan igual que antes.

---

## Decisions

- **Sí:** `new Audio(...)` con archivos mp3. Es lo más simple, funciona sin build y es coherente con el resto de scripts globales.
- **No:** Web Audio API. Es más preciso en latencia, pero es sobreingeniería para dos efectos cortos.
- **Sí:** `ball-bounce.mp3` en paredes, techo y paleta. Se descartó "solo paleta" porque dejaba mudas las paredes.
- **Sí:** solo `break-sound.mp3` al romper un bloque, sin rebote. Se descartó sonar ambos para evitar solapar dos efectos en el mismo instante.
- **No:** `break-sound.mp3` reutilizado en la victoria. Los eventos de fin de partida van en otra spec.
- **No:** sonidos nuevos para vida perdida, Game Over y victoria. Requieren aportar archivos y ampliarían el alcance.
- **Sí:** tecla `M` para mute con indicador en el HUD, sin persistencia. Da control al jugador a bajo costo; se descartó el volumen persistente por alcance.
- **Sí:** fallo de `play()` ignorado en silencio. El audio es un extra: nunca debe romper la partida.
- **Sí:** el mute no se reinicia con `restartGame`. Es una preferencia del jugador, no parte de la partida.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| La política de autoplay bloquea el audio hasta que el usuario interactúa con la página | `playSound` captura el rechazo de `play()`. El primer clic o tecla del jugador desbloquea el audio y el juego no depende de él. |
| Un mismo `Audio` no se solapa y los rebotes rápidos se cortan o se pierden | Reiniciar con `currentTime = 0` o clonar el elemento (`cloneNode()`) en cada reproducción. |
| Rebote en bloque suena como rebote y como rotura a la vez | En el handler de colisión con bloques solo se llama a `playSound('brk')`. |
| El archivo de audio no existe o no carga (por ejemplo, ruta relativa con otra raíz) | Mismo manejo que el rechazo de `play()`. `index.html` sigue en la raíz, igual que en SPEC 01. |

---

## What is **not** in this spec

- Sonidos de vida perdida, Game Over, victoria o lanzamiento.
- Música de fondo.
- Control de volumen o persistencia del mute.
- Animación de explosión.
- Web Audio API.

Cada uno de estos, si se hace, va en su propia spec.
