# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Idioma

Siempre responde en español en este proyecto.

## Project state

This is an early-stage Arkanoid/Breakout browser game. So far the repo holds only assets and the spec-driven workflow skills. There is no `index.html`, game code, `package.json`, build, lint or test setup yet, and the directory is not a git repository. Don't invent commands for any of these. Check what exists before assuming.

## Workflow: spec-driven development

Features are meant to be built through two project skills (installed from `Klerith/fernando-skills`, pinned in `skills-lock.json`). The real files live in `.agents/skills/`, and `.claude/skills/` holds symlinks to them.

- `/spec <description>` asks clarifying questions, then writes `specs/NN-slug.md` with status `Draft`. It never writes code. `specs/` doesn't exist yet and is created on first use. The skill also seeds `specs/.spec-config.yml`.
- `/spec-impl <NN-slug>` implements a spec only if its status means "Approved". Only the human changes the status. It creates the branch `spec-NN-slug` and works one plan step at a time, pausing for review after each.
- `specs/.spec-config.yml` has two flags. `AutoCreateBranch` defaults to true. `AutoCommitSteps` defaults to false, and when true each step is committed as `spec-NN-step-MM`.
- `/spec-impl` runs `git` commands, so it needs a git repository. Run `git init` first.
- Implement what the spec says. Put changes to the plan into the spec, not into the code.
- Spec language and wording follow the existing specs (the user may write in Spanish).

## Assets and sprite system

`assets/spritesheet.js` is a plain global script, not an ES module. Load it with a `<script>` tag. It depends on the browser DOM and expects the page to sit at the repo root, because the image path `assets/spritesheet-breakout.png` is relative.

- `SPRITES` maps `paddle`, `ball` and `blocks.<color>` to source rectangles (`sx, sy, sw, sh`) in `spritesheet-breakout.png` (559x337). The block colors are gray, red, yellow, cyan, magenta, hotpink and green.
- `EXPLOSION_FRAMES.<color>` holds 4 frames per color for the block-break animation, and `EXPLOSION_DURATION` is 150 ms. `gray` reuses the red frames.
- `loadSpritesheet(cb)` must finish before anything is drawn. It copies the image onto an offscreen canvas and queues callbacks until it loads. `drawSprite` and `drawFrame` silently do nothing until then.
- `drawSprite(ctx, name, x, y, w, h)` takes block names with a `block_` prefix, such as `block_red`. `drawFrame(ctx, frame, x, y, w, h)` draws an explosion frame.
- Sounds are `assets/sounds/ball-bounce.mp3` and `assets/sounds/break-sound.mp3`.
