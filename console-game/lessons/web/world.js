// THE DRAWING HALF OF World.java. It knows only coloured boxes made of small
// cubes, standing on squared paper. picture(text) reads one picture:
//
//   box x y z width height depth color
//   go x y z       the boxes that follow start here, and are one thing
//   turn x z way   the boxes that follow, on that square, are one living thing
//   say words      picture number
//
// Programs that turn things or read keys get scenery: an island in the sea. The
// rest get squared paper, for counting.
const World = (() => {
  THREE.ColorManagement.legacyMode = false;

  let steering = false;              // the program reads keys: follow the last thing turned
  let scenic = false;
  let paper, sea, island;
  let scene, camera, renderer, sun, canvas, skin, smooth, glowing, pointer;
  const SQUARE = 16;                  // small cubes along one square
  const N = 16;                       // the world is kept in chunks, 16 each way
  let chunks = new Map();             // "cx,cy,cz" -> { at, data, mesh }
  let seen = null;                    // the space used so far, so the camera can fit it in

  // ---- Boxes to small cubes -------------------------------------------------

  const spare = [];
  function emptyChunk() {
    const data = spare.pop();
    return data ? data.fill(0) : new Uint32Array(N * N * N);
  }

  // Paints every box into the small cubes. A later box covers an earlier one.
  function fill(boxes) {
    const next = new Map();
    for (const [x, y, z, w, h, d, color] of boxes) {
      for (let cx = Math.floor(x / N); cx * N < x + w; cx++) {
        for (let cy = Math.floor(y / N); cy * N < y + h; cy++) {
          for (let cz = Math.floor(z / N); cz * N < z + d; cz++) {
            const key = cx + ',' + cy + ',' + cz;
            let chunk = next.get(key);
            if (!chunk) next.set(key, chunk = { at: [cx, cy, cz], data: emptyChunk(), mesh: null });
            const x0 = Math.max(0, x - cx * N), x1 = Math.min(N, x + w - cx * N);
            const y0 = Math.max(0, y - cy * N), y1 = Math.min(N, y + h - cy * N);
            const z0 = Math.max(0, z - cz * N), z1 = Math.min(N, z + d - cz * N);
            for (let b = y0; b < y1; b++) {
              for (let c = z0; c < z1; c++) {
                const row = (b * N + c) * N;
                chunk.data.fill(color + 1, row + x0, row + x1);   // 0 means empty
              }
            }
          }
        }
      }
    }
    return next;
  }

  // The smallest space holding every small cube that changed, or null.
  function changed(a, b) {
    const low = [N, N, N], high = [-1, -1, -1];
    for (let i = 0; i < b.length; i++) {
      if ((a ? a[i] : 0) === b[i]) continue;
      const at = [i & 15, i >> 8, (i >> 4) & 15];
      for (let k = 0; k < 3; k++) {
        if (at[k] < low[k]) low[k] = at[k];
        if (at[k] > high[k]) high[k] = at[k];
      }
    }
    return high[0] < 0 ? null : { low, high };
  }

  let builtFrom = null, dropped = [];
  function update(boxes, key) {
    if (key === builtFrom) return;      // usually only the living things moved
    const now = new Set(boxes.map(String));
    const gone = dropped.filter(b => !now.has(String(b)));
    if (scenic && gone.length && gone.length < 9 && boxes.length + gone.length === dropped.length) burst(gone);
    dropped = boxes;
    builtFrom = key;
    const next = fill(boxes);
    // Only chunks that changed are rebuilt. A change at the very edge also
    // reaches next door, because soft shadows in corners cross the join.
    const dirty = new Set();
    const touch = ([x, y, z], space) => {
      if (!space) return;
      const from = space.low.map(n => (n === 0 ? -1 : 0));
      const to = space.high.map(n => (n === N - 1 ? 1 : 0));
      for (let a = from[0]; a <= to[0]; a++) {
        for (let b = from[1]; b <= to[1]; b++) {
          for (let c = from[2]; c <= to[2]; c++) dirty.add((x + a) + ',' + (y + b) + ',' + (z + c));
        }
      }
    };
    for (const [key, chunk] of next) {
      const old = chunks.get(key);
      if (old) chunk.mesh = old.mesh;
      touch(chunk.at, changed(old?.data, chunk.data));
    }
    for (const [key, old] of chunks) {
      if (!next.has(key)) {
        touch(old.at, changed(null, old.data));
        drop(old.mesh);
      }
      spare.push(old.data);
    }
    chunks = next;
    for (const key of dirty) {
      const chunk = chunks.get(key);
      if (chunk) build(chunk, chunks, scene);
    }
  }

  function drop(mesh) {
    if (!mesh) return;
    mesh.removeFromParent();
    mesh.geometry.dispose();
  }

  // ---- Small cubes to triangles ---------------------------------------------

  const P = N + 2;                    // a chunk with one extra cube all round
  const padded = new Uint32Array(P * P * P);
  const paint = new Map();
  const mixed = new THREE.Color();
  function linear(color) {
    let c = paint.get(color);
    if (!c) {
      mixed.setHex(color);
      paint.set(color, c = [mixed.r, mixed.g, mixed.b]);
    }
    return c;
  }

  // Each side of a cube: which way it faces, and its two edge directions
  const SIDES = [
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
  ];
  const step = ([x, y, z]) => (y * P + z) * P + x;
  const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const SHADE = [0.5, 0.68, 0.84, 1];

  // A little grain, the same every time, so big flat things don't look like plastic
  function grain(x, y, z) {
    const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    if (!scenic) return 1 + (n - Math.floor(n) - 0.5) * 0.08;
    return 1 + (n - Math.floor(n) - 0.5) * 0.2;
  }

  function build(chunk, chunks, parent) {
    const [cx, cy, cz] = chunk.at;
    for (let y = -1; y <= N; y++) {
      for (let z = -1; z <= N; z++) {
        const edge = y < 0 || y === N || z < 0 || z === N;
        for (let x = -1; x <= N; x++) {
          const i = ((y + 1) * P + z + 1) * P + x + 1;
          if (!edge && x >= 0 && x < N) {
            padded[i] = chunk.data[(y * N + z) * N + x];
          } else {
            const other = chunks.get((cx + (x < 0 ? -1 : x === N ? 1 : 0)) + ',' +
              (cy + (y < 0 ? -1 : y === N ? 1 : 0)) + ',' + (cz + (z < 0 ? -1 : z === N ? 1 : 0)));
            padded[i] = other ? other.data[((y & 15) * N + (z & 15)) * N + (x & 15)] : 0;
          }
        }
      }
    }

    const points = [], normals = [], colors = [], uvs = [], order = [];
    for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
      const i = ((y + 1) * P + z + 1) * P + x + 1;
      if (!padded[i]) continue;
      const rough = grain(cx * N + x, cy * N + y, cz * N + z);
      const [r, g, b] = linear(padded[i] - 1).map(c => c * rough);
      for (const [face, u, v] of SIDES) {
        const front = i + step(face);
        if (face[1] < 0 && cy * N + y === 0) continue;   // nobody looks from below
        if (padded[front]) continue;           // hidden behind another cube
        const first = points.length / 3;
        const su = step(u), sv = step(v);
        const light = [];
        for (const [a, c] of CORNERS) {
          // A corner is darker the more cubes crowd round it.
          const one = padded[front + su * a] ? 1 : 0;
          const two = padded[front + sv * c] ? 1 : 0;
          const far = padded[front + su * a + sv * c] ? 1 : 0;
          const level = one && two ? 0 : 3 - one - two - far;
          light.push(level);
          for (let k = 0; k < 3; k++) {
            points.push([x, y, z][k] + 0.5 + (face[k] + u[k] * a + v[k] * c) / 2);
            normals.push(face[k]);
          }
          colors.push(r * SHADE[level], g * SHADE[level], b * SHADE[level]);
          uvs.push((a + 1) / 2, (c + 1) / 2);
        }
        // Split the square along the diagonal that keeps the shading even.
        if (light[0] + light[2] >= light[1] + light[3]) {
          order.push(first, first + 1, first + 2, first, first + 2, first + 3);
        } else {
          order.push(first + 1, first + 2, first + 3, first + 1, first + 3, first);
        }
      }
    }

    drop(chunk.mesh);
    chunk.mesh = null;
    if (!order.length) return;
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    shape.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    shape.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    shape.setIndex(order);
    const mesh = new THREE.Mesh(shape, scenic ? smooth : skin);
    mesh.position.set(cx * N, cy * N, cz * N);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    chunk.mesh = mesh;
  }

  // ---- Living things ----------------------------------------------------------

  let things = [];
  const shapes = new Map();          // every pose, built once
  // Going sideways they turn a little towards us, so we always see a face.
  const ANGLE = { d: -0.85, w: Math.PI / 2, a: Math.PI + 0.85, s: -Math.PI / 2 };

  function shape(boxes) {
    const key = boxes.join(';');
    let pose = shapes.get(key);
    if (!pose) {
      if (shapes.size > 200) {
        for (const old of shapes.values()) old.children.forEach(mesh => mesh.geometry.dispose());
        shapes.clear();
      }
      pose = new THREE.Group();
      const parts = fill(boxes);
      for (const part of parts.values()) build(part, parts, pose);
      pose.children.forEach(mesh => mesh.position.add(new THREE.Vector3(-SQUARE / 2, 0, -SQUARE / 2)));
      shapes.set(key, pose);
    }
    return pose;
  }

  // Is there grass to stand on?
  function floor(x, z) {
    const solid = y => {
      const chunk = chunks.get(Math.floor(x / N) + ',' + Math.floor(y / N) + ',' + Math.floor(z / N));
      return chunk ? chunk.data[((y & 15) * N + (z & 15)) * N + (x & 15)] : 0;
    };
    return solid(0) && !solid(1) ? 1 : 0;
  }

  // Things after "go" are drawn looking at you.
  function looks(x, z) {
    if (Math.abs(x) + Math.abs(z) < 0.1) return null;
    if (Math.abs(x) >= Math.abs(z)) return x > 0 ? 0.72 : -0.72;
    return z > 0 ? 0 : Math.PI;
  }

  function setThings(list, now) {
    // Each thing is whichever one stood closest to this spot last time, and
    // starts with the same color: a cat on a bottle is still the cat.
    const before = new Set(things);
    things = list.map(({ x, y = 0, z, way, boxes }) => {
      let thing = null, near = SQUARE * 2;
      for (const old of before) {
        const far = Math.hypot(old.to.x - x - SQUARE / 2, old.to.z - z - SQUARE / 2);
        if (far < near && old.color === boxes[0]?.[6]) [thing, near] = [old, far];
      }
      before.delete(thing);
      if (!thing) {
        thing = { root: new THREE.Group(), spin: new THREE.Group(), moved: -1e9, born: now };
        thing.root.add(thing.spin);
        scene.add(thing.root);
      }
      const to = new THREE.Vector3(x + SQUARE / 2, y + floor(x + SQUARE / 2, z + SQUARE / 2), z + SQUARE / 2);
      // Nobody said which way it looks? Then it looks where it is going.
      const angle = way ? ANGLE[way] : thing.to ? looks(to.x - thing.to.x, to.z - thing.to.z) ?? thing.angle : 0;
      const jump = !thing.to;
      if (jump) {
        thing.root.position.copy(to);
        thing.spin.rotation.y = angle;
      } else if (thing.to.distanceTo(to) > 0.1) {
        thing.moved = now;
      }
      thing.gap = Math.min(200, Math.max(16, now - (thing.since ?? now)));
      thing.from = thing.root.position.clone();
      thing.from.y = to.y;
      thing.to = to;
      thing.since = now;
      thing.angle = angle;
      thing.boxes = boxes;
      thing.color = boxes[0]?.[6];
      const pose = shape(boxes);
      if (thing.key !== pose) {
        thing.key = pose;
        thing.spin.clear();
        for (const mesh of pose.children) {
          const copy = new THREE.Mesh(mesh.geometry, glowing);
          copy.position.copy(mesh.position);
          copy.castShadow = copy.receiveShadow = true;
          thing.spin.add(copy);
        }
      }
      return thing;
    });
    // One thing gone and nothing new? It was eaten, so crumbs fly.
    if (things.length && before.size === 1 && things.every(thing => thing.since !== thing.born)) {
      const [eaten] = before;
      burst(eaten.boxes.map(([x, y, z, ...rest]) => [x + eaten.to.x - SQUARE / 2, y, z + eaten.to.z - SQUARE / 2, ...rest]));
    }
    before.forEach(thing => thing.root.removeFromParent());
  }

  function moveThings(now, seconds) {
    for (const thing of things) {
      // Glide to the new spot, turn smoothly, and bounce a little while walking.
      const t = Math.min(1, Math.max(0, (now - thing.since) / thing.gap));
      thing.root.position.lerpVectors(thing.from, thing.to, t);
      if (now - thing.moved < 120) thing.root.position.y += Math.abs(Math.sin(now / 75)) * 1.2;
      let turn = thing.angle - thing.spin.rotation.y;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      thing.spin.rotation.y += turn * Math.min(1, seconds * 18);
      // We look down from high up, so lean back to show a face and not a hat.
      // Things that have never moved lean back more, and rock: pick me up!
      const still = thing.moved < 0;
      const lean = Math.max(0, tiltNow - 0.5) * (still ? 1.15 : 0.35);
      thing.root.rotation.x += (-lean - thing.root.rotation.x) * Math.min(1, seconds * 8);
      thing.root.position.y -= thing.root.rotation.x * 6;   // or its head is in the wall behind
      thing.root.rotation.z = still ? Math.sin(now / 330 + thing.to.x) * 0.09 : 0;
    }
  }

  // Something was taken away: a few crumbs fly.
  let crumbs = [];
  const crumbShape = new THREE.BoxGeometry(1.5, 1.5, 1.5);
  function burst(boxes) {
    for (let i = 0; i < 14; i++) {
      const [x, y, z, w, h, d, color] = boxes[i % boxes.length];
      const crumb = new THREE.Mesh(crumbShape, new THREE.MeshLambertMaterial({ color }));
      crumb.position.set(x + w / 2, y + h / 2 + 4, z + d / 2);
      crumb.userData = { x: Math.cos(i * 0.9) * 26, y: 52 + (i % 3) * 14, z: Math.sin(i * 0.9) * 26 };
      crumb.castShadow = true;
      scene.add(crumb);
      crumbs.push(crumb);
    }
  }
  function moveCrumbs(seconds) {
    crumbs = crumbs.filter(crumb => {
      const v = crumb.userData;
      v.y -= 190 * seconds;
      crumb.position.x += v.x * seconds;
      crumb.position.y += v.y * seconds;
      crumb.position.z += v.z * seconds;
      if (crumb.position.y > 0) return true;
      crumb.removeFromParent();
      crumb.material.dispose();
      return false;
    });
  }

  // ---- Squared paper and its numbers ----------------------------------------

  function drawing(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }

  const PAPER = 0xf4f7fb;
  const AXIS = { x: '#d62839', y: '#1c8a3a', z: '#1f5fd0' };
  let numbers = new THREE.Group();

  function label(words, color, high) {
    const map = drawing(128, g => {
      g.fillStyle = color;
      g.font = 'bold 62px ui-monospace, Menlo, Consolas, monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(words, 64, 68, 124);
    });
    if (high) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map }));
      sprite.scale.setScalar(8);
      return sprite;
    }
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(8, 8),
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    flat.rotation.x = -Math.PI / 2;
    return flat;
  }

  function drawNumbers() {
    scene.remove(numbers);
    if (scenic) return;
    numbers.traverse(n => { n.material?.map?.dispose(); n.material?.dispose(); });
    numbers = new THREE.Group();
    const put = (words, axis, x, y, z) => {
      const n = label(words, AXIS[axis], axis === 'y');
      n.position.set(x, y, z);
      numbers.add(n);
    };
    const down = n => Math.floor(n / SQUARE) * SQUARE, up = n => Math.ceil(n / SQUARE) * SQUARE;
    const x0 = down(seen.x0), x1 = up(seen.x1), z0 = down(seen.z0), z1 = up(seen.z1);
    const gap = Math.max(1, Math.ceil((x1 - x0) / 192)) * SQUARE;
    for (let x = x0; x <= x1; x += gap) put(String(x), 'x', x, 0.02, z1 + 6);
    put('x', 'x', x1 + 10, 0.02, z1 + 6);
    for (let z = z0; z <= z1; z += gap) put(String(z), 'z', x0 - 6, 0.02, z);
    put('z', 'z', x0 - 6, 0.02, z1 + 12);
    for (let y = SQUARE; y <= up(seen.y1); y += gap) put(String(y), 'y', x0 - 6, y, z0);
    put('y', 'y', x0 - 6, up(seen.y1) + 6, z0);
    scene.add(numbers);
  }

  // ---- The camera -----------------------------------------------------------

  const view = { turn: 0.7, tilt: 0.5, zoom: 1, distance: 80, middle: new THREE.Vector3(8, 6, 8), fresh: true };

  // The page's buttons and words lie over the picture. How much do they cover?
  const cover = { top: 0, bottom: 0 };
  function covered(ease) {
    const words = document.getElementById('say'), buttons = document.getElementById('flip');
    const top = scenic || !words.textContent ? 0 : words.offsetTop + words.offsetHeight;
    const bottom = scenic || !buttons?.offsetHeight ? 0 : canvas.clientHeight - buttons.offsetTop;
    cover.top += (top - cover.top) * ease;
    cover.bottom += (bottom - cover.bottom) * ease;
    return Math.min(0.6, (cover.top + cover.bottom) / canvas.clientHeight);
  }

  // From above, a wall is mostly its top. So start down beside it, where it looks
  // like the wall from lesson 3, and then fly up. fly goes from 0 to 1.
  let tiltNow = 0.5;
  const FLIGHT = 2.6;               // seconds
  const LOW = { turn: 0.7, tilt: 0.5 };
  let fly = 1, flown = false, hurry = false;

  // Where to put the camera while it flies: part low, part where it belongs.
  function flight(high, s, half, seconds) {
    const t = Math.max(0, fly - 0.25) / 0.75;     // first, a moment to look
    const k = t * t * (3 - 2 * t);
    const mix = (a, b) => a + (b - a) * k;
    const wide = Math.min(90, s.x1 - s.x0);
    const low = {
      ...LOW,
      distance: Math.max(wide / camera.aspect, 90) / 2 / half,
      middle: new THREE.Vector3(s.x1 - wide * 0.4, SQUARE / 2, s.z1 - SQUARE * 2),
    };
    fly = Math.min(1, fly + seconds / (hurry ? 0.4 : FLIGHT));
    return {
      turn: mix(low.turn, high.turn),
      tilt: mix(low.tilt, high.tilt),
      distance: mix(low.distance, high.distance),
      middle: low.middle.lerp(high.middle, k),
    };
  }

  // On paper: as close as possible with every corner still in the picture.
  function fit(s, half, free) {
    const [a, b] = [Math.sin(view.turn), Math.cos(view.turn)];
    const [c, e] = [Math.sin(view.tilt), Math.cos(view.tilt)];
    let away = 30;
    for (const x of [s.x0 - 6, s.x1 + 6]) for (const z of [s.z0, s.z1 + 8]) for (const y of [0, s.y1 + (x < s.x0 && z === s.z0 ? 9 : 2)]) {   // the letter y is up there
      const dx = x - (s.x0 + s.x1) / 2, dy = y - s.y1 * 0.4, dz = z - (s.z0 + s.z1) / 2;
      const across = dx * b - dz * a, back = dx * a + dz * b;
      const up = dy * e - back * c, near = dy * c + back * e;
      away = Math.max(away, near + Math.abs(across) / half / camera.aspect, near + Math.abs(up) / half / free);
    }
    return away * 1.03;
  }

  function moveCamera(seconds) {
    const s = seen ?? { x0: 0, x1: 16, y1: 16, z0: 0, z1: 16 };
    const room = scenic ? 12 : 16;
    const w = s.x1 - s.x0 + room, d = s.z1 - s.z0 + room, h = s.y1 + 4;
    const half = Math.tan(camera.fov * Math.PI / 360);
    const across = w * Math.cos(view.turn) + d * Math.abs(Math.sin(view.turn));
    const tall = h * Math.cos(view.tilt) + (d * Math.cos(view.turn) + w * Math.abs(Math.sin(view.turn))) * Math.sin(view.tilt);
    const ease = view.fresh ? 1 : 1 - Math.exp(-seconds * 6);
    const free = 1 - covered(ease);
    let away = (Math.max(across / camera.aspect, tall * 1.15 / free, 24) / 2 / half + d / 2) * view.zoom;
    if (!scenic) away = fit(s, half, free) * view.zoom;
    // In a big world, stay close to the last thing turned: that is the player.
    const leader = steering && !view.all && things.at(-1);
    const middle = new THREE.Vector3((s.x0 + s.x1) / 2, s.y1 * 0.4, (s.z0 + s.z1) / 2);
    if (leader) {
      const close = (Math.max(144 / camera.aspect, 96) / 2 / half) * view.zoom;
      if (s.x1 - s.x0 > 220 && close < away) {
        away = close;
        document.body.classList.add('big');   // there is more to see than this
        const wide = away * half * camera.aspect, high = away * half / Math.sin(view.tilt);
        const keep = (at, low, top, reach) => (top - low < reach * 2 ? (low + top) / 2 : Math.min(top - reach, Math.max(low + reach, at)));
        middle.set(
          keep(leader.root.position.x, s.x0 - 12, s.x1 + 12, wide), 6,
          keep(leader.root.position.z, s.z0 - 12, s.z1 + 12, high));
      }
    }
    view.fresh = false;
    view.distance += (away - view.distance) * ease;
    view.middle.lerp(middle, ease);
    const eye = fly < 1 ? flight(view, s, half, seconds) : view;
    tiltNow = eye.tilt;
    const flat = Math.cos(eye.tilt) * eye.distance;
    camera.position.set(
      eye.middle.x + Math.sin(eye.turn) * flat,
      eye.middle.y + Math.sin(eye.tilt) * eye.distance,
      eye.middle.z + Math.cos(eye.turn) * flat);
    camera.lookAt(eye.middle);
    // The middle of the picture is the middle of what is not covered.
    const wide = canvas.clientWidth, high = canvas.clientHeight;
    if (wide && high) camera.setViewOffset(wide, high, 0, (cover.bottom - cover.top) / 2, wide, high);
    scene.fog.near = view.distance * 1.7;
    scene.fog.far = view.distance * 4 + 200;
    const reach = Math.max(w, d, h) * 0.8 + 16;
    if (sun.shadow.camera.right !== reach) {
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: reach * 6 });
      sun.shadow.camera.updateProjectionMatrix();
    }
    sun.target.position.copy(view.middle);
    sun.position.copy(view.middle).add(new THREE.Vector3(-0.63, 1.4, 0.49).multiplyScalar(reach * 1.6));
  }

  // Drag to look around, pinch or roll the wheel to get closer.
  function listen(onPoint) {
    const fingers = new Map();
    let apart = 0;
    const spread = () => {
      const [a, b] = [...fingers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const zoom = by => { view.zoom = Math.min(3, Math.max(0.25, view.zoom * by)); };
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) apart = spread();
      if (!scenic) onPoint(point(e));
    });
    canvas.addEventListener('pointermove', e => {
      const f = fingers.get(e.pointerId);
      if (!f) {
        if (e.pointerType === 'mouse' && !scenic) onPoint(point(e));
        return;
      }
      if (fingers.size === 1 && !(steering && e.pointerType !== 'mouse')) {
        view.turn = Math.min(1.5, Math.max(-1.5, view.turn - (e.clientX - f.x) * 0.008));
        view.tilt = Math.min(1.5, Math.max(0.08, view.tilt + (e.clientY - f.y) * 0.008));
      }
      f.x = e.clientX;
      f.y = e.clientY;
      if (fingers.size === 2) {
        const now = spread();
        if (now > 0 && apart > 0) zoom(apart / now);
        apart = now;
      }
    });
    for (const end of ['pointerup', 'pointercancel']) {
      canvas.addEventListener(end, e => fingers.delete(e.pointerId));
    }
    canvas.addEventListener('wheel', e => {
      zoom(Math.exp(e.deltaY * 0.001));
      e.preventDefault();
    }, { passive: false });
  }

  // Which small cube is under the finger? Or which spot on the paper?
  const ray = new THREE.Raycaster();
  function point(e) {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera({
      x: ((e.clientX - box.x) / box.width) * 2 - 1,
      y: -((e.clientY - box.y) / box.height) * 2 + 1,
    }, camera);
    const meshes = [...chunks.values()].map(c => c.mesh).filter(Boolean);
    const hit = ray.intersectObjects(meshes, false)[0];
    let spot = null;
    if (hit) {
      spot = hit.point.clone().addScaledVector(hit.face.normal, -0.5);
    } else {
      spot = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
      if (spot && spot.distanceTo(view.middle) > 600) spot = null;
      if (spot) spot.y = 0;
    }
    pointer.visible = Boolean(spot);
    if (!spot) return null;
    const [x, y, z] = [spot.x, spot.y, spot.z].map(Math.floor);
    pointer.position.set(x + 0.5, y + (hit ? 0.5 : 0.02), z + 0.5);
    pointer.scale.set(1.04, hit ? 1.04 : 0.02, 1.04);
    return { x, y, z };
  }

  // ---- Setting up -----------------------------------------------------------

  function start(theCanvas, onPoint) {
    canvas = theCanvas;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    scene.background = new THREE.Color(PAPER);
    scene.fog = new THREE.Fog(PAPER, 150, 420);
    camera = new THREE.PerspectiveCamera(30, 1, 2, 5000);

    // The light, sky, sea and island are the old game's (../web/blocks.js), number
    // for number: the author likes that look. Don't invent another.
    scene.add(new THREE.HemisphereLight(0xd6ebff, 0x9c8a6a, 0.5));
    sun = new THREE.DirectionalLight(0xfff0d0, 0.62);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.06;
    scene.add(sun, sun.target);

    // Thin lines every small cube, thick ones every 16: count along to plan.
    const squares = drawing(512, g => {
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#d3e2f5';
      for (let i = 0; i < 16; i++) {
        g.fillRect(i * 32, 0, 2, 512);
        g.fillRect(0, i * 32, 512, 2);
      }
      g.fillStyle = '#8db4e3';
      g.fillRect(0, 0, 5, 512);
      g.fillRect(0, 0, 512, 5);
    });
    squares.wrapS = squares.wrapT = THREE.RepeatWrapping;
    squares.repeat.set(200, 200);
    paper = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200), new THREE.MeshLambertMaterial({ map: squares }));
    paper.material.color.setScalar(1.14);     // white, in this light
    paper.rotation.x = -Math.PI / 2;
    paper.receiveShadow = true;
    scene.add(paper);

    // The sea, and an island that grows to fit whatever is built
    const speckled = (r, g, b, amount) => {
      const map = drawing(64, g2 => {
        let seed = 7;
        for (let i = 0; i < 1024; i++) {
          seed = (seed * 16807) % 2147483647;
          const n = (seed / 2147483647 - 0.5) * amount;
          g2.fillStyle = `rgb(${[r + n, g + n, b + n].map(Math.round)})`;
          g2.fillRect((i % 32) * 2, Math.floor(i / 32) * 2, 2, 2);
        }
      });
      map.magFilter = THREE.NearestFilter;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      return map;
    };
    const waves = speckled(52, 120, 200, 22);
    waves.repeat.set(100, 100);
    sea = new THREE.Mesh(new THREE.PlaneGeometry(6400, 6400), new THREE.MeshLambertMaterial({ map: waves }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -6;
    sea.receiveShadow = true;
    const side = new THREE.MeshLambertMaterial({ map: speckled(134, 96, 67, 40) });
    const top = new THREE.MeshLambertMaterial({ map: speckled(104, 168, 64, 48) });
    const grassy = [side, side, top, side, side, side];
    island = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), grassy);
    island.receiveShadow = true;
    scene.add(sea, island);
    dress();

    // A faint edge on every small cube, so they can be counted
    const edge = drawing(64, g => {
      g.fillStyle = '#e6e6e6';
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#ffffff';
      g.fillRect(2, 2, 60, 60);
    });
    skin = new THREE.MeshLambertMaterial({ vertexColors: true, map: edge });

    smooth = new THREE.MeshLambertMaterial({ vertexColors: true });
    glowing = smooth.clone();                 // living things are a little brighter
    glowing.color.setScalar(1.22);

    pointer = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: 0xff00c8 }));
    pointer.visible = false;
    scene.add(pointer);

    listen(onPoint);
    for (const touch of ['keydown', 'pointerdown']) addEventListener(touch, () => { hurry = true; }, true);
    let last = 0, w = 0, h = 0;
    renderer.setAnimationLoop(now => {
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        view.fresh = true;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      }
      const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
      moveThings(now, seconds);
      moveCrumbs(seconds);
      sea.material.map.offset.x = (now / 40000) % 1;
      moveCamera(seconds);
      last = now;
      renderer.render(scene, camera);
    });
  }

  // Squared paper, or an island?
  function dress() {
    paper.visible = !scenic;
    sea.visible = island.visible = scenic;
    const sky = scenic ? 0x3f8fd8 : PAPER;
    scene.background.set(sky);
    scene.fog.color.set(sky);
  }

  function read(text) {
    const boxes = [];
    boxes.rest = '';
    for (const line of text.split('\n')) {
      if (line.startsWith('box ')) boxes.push(line.slice(4).split(' ').map(Number));
      else if (line) boxes.rest += line + '\n';
    }
    return boxes;
  }

  // What was drawn after one "go". A maze has a hundred stones that never change,
  // so each is read once and remembered by its text.
  let known = new Map();
  function readGo(text) {
    let go = known.get(text);
    if (!go) {
      if (known.size > 5000) known.clear();
      const end = text.indexOf('\n');
      const [x, y, z] = text.slice(3, end < 0 ? text.length : end).split(' ').map(Number);
      const boxes = end < 0 ? [] : [...read(text.slice(end + 1))];
      // Fills its square from side to side? Then it is part of the building.
      const from = k => Math.min(...boxes.map(b => b[k])), to = k => Math.max(...boxes.map(b => b[k] + b[k + 3]));
      const solid = boxes.length && to(0) - from(0) >= SQUARE && to(2) - from(2) >= SQUARE;
      const placed = boxes.map(([a, b, c, ...rest]) => [a + x, b + y, c + z, ...rest]);
      known.set(text, go = { id: ++goes, x, y, z, boxes, solid, placed });
    }
    return go;
  }
  let goes = 0;

  // Everything before the first turn is usually the very same text as last
  // time (a maze is thousands of boxes), so it is only read when it changed.
  let still = { text: null, boxes: [] };

  function picture(text) {
    const words = [], list = [];
    const [start, ...gone] = text.split('\ngo ');
    text = start;
    const from = text.indexOf('\nbox ') + 1, turned = text.indexOf('\nturn ') + 1;
    const to = turned || text.length;
    let boxes = [];
    if (from && from < to) {
      const same = text.slice(from, to);
      if (same !== still.text) still = { text: same, boxes: read(same) };
      boxes = still.boxes.slice();
      // Other commands in there still count.
      text = text.slice(0, from) + still.boxes.rest + text.slice(to);
    } else {
      still = { text: null, boxes: [] };
    }
    let thing = null, asks = false;
    let number = 0;
    for (const line of text.split('\n')) {
      const gap = line.indexOf(' ');
      const command = line.slice(0, gap), rest = line.slice(gap + 1);
      if (command === 'turn') {
        const [x, z, way] = rest.split(' ');
        list.push(thing = { x: Number(x), z: Number(z), way, boxes: [] });
      }
      if (command === 'box') {
        const [x, y, z, w, h, d, color] = rest.split(' ').map(Number);
        // Far from the turned square? Then it isn't part of that thing.
        const mine = thing && x >= thing.x - 8 && z >= thing.z - 8 && x + w <= thing.x + 24 && z + d <= thing.z + 24;
        if (mine) thing.boxes.push([x - thing.x, y, z - thing.z, w, h, d, color]);
        else boxes.push([x, y, z, w, h, d, color]);
      }
      if (command === 'say') words.push(rest);
      if (command === 'key') asks = true;
      if (command === 'picture') number = Number(rest);
    }
    if (asks) steering = true;
    let key = still.text + '|' + boxes.slice(still.boxes.length).join(';');
    for (const part of gone) {
      const go = readGo('go ' + part.trimEnd());
      if (scenic && !go.solid) {
        if (go.boxes.length) list.push(go);
        continue;
      }
      for (const box of go.placed) boxes.push(box);
      key += '|' + go.id;
    }
    update(boxes, key);
    setThings(list, performance.now());

    const first = !seen;
    if (first && !stay) view.fresh = true;
    const before = JSON.stringify(seen);
    const all = boxes.concat(boxes.length ? [] : list.map(t => [t.x, 0, t.z, SQUARE, SQUARE, SQUARE]));
    for (const [x, y, z, w, h, d] of all) {
      seen ??= { x0: x, x1: x + w, y1: y + h, z0: z, z1: z + d };
      seen.x0 = Math.min(seen.x0, x); seen.x1 = Math.max(seen.x1, x + w);
      seen.y1 = Math.max(seen.y1, y + h);
      seen.z0 = Math.min(seen.z0, z); seen.z1 = Math.max(seen.z1, z + d);
    }
    // No high walls to look over? Then come down lower, where it looks best.
    if (first && seen && scenic) {
      view.tilt = seen.y1 < SQUARE ? 0.78 : 1.05;
      // Once for each visit to a lesson: trying again should be quick.
      if (seen.y1 >= SQUARE && !flown && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fly = 0;
        flown = true;
      }
    }
    if (seen && JSON.stringify(seen) !== before) {
      drawNumbers();
      const wide = seen.x1 - seen.x0 + 96, deep = seen.z1 - seen.z0 + 96;
      island.scale.set(wide, 8, deep);
      island.position.set((seen.x0 + seen.x1) / 2, -3.99, (seen.z0 + seen.z1) / 2);
      island.material[2].map.repeat.set(wide / 32, deep / 32);
    }
    return { words: words.join('\n'), number, asks, empty: !boxes.length && !list.length && !words.length };
  }

  // A new program: forget where the last one put things.
  // Without scenery it is a fresh visit to a lesson, not a second go.
  // again: the same world with one more thing in it, so the camera stays put.
  let stay = false;
  function restart(scenery = false, again) {
    stay = again === true;
    if (stay ? false : again === false || !scenery) flown = false;
    if (!stay) fly = 1;
    hurry = false;
    steering = false;
    scenic = scenery;
    setThings([], 0);
    crumbs.forEach(crumb => crumb.removeFromParent());
    crumbs = [];
    document.body.classList.remove('big');
    shapes.clear();
    known.clear();
    builtFrom = null;
    still = { text: null, boxes: [] };
    dropped = [];
    dress();
    seen = null;
    scene.remove(numbers);
    if (!stay) Object.assign(view, { zoom: 1, turn: scenery ? 0 : 0.7, tilt: scenery ? 1.05 : 0.5, fresh: true, all: false });
    pointer.visible = false;
  }

  function seeAll() {
    view.all = !view.all;
    return view.all;
  }

  return { start, picture, restart, seeAll };
})();
