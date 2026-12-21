// Constantes de juego
const CANVAS = { width: 640, height: 480 };
const LIVES_START = 3;
const LAUNCH_DELAY = 1000; // ms
const MAX_DT = 1 / 30;     // s, evita el efecto túnel

const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

const PADDLE = { w: 96, h: 16, speed: 420 }; // speed en px/s

const BALL = { size: 16, vx: 180, vy: -240 }; // velocidad inicial en px/s

const BALL_SPEED = Math.hypot( BALL.vx, BALL.vy ); // px/s, constante tras cada rebote
const MAX_BOUNCE_ANGLE = Math.PI / 3; // 60° respecto a la vertical (garantiza vy mínimo)

const BLOCK_ROWS = [ // de arriba hacia abajo
  { color: 'gray',    points: 70 },
  { color: 'red',     points: 60 },
  { color: 'yellow',  points: 50 },
  { color: 'cyan',    points: 40 },
  { color: 'magenta', points: 30 },
  { color: 'hotpink', points: 20 },
  { color: 'green',   points: 10 },
];
const BLOCK = { w: 56, h: 20, gap: 4, cols: 10, top: 60 };

function createBlocks() {
  const gridW = BLOCK.cols * BLOCK.w + ( BLOCK.cols - 1 ) * BLOCK.gap;
  const left = ( CANVAS.width - gridW ) / 2;
  const blocks = [];
  BLOCK_ROWS.forEach( ( row, r ) => {
    for ( let c = 0; c < BLOCK.cols; c++ ) {
      blocks.push( {
        x: left + c * ( BLOCK.w + BLOCK.gap ),
        y: BLOCK.top + r * ( BLOCK.h + BLOCK.gap ),
        w: BLOCK.w,
        h: BLOCK.h,
        color: row.color,
        points: row.points,
        alive: true,
      } );
    }
  } );
  return blocks;
}

const SOUND_FILES = {
  bounce: 'assets/sounds/ball-bounce.mp3',
  brk:    'assets/sounds/break-sound.mp3',
};

const sounds = {
  bounce: new Audio( SOUND_FILES.bounce ),
  brk:    new Audio( SOUND_FILES.brk ),
};

// Única puerta de entrada al audio. Nunca debe romper la partida.
function playSound( name ) {
  if ( state.muted || !sounds[ name ] ) return;
  try {
    // Clonar permite solapar reproducciones sin esperar a que termine la anterior.
    const p = sounds[ name ].cloneNode().play();
    if ( p ) p.catch( () => {} );
  } catch ( e ) { /* audio es un extra: se ignora cualquier fallo */ }
}

const state = {
  mode: 'ready', // 'ready' | 'playing' | 'gameover' | 'win'
  muted: false,  // true = no suena nada; se alterna con la tecla M
  score: 0,
  lives: LIVES_START,
  launchAt: 0,   // timestamp en ms en que la pelota sale sola
  blocks: createBlocks(),
  ball: { x: 0, y: 0, w: BALL.size, h: BALL.size, vx: 0, vy: 0 },
  paddle: {
    x: ( CANVAS.width - PADDLE.w ) / 2,
    y: CANVAS.height - 40,
    w: PADDLE.w,
    h: PADDLE.h,
    speed: PADDLE.speed,
  },
};

// Pega la pelota a la paleta y programa el lanzamiento automático.
function resetBall() {
  state.mode = 'ready';
  state.launchAt = performance.now() + LAUNCH_DELAY;
  state.ball.vx = 0;
  state.ball.vy = 0;
  stickBallToPaddle();
}

function stickBallToPaddle() {
  const { ball, paddle } = state;
  ball.x = paddle.x + ( paddle.w - ball.w ) / 2;
  ball.y = paddle.y - ball.h;
}

let lastTime = 0;

// --- Entrada ---
const keys = {};

window.addEventListener( 'keydown', ( e ) => {
  keys[ e.code ] = true;
  if ( e.code === 'Space' ) {
    e.preventDefault();
    if ( isGameEnded() ) restartGame();
  }
  if ( e.code === 'ArrowLeft' || e.code === 'ArrowRight' ) e.preventDefault();
  if ( e.code === 'KeyM' && !e.repeat ) state.muted = !state.muted;
} );

window.addEventListener( 'keyup', ( e ) => {
  keys[ e.code ] = false;
} );

canvas.addEventListener( 'mousemove', ( e ) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = ( e.clientX - rect.left ) * ( CANVAS.width / rect.width );
  state.paddle.x = mouseX - state.paddle.w / 2;
  clampPaddle();
} );

// Reinicia puntaje, vidas y bloques.
function restartGame() {
  state.score = 0;
  state.lives = LIVES_START;
  state.blocks = createBlocks();
  resetBall();
}

function isGameEnded() {
  return state.mode === 'gameover' || state.mode === 'win';
}

canvas.addEventListener( 'click', () => {
  if ( isGameEnded() ) restartGame();
} );

function clampPaddle() {
  const p = state.paddle;
  p.x = Math.max( 0, Math.min( CANVAS.width - p.w, p.x ) );
}

function update( dt ) {
  const p = state.paddle;
  const left = keys.ArrowLeft || keys.KeyA;
  const right = keys.ArrowRight || keys.KeyD;
  if ( left && !right ) p.x -= p.speed * dt;
  if ( right && !left ) p.x += p.speed * dt;
  clampPaddle();

  const ball = state.ball;
  if ( state.mode === 'ready' ) {
    stickBallToPaddle();
    if ( performance.now() >= state.launchAt ) {
      state.mode = 'playing';
      ball.vx = BALL.vx;
      ball.vy = BALL.vy;
    }
  } else if ( state.mode === 'playing' ) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Paredes izquierda y derecha
    if ( ball.x < 0 ) {
      ball.x = 0;
      ball.vx = Math.abs( ball.vx );
      playSound( 'bounce' );
    } else if ( ball.x + ball.w > CANVAS.width ) {
      ball.x = CANVAS.width - ball.w;
      ball.vx = -Math.abs( ball.vx );
      playSound( 'bounce' );
    }
    // Techo
    if ( ball.y < 0 ) {
      ball.y = 0;
      ball.vy = Math.abs( ball.vy );
      playSound( 'bounce' );
    }

    // Paleta: el ángulo depende del punto de impacto
    const p = state.paddle;
    const hitsPaddle =
      ball.vy > 0 &&
      ball.x + ball.w > p.x && ball.x < p.x + p.w &&
      ball.y + ball.h > p.y && ball.y + ball.h < p.y + p.h + ball.vy * dt + 1;
    if ( hitsPaddle ) {
      const ballCenter = ball.x + ball.w / 2;
      const offset = Math.max( -1, Math.min( 1, ( ballCenter - ( p.x + p.w / 2 ) ) / ( p.w / 2 ) ) );
      const angle = offset * MAX_BOUNCE_ANGLE; // 0 = vertical
      ball.vx = BALL_SPEED * Math.sin( angle );
      ball.vy = -BALL_SPEED * Math.cos( angle );
      ball.y = p.y - ball.h;
      playSound( 'bounce' );
    }

    // Borde inferior: se pierde una vida y la pelota vuelve a la paleta
    if ( ball.y > CANVAS.height ) {
      state.lives--;
      if ( state.lives <= 0 ) {
        state.mode = 'gameover';
      } else {
        resetBall();
      }
      return;
    }

    // Bloques: como máximo uno por frame; se elige el de mayor solapamiento
    let hit = null;
    let hitArea = 0;
    for ( const bl of state.blocks ) {
      if ( !bl.alive ) continue;
      const ox = Math.min( ball.x + ball.w, bl.x + bl.w ) - Math.max( ball.x, bl.x );
      const oy = Math.min( ball.y + ball.h, bl.y + bl.h ) - Math.max( ball.y, bl.y );
      if ( ox > 0 && oy > 0 && ox * oy > hitArea ) {
        hit = bl;
        hitArea = ox * oy;
      }
    }
    if ( hit ) {
      hit.alive = false;
      state.score += hit.points;
      playSound( 'brk' );
      if ( state.blocks.every( ( bl ) => !bl.alive ) ) {
        state.mode = 'win';
        return;
      }

      // Rebote por el eje de menor penetración
      const ox = Math.min( ball.x + ball.w, hit.x + hit.w ) - Math.max( ball.x, hit.x );
      const oy = Math.min( ball.y + ball.h, hit.y + hit.h ) - Math.max( ball.y, hit.y );
      if ( ox < oy ) {
        const fromLeft = ball.x + ball.w / 2 < hit.x + hit.w / 2;
        ball.x += fromLeft ? -ox : ox;
        ball.vx = fromLeft ? -Math.abs( ball.vx ) : Math.abs( ball.vx );
      } else {
        const fromTop = ball.y + ball.h / 2 < hit.y + hit.h / 2;
        ball.y += fromTop ? -oy : oy;
        ball.vy = fromTop ? -Math.abs( ball.vy ) : Math.abs( ball.vy );
      }
    }
  }
}

function draw() {
  ctx.clearRect( 0, 0, CANVAS.width, CANVAS.height );
  for ( const bl of state.blocks ) {
    if ( bl.alive ) drawSprite( ctx, 'block_' + bl.color, bl.x, bl.y, bl.w, bl.h );
  }
  drawHUD();
  const p = state.paddle;
  drawSprite( ctx, 'paddle', p.x, p.y, p.w, p.h );
  const b = state.ball;
  drawSprite( ctx, 'ball', b.x, b.y, b.w, b.h );
  if ( isGameEnded() ) drawEndScreen();
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '16px monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText( 'Puntaje: ' + state.score, 12, 12 );
  ctx.textAlign = 'right';
  ctx.fillText( 'Vidas: ' + state.lives, CANVAS.width - 12, 12 );
  ctx.textAlign = 'center';
  ctx.fillText( 'Sonido: ' + ( state.muted ? 'OFF' : 'ON' ), CANVAS.width / 2, 12 );
}

function drawEndScreen() {
  const win = state.mode === 'win';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect( 0, 0, CANVAS.width, CANVAS.height );
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px monospace';
  ctx.fillText( win ? '¡VICTORIA!' : 'GAME OVER', CANVAS.width / 2, CANVAS.height / 2 - 40 );
  ctx.font = '24px monospace';
  ctx.fillText( 'Puntaje final: ' + state.score, CANVAS.width / 2, CANVAS.height / 2 + 10 );
  ctx.font = '16px monospace';
  ctx.fillText( 'Espacio o clic para reiniciar', CANVAS.width / 2, CANVAS.height / 2 + 50 );
}

function loop( now ) {
  const dt = Math.min( ( now - lastTime ) / 1000, MAX_DT );
  lastTime = now;
  update( dt );
  draw();
  requestAnimationFrame( loop );
}

// El bucle arranca solo cuando el spritesheet ya cargó.
loadSpritesheet( () => {
  resetBall();
  lastTime = performance.now();
  requestAnimationFrame( loop );
} );
