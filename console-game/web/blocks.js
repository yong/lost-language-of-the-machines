// THE BLOCK ENGINE. It knows nothing about cats drinking milk. It is told what is
// in the world, one line per thing, and draws it in 3D.
//
//   Blocks.put(x, y, "stone")          a block standing on the ground
//   Blocks.put(x, y, height, "wood")   the same, higher up. -1 is the ground
//   Blocks.cat(x, y, colour, "^_^")    and Blocks.dog
//   Blocks.say("hello")                a line of words at the top
//   Blocks.show()                      done! draw it all, then start afresh
//
// Java sends exactly these lines as text, and frame(text) reads them.
const Blocks = (() => {
  THREE.ColorManagement.legacyMode = false;   // so paint and pixels match
  let lines = [];
  let scene, camera, renderer, sun, tell;
  let near = true;
  const target = new THREE.Vector3(9, 0, 9);
  let centre = { x: 0, y: 0 }, size = 6, tall = 1;
  let first = true;

  // ---- Colours and pixel textures -------------------------------------------

  // The console's colour numbers: 16 basics, a 6x6x6 cube of colours, 24 greys.
  function colourOf(n) {
    const basics = [0x000000, 0x800000, 0x008000, 0x808000, 0x000080, 0x800080, 0x008080, 0xc0c0c0,
      0x808080, 0xff0000, 0x00ff00, 0xffff00, 0x0000ff, 0xff00ff, 0x00ffff, 0xffffff];
    if (n < 16) return basics[n] ?? 0xffffff;
    if (n > 231) return (8 + (n - 232) * 10) * 0x10101;
    const step = i => (i === 0 ? 0 : 55 + i * 40);
    const c = n - 16;
    return step(Math.floor(c / 36)) * 65536 + step(Math.floor(c / 6) % 6) * 256 + step(c % 6);
  }

  // A 16x16 picture. paint(x, y, noise) returns [red, green, blue].
  function pixels(paint) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 16;
    const g = canvas.getContext('2d');
    let seed = 7;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        seed = (seed * 16807) % 2147483647;
        g.fillStyle = `rgb(${paint(x, y, seed / 2147483647).map(Math.round)})`;
        g.fillRect(x, y, 1, 1);
      }
    }
    return texture(canvas);
  }

  function texture(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.magFilter = THREE.NearestFilter;
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  const speckle = (r, g, b, amount) => (x, y, n) => [r, g, b].map(c => c + (n - 0.5) * amount);
  const PAINT = {
    grass: speckle(104, 168, 64, 48),
    dirt: speckle(134, 96, 67, 40),
    sand: speckle(226, 208, 158, 22),
    leaves: speckle(60, 130, 50, 90),
    snow: speckle(240, 246, 250, 14),
    water: speckle(52, 120, 200, 22),
    stone: (x, y, n) => {
      const row = Math.floor(y / 4);
      const gap = y % 4 === 3 || (x + (row % 2) * 4) % 8 === 7;
      const c = gap ? 0.62 : 1 + (n - 0.5) * 0.2;
      return [118 * c, 132 * c, 166 * c];
    },
    brick: (x, y, n) => {
      const row = Math.floor(y / 4);
      if (y % 4 === 3 || (x + (row % 2) * 4) % 8 === 7) return [190, 180, 168];
      return [168 + n * 26, 74 + n * 16, 56 + n * 14];
    },
    wood: (x, y, n) => (y % 4 === 3 ? [112, 80, 44] : [176 + n * 14, 134 + n * 12, 80 + n * 10]),
    gold: (x, y, n) => (x === 0 || y === 0 ? [255, 246, 160] : x === 15 || y === 15 ? [196, 140, 20] : [250, 206 + n * 20, 60]),
    // For names the engine has never heard of
    unknown: (x, y) => ((x >> 3) + (y >> 3)) % 2 ? [255, 0, 220] : [20, 20, 20],
  };

  const skins = {};
  function skin(name) {
    if (!PAINT[name]) name = 'unknown';
    if (!skins[name]) {
      const plain = n => new THREE.MeshLambertMaterial({ map: pixels(PAINT[n]) });
      if (name === 'grass') {
        const side = new THREE.MeshLambertMaterial({
          map: pixels((x, y, n) => (y < 3 + (x * 7) % 3 ? PAINT.grass : PAINT.dirt)(x, y, n)),
        });
        skins.grass = [side, side, plain('grass'), plain('dirt'), side, side];
      } else {
        skins[name] = plain(name);
      }
    }
    return skins[name];
  }

  // ---- Blocks and milk ------------------------------------------------------

  const cube = new THREE.BoxGeometry(1, 1, 1);
  const matrix = new THREE.Matrix4();
  let blockGroup = new THREE.Group();
  let builtFrom = null;

  // standing: everything that needs ground under it, animals included
  function buildBlocks(blocks, standing) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const floor = new Set();
    for (const [x, y] of standing) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    if (x0 === Infinity) { x0 = y0 = 0; x1 = y1 = 4; }

    // Only rebuild when something changed. Usually nothing has.
    const key = [x0, x1, y0, y1] + '|' + blocks.map(b => b.join()).join(';');
    if (key === builtFrom) return;
    builtFrom = key;

    for (const [x, y, height] of blocks) {
      if (height === -1) floor.add(x + ',' + y);
    }
    centre = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    size = Math.max(x1 - x0, y1 - y0) + 1;
    tall = Math.max(1, ...blocks.map(b => b[2] + 1));

    // A grassy island under and around whatever was put down
    const all = blocks.slice();
    if (size < 80) {
      for (let y = y0 - 3; y <= y1 + 3; y++) {
        for (let x = x0 - 3; x <= x1 + 3; x++) {
          const corner = (x < x0 - 1 || x > x1 + 1) && (y < y0 - 1 || y > y1 + 1);
          if (!corner && !floor.has(x + ',' + y)) all.push([x, y, -1, 'grass']);
        }
      }
    }

    const byName = new Map();
    for (const block of all) {
      if (!byName.has(block[3])) byName.set(block[3], []);
      byName.get(block[3]).push(block);
    }
    scene.remove(blockGroup);
    blockGroup.children.forEach(mesh => mesh.dispose());
    blockGroup = new THREE.Group();
    for (const [name, list] of byName) {
      const mesh = new THREE.InstancedMesh(cube, skin(name), list.length);
      list.forEach(([x, y, height], i) => mesh.setMatrixAt(i, matrix.makeTranslation(x, height + 0.5, y)));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      blockGroup.add(mesh);
    }
    scene.add(blockGroup);
  }

  const MOST_MILK = 1000;
  // A milk bottle, bottom to top: [width, height, how high its middle is, colour]
  const bottleParts = [
    [0.44, 0.16, 0.08, 0xffffff],
    [0.46, 0.22, 0.27, 0x2f7de0],   // the label
    [0.44, 0.14, 0.45, 0xffffff],
    [0.33, 0.09, 0.56, 0xffffff],   // the shoulders
    [0.20, 0.20, 0.70, 0xffffff],   // the neck
    [0.26, 0.10, 0.85, 0xe5383b],   // the lid
  ];
  let bottleMeshes = [];
  let bottles = [];
  let bits = [];

  function setMilk(list) {
    // One bottle gone means it was drunk: splash a few drops.
    const now = new Set(list.map(b => b.join()));
    const gone = bottles.filter(b => !now.has(b.join()));
    if (gone.length === 1 && list.length === bottles.length - 1) splash(gone[0]);
    bottles = list.slice(0, MOST_MILK);
  }

  function splash([x, y, height]) {
    for (let i = 0; i < 7; i++) {
      const bit = new THREE.Mesh(cube, bitSkin);
      bit.scale.setScalar(0.09);
      bit.position.set(x, height + 0.4, y);
      const angle = i * 0.9;
      bit.userData = { vx: Math.cos(angle) * 1.6, vy: 3 + (i % 3) * 0.6, vz: Math.sin(angle) * 1.6 };
      scene.add(bit);
      bits.push(bit);
    }
  }
  const bitSkin = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x555555 });

  // The camera looks down from high up, so a bottle standing straight would be
  // all lid. Leaning it back shows its shape.
  const lean = new THREE.Matrix4().makeRotationX(-0.85);
  const sway = new THREE.Matrix4();

  function moveMilk(time) {
    bottleMeshes.forEach((mesh, part) => {
      const middle = bottleParts[part][2];
      bottles.forEach(([x, y, height], i) => {
        // Rock and bob a little: "pick me up!"
        const beat = time * 3 + x + y;
        matrix.makeTranslation(x, height + 0.22 + Math.sin(beat) * 0.05, y + 0.3).multiply(lean);
        matrix.multiply(sway.makeRotationZ(Math.sin(beat * 0.7) * 0.16));
        matrix.multiply(sway.makeTranslation(0, middle, 0));
        mesh.setMatrixAt(i, matrix);
      });
      mesh.count = bottles.length;
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  // ---- Cats and dogs --------------------------------------------------------

  let animals = [];
  const dark = new THREE.MeshLambertMaterial({ color: 0x2a2028 });

  function box(parent, material, w, h, l, x, y, z) {
    const mesh = new THREE.Mesh(cube, material);
    mesh.scale.set(w, h, l);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function faceSkin(colour, face) {
    const canvas = document.createElement('canvas');
    canvas.width = 72;
    canvas.height = 60;
    const g = canvas.getContext('2d');
    g.fillStyle = '#' + new THREE.Color(colour).getHexString();
    g.fillRect(0, 0, 72, 60);
    g.fillStyle = '#ffffff55';
    g.fillRect(20, 34, 32, 26);
    g.fillStyle = '#111';
    g.font = 'bold 38px VT323, Menlo, Consolas, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(face, 36, 32, 68);
    const map = texture(canvas);
    return new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.08 });
  }

  function makeAnimal(kind, colour, face) {
    const fur = new THREE.MeshLambertMaterial({ color: colourOf(colour) });
    const body = new THREE.Group();
    const root = new THREE.Group();
    root.add(body);
    box(body, fur, 0.44, 0.34, 0.66, 0, 0.42, -0.06);
    const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => {
      const hip = new THREE.Group();
      hip.position.set(x * 0.14, 0.28, z * 0.2 - 0.06);
      box(hip, fur, 0.13, 0.2, 0.13, 0, -0.08, 0);
      box(hip, dark, 0.14, 0.08, 0.15, 0, -0.22, 0.01);
      body.add(hip);
      return hip;
    });
    const tail = new THREE.Group();
    tail.position.set(0, 0.52, -0.38);
    if (kind === 'cat') {
      box(tail, fur, 0.09, 0.42, 0.09, 0, 0.2, -0.03);
    } else {
      box(tail, fur, 0.1, 0.1, 0.26, 0, 0.06, -0.1);
    }
    body.add(tail);

    const head = new THREE.Group();
    const skull = box(head, [fur, fur, fur, fur, faceSkin(colourOf(colour), face), fur], 0.66, 0.54, 0.46, 0, 0, 0);
    for (const side of [-1, 1]) {
      if (kind === 'cat') {
        box(head, fur, 0.18, 0.12, 0.12, side * 0.22, 0.32, 0);
        box(head, fur, 0.09, 0.1, 0.12, side * 0.25, 0.42, 0);
      } else {
        box(head, dark, 0.1, 0.36, 0.22, side * 0.37, 0.06, 0);
      }
    }
    root.add(head);
    scene.add(root);
    return { kind, colour, face, root, body, head, skull, legs, tail, yaw: 0, from: null, to: null, moved: 0 };
  }

  function setAnimals(list, now) {
    // The first animal this time is the first animal last time, and so on.
    list.forEach(([kind, x, y, colour, face], i) => {
      let a = animals[i];
      if (!a || a.kind !== kind || a.colour !== colour) {
        if (a) scene.remove(a.root);
        a = animals[i] = makeAnimal(kind, colour, face);
      }
      if (a.face !== face) {
        a.face = face;
        a.skull.material[4].map.dispose();
        a.skull.material[4].dispose();
        a.skull.material[4] = faceSkin(colourOf(colour), face);
      }
      const jump = !a.to || Math.abs(a.to.x - x) + Math.abs(a.to.y - y) > 1.5;
      if (jump) a.root.position.set(x, 0, y);
      a.from = jump ? { x, y } : { x: a.root.position.x, y: a.root.position.z };
      if (!jump && (a.to.x !== x || a.to.y !== y)) {
        a.heading = Math.atan2(x - a.to.x, y - a.to.y);
        a.moved = now;
      }
      a.to = { x, y };
      a.since = now;
    });
    animals.splice(list.length).forEach(a => scene.remove(a.root));
  }

  function moveAnimals(now, seconds) {
    for (const a of animals) {
      // Glide to the new square, instead of hopping there.
      const t = Math.min(1, (now - a.since) / 150);
      a.root.position.set(a.from.x + (a.to.x - a.from.x) * t, 0, a.from.y + (a.to.y - a.from.y) * t);
      let turn = (a.heading ?? 0) - a.yaw;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      a.yaw += turn * Math.min(1, seconds * 16);
      a.body.rotation.y = a.yaw;

      const asleep = a.face === 'zzz';
      const walking = now - a.moved < 260;
      const swing = walking ? Math.sin(now / 45) * 0.7 : 0;
      a.legs.forEach((leg, i) => { leg.rotation.x = i === 0 || i === 3 ? swing : -swing; });
      a.tail.rotation.z = Math.sin(now / (a.kind === 'dog' && !asleep ? 70 : 400)) * 0.4;
      a.body.position.y = asleep ? -0.2 : 0;

      // The head leads the body, but always shows its face to the player.
      const bob = asleep ? Math.sin(now / 600) * 0.03 - 0.02 : walking ? Math.abs(Math.sin(now / 90)) * 0.05 : 0;
      // Leaning towards the player would hide it behind the next wall, so it
      // sits higher and further back then.
      const front = Math.cos(a.yaw);
      a.head.position.set(Math.sin(a.yaw) * 0.32, 0.86 + bob + Math.max(0, front) * 0.12, front * (front > 0 ? 0.02 : 0.32));
      a.head.rotation.set(-0.75, Math.sin(a.yaw) * 0.25, 0);
    }
  }

  // ---- The camera -----------------------------------------------------------

  // In a big world, follows the first animal. The far view shows everything.
  function moveCamera(seconds) {
    const wide = innerWidth / innerHeight;
    const leader = animals[0];
    const small = size <= 12;
    const follow = near && leader && !small;
    const lookX = follow ? leader.root.position.x : centre.x;
    const lookY = follow ? leader.root.position.z : centre.y;
    const across = follow ? 12 : Math.max(8, size + 2) + (tall - 1) * 1.3;
    const half = Math.tan((camera.fov / 2) * Math.PI / 180);
    const away = Math.max(across / (2 * half * wide), across * (follow ? 0.75 : 1) / (2 * half)) + 1;
    const ease = first ? 1 : 1 - Math.exp(-seconds * 6);
    target.x += (lookX - target.x) * ease;
    target.z += (lookY - target.z) * ease;
    distance += (away - distance) * ease;
    // Leave room at the bottom for thumbs.
    const shift = distance * half * Number(renderer.domElement.dataset.shift ?? 0);
    const tilt = small ? 0.7 : 1.15;   // high up, so nobody can hide behind a wall
    camera.position.set(target.x, Math.sin(tilt) * distance, target.z + shift + Math.cos(tilt) * distance);
    const lookUp = follow ? 0 : (tall - 1) / 2;
    camera.position.y += lookUp;
    camera.lookAt(target.x, lookUp, target.z + shift);
    // Whole steps, or the shadows shimmer as the sun follows along.
    const sx = Math.round(target.x), sz = Math.round(target.z);
    sun.position.set(sx - 9, 20, sz + 7);
    sun.target.position.set(sx, 0, sz);
    first = false;
  }
  let distance = 20;

  // ---- Setting up -----------------------------------------------------------

  // tell(words) is called with what the program says
  function start(canvas, tellWords) {
    tell = tellWords;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x3f8fd8);
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 300);

    scene.add(new THREE.HemisphereLight(0xd6ebff, 0x9c8a6a, 0.5));
    sun = new THREE.DirectionalLight(0xfff0d0, 0.62);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target);

    const sea = pixels(PAINT.water);
    sea.wrapS = sea.wrapT = THREE.RepeatWrapping;
    sea.repeat.set(200, 200);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ map: sea }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.55;
    water.receiveShadow = true;
    scene.add(water);

    bottleMeshes = bottleParts.map(([w, h, , colour]) => {
      const paint = new THREE.MeshLambertMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.18 });
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, w), paint, MOST_MILK);
      mesh.count = 0;
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });

    const resize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    };
    addEventListener('resize', resize);
    resize();

    let last = performance.now();
    renderer.setAnimationLoop(now => {
      const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      water.material.map.offset.x = now / 9000 % 1;
      moveMilk(now / 1000);
      moveAnimals(now, seconds);
      bits = bits.filter(bit => {
        const v = bit.userData;
        v.vy -= 12 * seconds;
        bit.position.x += v.vx * seconds;
        bit.position.y += v.vy * seconds;
        bit.position.z += v.vz * seconds;
        if (bit.position.y > 0) return true;
        scene.remove(bit);
        return false;
      });
      moveCamera(seconds);
      renderer.render(scene, camera);
    });
  }

  // Reads one frame: a line of text for each thing in it.
  function frame(text) {
    const blocks = [], milk = [], list = [], words = [];
    for (const line of text.split('\n')) {
      const [command, a, b, c] = line.split(' ', 4);
      const rest = n => line.split(' ').slice(n).join(' ');
      if (command === 'put') {
        const thing = [Number(a), Number(b), Number(c), rest(4)];
        (thing[3] === 'milk' ? milk : blocks).push(thing);
      } else if (command === 'cat' || command === 'dog') {
        list.push([command, Number(a), Number(b), Number(c), rest(4)]);
      } else if (command === 'say') {
        words.push(rest(1));
      }
    }
    buildBlocks(blocks, [...blocks, ...milk, ...list.map(animal => animal.slice(1, 3))]);
    setMilk(milk);
    setAnimals(list, performance.now());
    tell(words.join('\n'));
  }

  return {
    start,
    frame,
    zoom() { near = !near; return near; },
    put(x, y, height, what) {
      if (what === undefined) { what = height; height = 0; }
      lines.push(`put ${x} ${y} ${height} ${what}`);
    },
    cat(x, y, colour, face) { lines.push(`cat ${x} ${y} ${colour} ${face}`); },
    dog(x, y, colour, face) { lines.push(`dog ${x} ${y} ${colour} ${face}`); },
    say(words) { lines.push('say ' + words); },
    show() {
      frame(lines.join('\n'));
      lines = [];
    },
  };
})();
