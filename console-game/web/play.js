// Keys, buttons and swipes, and the loop that plays the game in a web page.

// Calls send('w') and so on, whichever way the player asked for it.
function listenForKeys(surface, send) {
  const arrows = { ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = arrows[e.key] ?? e.key.toLowerCase();
    if (key.length === 1 && 'wasdpr.,'.includes(key)) {
      send(key);
      e.preventDefault();
    }
  });

  // Holding Back or Next keeps going, like holding a key on a keyboard.
  let holding;
  const letGo = () => clearInterval(holding);
  for (const button of document.querySelectorAll('button[data-key]')) {
    const key = button.dataset.key;
    button.addEventListener('pointerdown', () => {
      send(key);
      letGo();
      if (key === ',' || key === '.') {
        const since = Date.now();
        holding = setInterval(() => { if (Date.now() - since > 350) send(key); }, 140);
      }
    });
    // Enter or Space on a focused button arrives as a click with no pointer.
    button.addEventListener('click', e => { if (e.detail === 0) send(key); });
    button.addEventListener('contextmenu', e => e.preventDefault());
  }
  for (const end of ['pointerup', 'pointercancel', 'blur']) addEventListener(end, letGo);

  // Swipe to steer. Keep the finger down to turn again.
  let from = null;
  surface.addEventListener('pointerdown', e => {
    from = { x: e.clientX, y: e.clientY };
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    send(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'a' : 'd') : (dy < 0 ? 'w' : 's'));
    from = { x: e.clientX, y: e.clientY };
  });
  for (const end of ['pointerup', 'pointercancel']) surface.addEventListener(end, () => { from = null; });
}

// The same loop as Main.java. draw(game, paused) is called after every frame.
function startGame(surface, draw) {
  let game, moves, steer, paused;
  let key = ' ';          // the last key since the previous frame

  function replay(list) {
    moves = list;
    game = new Game();
    for (const move of moves) game.playFrame(move);
  }

  function show() {
    document.getElementById('pause').textContent = paused ? 'Play' : 'Pause';
    draw(game, paused);
  }

  function loop() {
    if (document.hidden) return;
    let playOneFrame = false;
    if ('wasd'.includes(key)) steer = key;
    if (key === 'p') paused = !paused;
    if (key === '.') {
      paused = true;
      playOneFrame = true;
    }
    if (key === ',' && moves.length > 0) {
      paused = true;
      replay(moves.slice(0, -1));
    }
    if (key === 'r') {
      replay('');
      steer = ' ';
      paused = false;
    }
    key = ' ';
    if (!paused) playOneFrame = true;
    if (steer === ' ' || game.isOver()) playOneFrame = false;
    if (playOneFrame) {
      game.playFrame(steer);
      moves += steer;
    }
    show();
  }

  // The moves are the whole game, so they are all that needs saving.
  function start(saved) {
    replay(saved?.moves ?? '');
    steer = saved?.steer ?? ' ';
    paused = saved?.paused ?? false;
    show();
    listenForKeys(surface, pressed => { key = pressed; });
    setInterval(loop, 140);
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ moves, steer, paused: true }));
  if (hot?.ready) hot.ready(start); else start(hot?.data);
}
