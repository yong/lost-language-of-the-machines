// THE DRAWING HALF OF World.java. It knows only coloured boxes made of small
// cubes, standing on squared paper. picture(text) reads one picture:
//
//   box x y z width height depth color
//   say words      picture number
const World = (() => {
  THREE.ColorManagement.legacyMode = false;

  let steering = false;              // the program reads keys: look from above, stay still
  let scene, camera, renderer, sun, canvas, skin, pointer;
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

  function update(boxes) {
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
      if (chunk) build(chunk);
    }
  }

  function drop(mesh) {
    if (!mesh) return;
    scene.remove(mesh);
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

  function build(chunk) {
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
      const [r, g, b] = linear(padded[i] - 1);
      for (const [face, u, v] of SIDES) {
        const front = i + step(face);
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
    const mesh = new THREE.Mesh(shape, skin);
    mesh.position.set(cx * N, cy * N, cz * N);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    chunk.mesh = mesh;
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
      sprite.scale.setScalar(4);
      return sprite;
    }
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(4, 4),
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    flat.rotation.x = -Math.PI / 2;
    return flat;
  }

  function drawNumbers() {
    scene.remove(numbers);
    numbers.traverse(n => { n.material?.map?.dispose(); n.material?.dispose(); });
    numbers = new THREE.Group();
    const put = (words, axis, x, y, z) => {
      const n = label(words, AXIS[axis], axis === 'y');
      n.position.set(x, y, z);
      numbers.add(n);
    };
    const down = n => Math.floor(n / 8) * 8, up = n => Math.ceil(n / 8) * 8;
    const x0 = down(seen.x0), x1 = up(seen.x1), z0 = down(seen.z0), z1 = up(seen.z1);
    const gap = Math.max(1, Math.ceil((x1 - x0) / 96)) * 8;
    for (let x = x0; x <= x1; x += gap) put(String(x), 'x', x, 0.02, z1 + 3);
    put('x', 'x', x1 + 5, 0.02, z1 + 3);
    for (let z = z0; z <= z1; z += gap) put(String(z), 'z', x0 - 3, 0.02, z);
    put('z', 'z', x0 - 3, 0.02, z1 + 6);
    for (let y = 8; y <= up(seen.y1); y += gap) put(String(y), 'y', x0 - 3, y, z0);
    put('y', 'y', x0 - 3, up(seen.y1) + 4, z0);
    scene.add(numbers);
  }

  // ---- The camera -----------------------------------------------------------

  const view = { turn: 0.7, tilt: 0.5, zoom: 1, distance: 40, middle: new THREE.Vector3(4, 3, 4), fresh: true };

  function moveCamera(seconds) {
    const s = seen ?? { x0: 0, x1: 8, y1: 8, z0: 0, z1: 8 };
    const room = steering ? 3 : 8;
    const w = s.x1 - s.x0 + room, d = s.z1 - s.z0 + room, h = s.y1 + 2;
    const half = Math.tan(camera.fov * Math.PI / 360);
    const across = w * Math.cos(view.turn) + d * Math.abs(Math.sin(view.turn));
    const tall = h * Math.cos(view.tilt) + (d * Math.cos(view.turn) + w * Math.abs(Math.sin(view.turn))) * Math.sin(view.tilt);
    const away = (Math.max(across / camera.aspect, tall * 1.15, 12) / 2 / half + d / 2) * view.zoom;
    const ease = view.fresh ? 1 : 1 - Math.exp(-seconds * 6);
    view.fresh = false;
    view.distance += (away - view.distance) * ease;
    view.middle.lerp(new THREE.Vector3((s.x0 + s.x1) / 2, s.y1 * 0.4, (s.z0 + s.z1) / 2), ease);
    const flat = Math.cos(view.tilt) * view.distance;
    camera.position.set(
      view.middle.x + Math.sin(view.turn) * flat,
      view.middle.y + Math.sin(view.tilt) * view.distance,
      view.middle.z + Math.cos(view.turn) * flat);
    camera.lookAt(view.middle);
    scene.fog.near = view.distance * 1.7;
    scene.fog.far = view.distance * 4 + 200;
    const reach = Math.max(w, d, h) * 0.8 + 8;
    if (sun.shadow.camera.right !== reach) {
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: reach * 6 });
      sun.shadow.camera.updateProjectionMatrix();
    }
    sun.target.position.copy(view.middle);
    sun.position.copy(view.middle).add(new THREE.Vector3(-0.55, 1.3, 0.85).multiplyScalar(reach * 1.6));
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
      if (!steering || e.pointerType === 'mouse') onPoint(point(e));
    });
    canvas.addEventListener('pointermove', e => {
      const f = fingers.get(e.pointerId);
      if (!f) {
        if (e.pointerType === 'mouse') onPoint(point(e));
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
      if (spot && spot.distanceTo(view.middle) > 300) spot = null;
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
    camera = new THREE.PerspectiveCamera(30, 1, 0.5, 1500);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe6f2, 0.58));
    sun = new THREE.DirectionalLight(0xfff4e0, 0.52);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.06;
    scene.add(sun, sun.target);

    // Thin lines every small cube, thick ones every 8: count along to plan.
    const squares = drawing(256, g => {
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#d3e2f5';
      for (let i = 0; i < 8; i++) {
        g.fillRect(i * 32, 0, 2, 256);
        g.fillRect(0, i * 32, 256, 2);
      }
      g.fillStyle = '#8db4e3';
      g.fillRect(0, 0, 4, 256);
      g.fillRect(0, 0, 256, 4);
    });
    squares.wrapS = squares.wrapT = THREE.RepeatWrapping;
    squares.repeat.set(200, 200);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ map: squares }));
    paper.rotation.x = -Math.PI / 2;
    paper.receiveShadow = true;
    scene.add(paper);

    // A faint edge on every small cube, so they can be counted
    const edge = drawing(64, g => {
      g.fillStyle = '#e6e6e6';
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#ffffff';
      g.fillRect(2, 2, 60, 60);
    });
    skin = new THREE.MeshLambertMaterial({ vertexColors: true, map: edge });

    pointer = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: 0xff00c8 }));
    pointer.visible = false;
    scene.add(pointer);

    listen(onPoint);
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
      moveCamera(Math.min(0.1, (now - last) / 1000));
      last = now;
      renderer.render(scene, camera);
    });
  }

  function picture(text) {
    const boxes = [], words = [];
    let number = 0;
    for (const line of text.split('\n')) {
      const gap = line.indexOf(' ');
      const command = line.slice(0, gap), rest = line.slice(gap + 1);
      if (command === 'box') boxes.push(rest.split(' ').map(Number));
      if (command === 'say') words.push(rest);
      if (command === 'picture') number = Number(rest);
    }
    update(boxes);

    if (!seen) view.fresh = true;
    const before = JSON.stringify(seen);
    for (const [x, y, z, w, h, d] of boxes) {
      seen ??= { x0: x, x1: x + w, y1: y + h, z0: z, z1: z + d };
      seen.x0 = Math.min(seen.x0, x); seen.x1 = Math.max(seen.x1, x + w);
      seen.y1 = Math.max(seen.y1, y + h);
      seen.z0 = Math.min(seen.z0, z); seen.z1 = Math.max(seen.z1, z + d);
    }
    if (seen && JSON.stringify(seen) !== before) drawNumbers();
    return { words: words.join('\n'), number, empty: !boxes.length && !words.length };
  }

  // A new program: forget where the last one put things.
  function restart(playing = false) {
    steering = playing;
    seen = null;
    scene.remove(numbers);
    Object.assign(view, { zoom: 1, turn: playing ? 0 : 0.7, tilt: playing ? 1 : 0.5, fresh: true });
    pointer.visible = false;
  }

  return { start, picture, restart };
})();
