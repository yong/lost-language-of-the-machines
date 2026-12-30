// Steering with a finger. Put a thumb down anywhere and slide: the stick comes
// to you. Slide another way to turn without lifting.
function makeStick(stage, surface, send) {
  const REACH = 34;       // how far the knob slides
  const TURN = 18;        // how far a thumb slides to turn: short, so it feels quick
  const stick = document.getElementById('stick'), knob = stick.firstElementChild;
  let thumb = null;

  surface.addEventListener('pointerdown', e => {
    if (thumb || e.pointerType === 'mouse' || !document.body.classList.contains('play')) return;
    thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, turnX: e.clientX, turnY: e.clientY, way: null };
    stick.hidden = false;
    slide(e);
  });
  surface.addEventListener('pointermove', slide);
  for (const end of ['pointerup', 'pointercancel']) {
    surface.addEventListener(end, e => {
      if (e.pointerId !== thumb?.id) return;
      if (thumb.way) send({ up: 'all' });
      thumb = null;
      stick.hidden = true;
    });
  }

  function slide(e) {
    if (e.pointerId !== thumb?.id) return;
    let dx = e.clientX - thumb.x, dy = e.clientY - thumb.y;
    const far = Math.hypot(dx, dy);
    if (far > REACH) {
      // The stick trails along behind the thumb, so turning back is quick.
      thumb.x += dx * (1 - REACH / far);
      thumb.y += dy * (1 - REACH / far);
      dx *= REACH / far;
      dy *= REACH / far;
    }
    const box = stage.getBoundingClientRect();
    stick.style.left = thumb.x - box.x + 'px';
    stick.style.top = thumb.y - box.y + 'px';
    knob.style.transform = `translate(${dx}px, ${dy}px)`;

    // Which way? Judged from a point close behind the thumb.
    const ax = e.clientX - thumb.turnX, ay = e.clientY - thumb.turnY;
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
    if (way === thumb.way) return;
    thumb.way = way;
    send({ down: way.charCodeAt(0) });
  }
}
