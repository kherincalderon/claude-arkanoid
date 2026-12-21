# Arkanoid

Juego de Arkanoid/Breakout para el navegador, hecho solo con HTML, Canvas y JavaScript. Sin dependencias ni build.

## Cómo jugar

Abre `index.html` en el navegador. Si el navegador bloquea la carga de la imagen, sirve la carpeta con un servidor estático, por ejemplo:

```sh
python3 -m http.server 8000
```

y visita `http://localhost:8000`.

## Controles

| Acción | Control |
| --- | --- |
| Mover la paleta | Flechas izquierda/derecha, `A`/`D` o el mouse |
| Reiniciar (Game Over / victoria) | `Espacio` o clic |

La pelota sale sola 1 segundo después de pegarse a la paleta.

## Reglas

- 7 filas x 10 columnas de bloques; cada fila vale distinto: gris 70, rojo 60, amarillo 50, cian 40, magenta 30, rosa 20, verde 10.
- 3 vidas. Pierdes una cuando la pelota cae por el borde inferior.
- El ángulo de rebote depende de dónde golpea la pelota en la paleta.
- Ganas al destruir todos los bloques.

## Estructura

```
index.html            Canvas 640x480 y carga de scripts
game.js               Lógica del juego (estado, bucle, colisiones, HUD)
assets/
  spritesheet.js      Sprites y funciones de dibujo (script global)
  spritesheet-breakout.png
  sounds/             Sonidos (aún sin usar)
specs/                Especificaciones del proyecto
```

## Desarrollo con specs

Las funcionalidades se construyen con el flujo spec-driven (`/spec` y `/spec-impl`). El MVP está en `specs/01-mvp-arkanoid.md`.

## Pendiente

Sonidos, animación de explosión, power-ups, varios niveles, menú y pausa, high score y soporte táctil.
