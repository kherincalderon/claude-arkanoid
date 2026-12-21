// Constantes de juego
const CANVAS = { width: 640, height: 480 };
const LIVES_START = 3;
const LAUNCH_DELAY = 1000; // ms
const MAX_DT = 1 / 30;     // s, evita el efecto túnel

const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

let lastTime = 0;

function update( dt ) {
  // La lógica del juego se agrega en los pasos siguientes.
}

function draw() {
  ctx.clearRect( 0, 0, CANVAS.width, CANVAS.height );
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
