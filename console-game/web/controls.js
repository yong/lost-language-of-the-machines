// The controls for the 3D pages: a thumbstick, a pause button in the corner,
// and, only while paused, buttons that move time like a video player.
//
// The stick waits at the bottom of the screen, but you never have to aim for
// it: put a thumb down anywhere and it comes to you. Slide to steer, and slide
// another way to turn without lifting. Using the keyboard puts it away.
function makeControls(send) {
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  document.body.insertAdjacentHTML('beforeend', `
    <div id="corner">
      <button id="pause" data-key="p"></button>
      <button id="zoom" aria-label="See the whole maze"></button>
    </div>
    <div id="hands">
      <button id="again" data-key="r">Play again</button>
      <div id="time">
        <button id="restart" data-key="r">${icon('M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z')}Restart</button>
        <button id="back" data-key="," aria-label="Go back one frame">${icon('M17 5v14L7 12zM4 5h3v14H4z')}Back</button>
        <button id="play" data-key="p">${icon('M7 4v16l13-8z')}Play</button>
        <button id="next" data-key="." aria-label="Play one frame">${icon('M7 5v14l10-7zM17 5h3v14h-3z')}Next</button>
      </div>
      <div id="stick" aria-label="Thumbstick: slide to steer">
        <i data-way="w"></i><i data-way="a"></i><i data-way="s"></i><i data-way="d"></i>
        <b id="knob"></b>
      </div>
    </div>`);
  const $ = id => document.getElementById(id);
  const page = document.body.classList;
  let paused = false;
  let text = '';

  function draw() {
    // The game says "Press R" when it is over. Here that is a button.
    const over = text.includes('Press R');
    page.toggle('over', over);
    page.toggle('paused', paused && !over);
    $('pause').innerHTML = icon(paused ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
    $('pause').setAttribute('aria-label', paused ? 'Play' : 'Pause');
    let words = text.replace(/ Press R[^.]*\./, '');
    if (!page.contains('keyboard')) words = words.replace('Steer with the arrow keys.', 'Slide to steer.');
    if (paused && !over) words = words.split('\n')[0] + '\nPaused';
    if ($('say').textContent !== words) $('say').textContent = words;
  }

  function press(key) {
    // The same rules as the game's own loop, so the buttons change at once.
    if (key === 'p') paused = !paused;
    if (key === '.' || key === ',') paused = true;
    if (key === 'r') paused = false;
    if ('wasd'.includes(key)) {
      page.add('steered');
      for (const arrow of document.querySelectorAll('#stick i')) {
        arrow.classList.toggle('on', arrow.dataset.way === key);
      }
    }
    draw();
    send(key);
  }

  listenForKeys(press);
  addEventListener('keydown', e => {
    if (e.key === 'Enter' && page.contains('over') && e.target.tagName !== 'BUTTON') press('r');
    if (/^Arrow|^[wasd]$/i.test(e.key) && !page.contains('keyboard')) {
      page.add('keyboard');
      draw();
    }
  });

  const zoomIcon = near => icon(near
    ? 'M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z'
    : 'M8 3h2v7H3V8h5zM14 3h2v5h5v2h-7zM3 14h7v7H8v-5H3zM14 14h7v2h-5v5h-2z');
  $('zoom').innerHTML = zoomIcon(true);
  $('zoom').addEventListener('click', () => {
    const near = Blocks.zoom();
    $('zoom').innerHTML = zoomIcon(near);
    $('zoom').setAttribute('aria-label', near ? 'See the whole maze' : 'Get close');
  });

  // ---- The thumbstick ---------------------------------------------------------

  const REACH = 40;       // how far the knob slides
  const TURN = 18;        // how far a thumb slides to turn: short, so it feels quick
  const stick = $('stick');
  let thumb = null;       // which finger, where the stick's middle is, which way

  function down(e, middle) {
    if (thumb || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.pointerType !== 'mouse') page.remove('keyboard');
    const rest = stick.getBoundingClientRect();
    const home = { x: rest.x + rest.width / 2, y: rest.y + rest.height / 2 };
    thumb = { id: e.pointerId, x: middle ? home.x : e.clientX, y: middle ? home.y : e.clientY, home, way: null };
    thumb.turnX = thumb.x;
    thumb.turnY = thumb.y;
    e.currentTarget.setPointerCapture(e.pointerId);
    page.add('holding');
    slide(e);
    draw();
  }

  function slide(e) {
    if (!thumb || e.pointerId !== thumb.id) return;
    let dx = e.clientX - thumb.x;
    let dy = e.clientY - thumb.y;
    const far = Math.hypot(dx, dy);
    if (far > REACH) {
      // The stick trails along behind the thumb, so turning back is quick.
      thumb.x += dx * (1 - REACH / far);
      thumb.y += dy * (1 - REACH / far);
      dx *= REACH / far;
      dy *= REACH / far;
    }
    stick.style.transform = `translate(${thumb.x - thumb.home.x}px, ${thumb.y - thumb.home.y}px)`;
    $('knob').style.transform = `translate(${dx}px, ${dy}px)`;

    // Which way? Judged from a point close behind the thumb.
    let ax = e.clientX - thumb.turnX;
    let ay = e.clientY - thumb.turnY;
    const slid = Math.hypot(ax, ay);
    if (slid < 12) return;
    if (slid > TURN) {
      thumb.turnX += ax * (1 - TURN / slid);
      thumb.turnY += ay * (1 - TURN / slid);
    }
    // A thumb on the diagonal keeps the way it had, instead of flickering.
    const wasAcross = thumb.way === 'a' || thumb.way === 'd';
    const lean = thumb.way === null ? 1 : wasAcross ? 1.3 : 1 / 1.3;
    const way = Math.abs(ax) * lean > Math.abs(ay) ? (ax < 0 ? 'a' : 'd') : (ay < 0 ? 'w' : 's');
    if (way !== thumb.way) {
      thumb.way = way;
      press(way);
    }
  }

  function up(e) {
    if (!thumb || e.pointerId !== thumb.id) return;
    thumb = null;
    page.remove('holding');
    stick.style.transform = $('knob').style.transform = '';
  }

  for (const [surface, middle] of [[$('view'), false], [stick, true]]) {
    surface.addEventListener('pointerdown', e => down(e, middle));
    surface.addEventListener('pointermove', slide);
    surface.addEventListener('pointerup', up);
    surface.addEventListener('pointercancel', up);
    surface.addEventListener('contextmenu', e => e.preventDefault());
  }

  draw();
  return {
    say(words) { text = words; draw(); },
    setPaused(now) { if (paused !== now) { paused = now; draw(); } },
    // Programs that never read a key, like HelloBlocks, need no controls.
    show(wanted) { page.toggle('nokeys', !wanted); },
  };
}
