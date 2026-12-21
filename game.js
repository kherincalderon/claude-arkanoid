// Constantes de juego
const CANVAS = { width: 640, height: 480 };
const LIVES_START = 3;
const LAUNCH_DELAY = 1000; // ms
const MAX_DT = 1 / 30;     // s, evita el efecto túnel

const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

const PADDLE = { w: 96, h: 16, speed: 420 }; // speed en px/s

const state = {
  paddle: {
    x: ( CANVAS.width - PADDLE.w ) / 2,
    y: CANVAS.height - 40,
    w: PADDLE.w,
    h: PADDLE.h,
    speed: PADDLE.speed,
  },
};

let lastTime = 0;

// --- Entrada ---
const keys = {};

window.addEventListener( 'keydown', ( e ) => {
  keys[ e.code ] = true;
  if ( e.code === 'ArrowLeft' || e.code === 'ArrowRight' ) e.preventDefault();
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
}

function draw() {
  ctx.clearRect( 0, 0, CANVAS.width, CANVAS.height );
  const p = state.paddle;
  drawSprite( ctx, 'paddle', p.x, p.y, p.w, p.h );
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
  lastTime = performance.now();
  requestAnimationFrame( loop );
} );
