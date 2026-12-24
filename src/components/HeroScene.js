import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const SCENE_VIEWS = {
  iso: { pos: [15.0, 11.0, 19.0], target: [0, 0.95, 0] },
  front: { pos: [1.2, 5.4, 25.0], target: [0, 2.2, 0] },
  top: { pos: [0.02, 26.5, 7.5], target: [0, 0.8, 0] },
  low: { pos: [17.2, 4.4, 17.6], target: [0, 0.9, 0] },
};

const POND = new Set(['2,1', '3,1', '2,2', '3,2']);
const TOP_OMIT = new Set(['0,4', '4,0', '-4,-1']);
const RAISED = new Set(['-3,-1', '-3,0', '-2,-1', '-2,0']);

const TOP_COLORS = ['#f3e8d7', '#efe1cc', '#e9d8c0', '#f5ecde'];
const DIRT_COLORS = [
  ['#9b6a47', '#8f5d3e'],
  ['#765038', '#6a452e'],
  ['#573722', '#4d301e'],
  ['#3d2517', '#352014'],
];

function inTop(x, z) {
  const dist = Math.hypot(x, z);
  const manhattan = Math.abs(x) + Math.abs(z);
  if (dist > 4.95 || manhattan > 7) return false;
  return !TOP_OMIT.has(`${x},${z}`);
}

function hash(x, z) {
  return Math.abs(x * 7 + z * 13 + x * z * 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function createFlxEngine(container, { onStart } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
  camera.position.set(...SCENE_VIEWS.iso.pos);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...SCENE_VIEWS.iso.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.rotateSpeed = 0.72;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.85;
  controls.minPolarAngle = 0.22;
  controls.maxPolarAngle = Math.PI / 2 - 0.045;
  controls.update();
  // Keep vertical page scrolling on touch devices; horizontal drags rotate the scene.
  canvas.style.touchAction = 'pan-y';

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const materials = new Map();

  function getMat(color, opts = {}) {
    const key = `${color}-${JSON.stringify(opts)}`;
    if (!materials.has(key)) {
      materials.set(
        key,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.84,
          metalness: 0.0,
          ...opts,
        }),
      );
    }
    return materials.get(key);
  }

  function addBox(parent, position, size, colorOrMat, opts = {}) {
    const mesh = new THREE.Mesh(
      unitBox,
      typeof colorOrMat === 'string' ? getMat(colorOrMat, opts.mat || {}) : colorOrMat,
    );
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(size[0], size[1], size[2]);
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = opts.receive !== false;
    parent.add(mesh);
    return mesh;
  }

  // ---------- Lighting ----------
  scene.add(new THREE.AmbientLight('#ffeedb', 1.05));

  const keyLight = new THREE.DirectionalLight('#fff1dc', 2.75);
  keyLight.position.set(9, 16, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 48;
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -10;
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.035;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#d6a074', 0.95);
  rimLight.position.set(-10, 6, -9);
  scene.add(rimLight);

  const warmFill = new THREE.DirectionalLight('#ffd9b0', 0.45);
  warmFill.position.set(4, -6, 8);
  scene.add(warmFill);

  // ---------- Island ----------
  const island = new THREE.Group();
  island.position.set(0, 0.15, 0);
  scene.add(island);

  for (let x = -4; x <= 4; x += 1) {
    for (let z = -4; z <= 4; z += 1) {
      const key = `${x},${z}`;
      const h = hash(x, z);

      if (inTop(x, z) && !POND.has(key)) {
        addBox(island, [x, 0, z], [1, 1, 1], TOP_COLORS[h % TOP_COLORS.length]);
        if (RAISED.has(key)) {
          addBox(island, [x, 0.6, z], [1, 0.2, 1], '#ead9c2');
        }
      }

      if (POND.has(key)) {
        addBox(
          island,
          [x, -0.34, z],
          [0.97, 0.34, 0.97],
          getMat('#a96136', { roughness: 0.12, metalness: 0.28 }),
          { cast: false },
        );
      }

      const dist = Math.hypot(x, z);
      if (dist <= 5.25 && !(Math.abs(x) === 4 && Math.abs(z) === 4)) {
        addBox(island, [x, -1, z], [1, 1, 1], DIRT_COLORS[0][h % 2]);
      }
      if (dist <= 4.38) {
        addBox(island, [x, -2, z], [1, 1, 1], DIRT_COLORS[1][h % 2]);
      }
      if (dist <= 3.48) {
        addBox(island, [x, -3, z], [1, 1, 1], DIRT_COLORS[2][h % 2]);
      }
      if (dist <= 2.48) {
        addBox(island, [x, -4, z], [1, 1, 1], DIRT_COLORS[3][h % 2]);
      }
    }
  }

  // Hanging underside blocks for a less tidy silhouette.
  addBox(island, [0, -5, 1], [0.92, 0.85, 0.92], DIRT_COLORS[3][0]);
  addBox(island, [-1, -5, -1], [0.86, 0.78, 0.86], DIRT_COLORS[2][1]);

  // Small rock beside the tree.
  addBox(island, [1, 0.67, -3], [0.78, 0.34, 0.78], '#d9b78f');
  addBox(island, [1.06, 1.05, -3.04], [0.5, 0.44, 0.5], '#ead7bd');

  // ---------- White blossom tree ----------
  const tree = new THREE.Group();
  tree.position.set(-3.0, 0, -1.05);
  island.add(tree);

  const trunkColor = '#553320';
  [1.26, 2.26, 3.26].forEach((y, i) => {
    addBox(tree, [0, y, 0], [0.62, 1, 0.62], i === 1 ? '#5d3823' : trunkColor);
  });
  addBox(tree, [-0.42, 3.18, 0.08], [0.7, 0.34, 0.34], '#5d3823');
  addBox(tree, [0.38, 3.02, -0.1], [0.62, 0.3, 0.3], trunkColor);

  const leafPalette = ['#f8f0e3', '#f2e7d5', '#eadbc5', '#f5ecde', '#e2cfb4'];
  const leafSize = 0.65;
  const leafStep = 0.675;

  function addCanopyLayer(y, radius, omitFn) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        if (omitFn && omitFn(dx, dz, radius)) continue;
        const color = leafPalette[Math.abs(dx * 5 + dz * 7 + Math.round(y * 10)) % leafPalette.length];
        addBox(
          tree,
          [dx * leafStep, y, dz * leafStep],
          [leafSize, leafSize, leafSize],
          color,
          { mat: { roughness: 0.9 } },
        );
      }
    }
  }

  addCanopyLayer(4.24, 2, (dx, dz) => Math.abs(dx) + Math.abs(dz) > 3 || (Math.abs(dx) === 2 && Math.abs(dz) === 2));
  addCanopyLayer(4.26 + 0.675, 2, (dx, dz) => Math.abs(dx) + Math.abs(dz) > 3 || (dx === -2 && dz === 2));
  addCanopyLayer(4.26 + 0.675 * 2, 1, null);
  addCanopyLayer(4.26 + 0.675 * 3, 1, (dx, dz) => Math.abs(dx) + Math.abs(dz) > 1);
  addBox(tree, [0, 4.26 + 0.675 * 3 + 0.36, 0], [0.56, 0.56, 0.56], '#f8f0e3');

  // A few tan accent leaves add warmth to the canopy.
  addBox(tree, [-1.35, 4.95, -0.675], [leafSize, leafSize, leafSize], '#d7b58c');
  addBox(tree, [1.35, 4.28, 0.675], [leafSize, leafSize, leafSize], '#dcbd97');

  // ---------- Brand block (FLX) ----------
  const block = new THREE.Group();
  const bx = 0.12;
  const bz = 0.12;
  const blockSize = 2;
  const blockY = 0.5 + 0.14 + blockSize / 2;
  block.position.set(bx, 0, bz);
  island.add(block);

  addBox(island, [bx, 0.57, bz], [2.56, 0.14, 2.56], '#dec19d');

  const blockMats = [
    getMat('#3c2317', { roughness: 0.74 }),
    getMat('#321d13', { roughness: 0.74 }),
    getMat('#f1e2cc', { roughness: 0.78 }),
    getMat('#2c1a11'),
    getMat('#3f2518', { roughness: 0.72 }),
    getMat('#392115', { roughness: 0.72 }),
  ];
  const blockMesh = new THREE.Mesh(unitBox, blockMats);
  blockMesh.position.set(0, blockY, 0);
  blockMesh.scale.set(blockSize, blockSize, blockSize);
  blockMesh.castShadow = true;
  blockMesh.receiveShadow = true;
  block.add(blockMesh);

  const pixelMat = getMat('#faf2e6', {
    roughness: 0.55,
    emissive: '#f0d2ae',
    emissiveIntensity: 0.36,
  });
  const GLYPHS = {
    F: ['11111', '10000', '11110', '10000', '10000'],
    L: ['10000', '10000', '10000', '10000', '11111'],
    X: ['10001', '01010', '00100', '01010', '10001'],
  };
  const pixelSize = 0.235;
  const pixelStep = 0.272;

  function buildGlyph(rows, face) {
    rows.forEach((row, r) => {
      [...row].forEach((cell, c) => {
        if (cell !== '1') return;
        const u = (c - 2) * pixelStep;
        const v = (2 - r) * pixelStep;
        if (face === 'front') {
          addBox(block, [u, blockY + v, blockSize / 2 + 0.03], [pixelSize, pixelSize, 0.08], pixelMat);
        } else if (face === 'right') {
          addBox(block, [blockSize / 2 + 0.03, blockY + v, -u], [0.08, pixelSize, pixelSize], pixelMat);
        } else if (face === 'back') {
          addBox(block, [-u, blockY + v, -blockSize / 2 - 0.03], [pixelSize, pixelSize, 0.08], pixelMat);
        } else {
          addBox(block, [-blockSize / 2 - 0.03, blockY + v, u], [0.08, pixelSize, pixelSize], pixelMat);
        }
      });
    });
  }

  buildGlyph(GLYPHS.F, 'front');
  buildGlyph(GLYPHS.X, 'right');
  buildGlyph(GLYPHS.L, 'left');
  buildGlyph(GLYPHS.F, 'back');

  // Top plate.
  addBox(block, [0, blockY + 1.03, 0], [1.52, 0.07, 1.52], '#d7b38a', { cast: false });
  addBox(block, [0, blockY + 1.07, 0], [0.74, 0.06, 0.74], '#f6ecdd', { cast: false });

  // Floating crystal cluster above the block.
  const crystal = new THREE.Group();
  crystal.position.set(bx, blockY + 2.0, bz);
  island.add(crystal);

  const crystalCore = addBox(
    crystal,
    [0, 0, 0],
    [0.46, 0.46, 0.46],
    getMat('#fff4e4', { roughness: 0.35, emissive: '#ffd9ac', emissiveIntensity: 0.85 }),
  );
  crystalCore.rotation.set(0.2, 0.5, 0.1);

  const orbitBits = new THREE.Group();
  crystal.add(orbitBits);
  [
    [0.72, 0.1, 0.1, 0.16],
    [-0.35, 0.42, -0.52, 0.12],
    [-0.25, -0.45, 0.5, 0.1],
  ].forEach(([x, y, z, s], i) => {
    addBox(
      orbitBits,
      [x, y, z],
      [s, s, s],
      i === 0 ? '#c8905f' : '#f6ecdd',
      { mat: { emissive: '#f4cfa6', emissiveIntensity: 0.35, roughness: 0.6 } },
    );
  });

  const crystalLight = new THREE.PointLight('#ffd9b0', 18, 7, 2);
  crystalLight.position.set(bx, blockY + 2.2, bz + 0.6);
  island.add(crystalLight);

  // ---------- Mini floating island ----------
  const mini = new THREE.Group();
  mini.position.set(4.05, 3.9, -2.7);
  const miniBaseY = mini.position.y;
  scene.add(mini);

  const miniSize = 0.58;
  const miniSpan = 0.6;
  for (let x = -1; x <= 1; x += 1) {
    for (let z = -1; z <= 1; z += 1) {
      if (Math.abs(x) === 1 && Math.abs(z) === 1) continue;
      const c = TOP_COLORS[(x + z + 4) % TOP_COLORS.length];
      addBox(mini, [x * miniSpan, 0, z * miniSpan], [miniSize, miniSize, miniSize], c);
      if (Math.abs(x) + Math.abs(z) <= 1) {
        addBox(mini, [x * miniSpan, -0.55, z * miniSpan], [miniSize * 0.96, miniSize * 0.9, miniSize * 0.96], DIRT_COLORS[1][(x + 2) % 2]);
      }
    }
  }
  addBox(mini, [0, -1.05, 0], [0.5, 0.55, 0.5], DIRT_COLORS[2][0]);
  addBox(mini, [0, 0.52, 0], [0.3, 0.44, 0.3], '#6a452e');
  addBox(mini, [0, 0.82, 0], [0.5, 0.32, 0.5], '#f5ecde');
  addBox(mini, [0.24, 0.66, 0.1], [0.32, 0.24, 0.32], '#ecdfca');

  // ---------- Clouds ----------
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#f7efe3',
    roughness: 1,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const clouds = [];
  const cloudDefs = [
    { pos: [-5.2, 6.1, -2.6], blocks: [[0, 0, 0, 2.4, 0.46, 0.9], [0.8, 0.3, 0.05, 1.5, 0.5, 0.7], [-0.9, -0.12, 0.1, 1.3, 0.3, 0.6]] },
    { pos: [5.4, 5.1, -4.4], blocks: [[0, 0, 0, 2.1, 0.4, 0.8], [-0.7, 0.26, 0, 1.2, 0.4, 0.6], [0.8, -0.1, 0.05, 1.2, 0.28, 0.6]] },
    { pos: [1.8, 7.5, -5.8], blocks: [[0, 0, 0, 2.6, 0.42, 0.8], [0.9, 0.25, 0, 1.3, 0.42, 0.7], [-1.1, -0.1, 0, 1.1, 0.28, 0.55]] },
    { pos: [-6.6, 4.4, 3.2], blocks: [[0, 0, 0, 1.8, 0.36, 0.7], [0.7, 0.22, 0, 1.1, 0.36, 0.6]] },
  ];
  cloudDefs.forEach((def, i) => {
    const group = new THREE.Group();
    group.position.set(...def.pos);
    def.blocks.forEach(([x, y, z, w, h, d]) => {
      addBox(group, [x, y, z], [w, h, d], cloudMat, { cast: false, receive: false });
    });
    scene.add(group);
    clouds.push({ group, baseX: def.pos[0], phase: i * 1.7, amp: 0.4 + i * 0.08, speed: 0.2 + i * 0.03 });
  });

  // ---------- Floating cubes ----------
  const floaterDefs = [
    { pos: [-4.7, 3.4, -0.2], size: 0.42, color: '#f2e4cf' },
    { pos: [4.5, 2.7, -0.9], size: 0.34, color: '#c8905f' },
    { pos: [4.7, 1.35, 2.4], size: 0.26, color: '#f6ecdd' },
    { pos: [-3.9, 1.4, 3.5], size: 0.3, color: '#d8b78f' },
    { pos: [2.9, 5.9, -3.5], size: 0.36, color: '#f4ead9' },
    { pos: [-1.2, 7.0, 2.8], size: 0.24, color: '#c8905f' },
    { pos: [5.8, 4.4, 1.4], size: 0.22, color: '#e9d5ba' },
    { pos: [-5.1, 5.0, 2.2], size: 0.2, color: '#f6ecdd' },
    { pos: [2.6, 2.3, 4.7], size: 0.18, color: '#c8905f' },
    { pos: [1.9, 6.6, 0.9], size: 0.14, color: '#f6ecdd' },
  ];
  const floaterMats = {
    '#f2e4cf': getMat('#f2e4cf'),
    '#f6ecdd': getMat('#f6ecdd', { emissive: '#f5d9b8', emissiveIntensity: 0.18 }),
    '#f4ead9': getMat('#f4ead9'),
    '#e9d5ba': getMat('#e9d5ba'),
    '#c8905f': getMat('#c8905f', { roughness: 0.7 }),
    '#d8b78f': getMat('#d8b78f'),
  };
  const floaters = floaterDefs.map((def, i) => {
    const mesh = addBox(scene, def.pos, [def.size, def.size, def.size], floaterMats[def.color], { receive: false });
    mesh.rotation.set(0.4 * i, 0.7 * i, 0.25 * i);
    return {
      mesh,
      baseY: def.pos[1],
      phase: i * 0.9,
      amp: 0.16 + (i % 3) * 0.07,
      speed: 0.8 + (i % 4) * 0.16,
      rx: 0.15 + (i % 3) * 0.1,
      ry: 0.2 + (i % 4) * 0.07,
    };
  });

  // ---------- State, animation and controls ----------
  const state = {
    autoRotate: true,
    tween: null,
  };
  let rafId = 0;
  let disposed = false;
  const clock = new THREE.Clock();

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const baseFov = w < 520 ? 38.5 : 34;
    camera.fov = camera.aspect < 0.95 ? Math.min(43, baseFov + (0.95 - camera.aspect) * 16) : baseFov;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const handleStart = () => {
    if (onStart) onStart();
  };
  controls.addEventListener('start', handleStart);

  const frame = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    if (state.tween) {
      const tw = state.tween;
      tw.t = Math.min(1, tw.t + dt / tw.duration);
      const k = easeInOutCubic(tw.t);
      camera.position.lerpVectors(tw.fromPos, tw.toPos, k);
      controls.target.lerpVectors(tw.fromTarget, tw.toTarget, k);
      camera.lookAt(controls.target);
      controls.autoRotate = false;
      if (tw.t >= 1) {
        state.tween = null;
        controls.enabled = true;
        controls.update();
      }
    } else {
      controls.autoRotate = state.autoRotate;
      controls.update();
    }

    crystalCore.position.y = Math.sin(time * 1.8) * 0.08;
    crystalCore.rotation.y += dt * 0.8;
    crystalCore.rotation.x = 0.2 + Math.sin(time * 0.9) * 0.15;
    orbitBits.rotation.y = time * 0.55;
    orbitBits.rotation.z = Math.sin(time * 0.5) * 0.18;
    crystalLight.intensity = 16 + Math.sin(time * 2.2) * 3;

    floaters.forEach((f) => {
      f.mesh.position.y = f.baseY + Math.sin(time * f.speed + f.phase) * f.amp;
      f.mesh.rotation.x += dt * f.rx;
      f.mesh.rotation.y += dt * f.ry;
    });

    clouds.forEach((c) => {
      c.group.position.x = c.baseX + Math.sin(time * c.speed + c.phase) * c.amp;
    });

    mini.position.y = miniBaseY + Math.sin(time * 0.95 + 0.8) * 0.2;
    mini.rotation.y = Math.sin(time * 0.24) * 0.1;

    renderer.render(scene, camera);
  };
  frame();

  return {
    gotoView(name) {
      const view = SCENE_VIEWS[name];
      if (!view) return;
      state.tween = {
        fromPos: camera.position.clone(),
        toPos: new THREE.Vector3(...view.pos),
        fromTarget: controls.target.clone(),
        toTarget: new THREE.Vector3(...view.target),
        t: 0,
        duration: 1.05,
      };
      controls.enabled = false;
      controls.autoRotate = false;
    },
    setAutoRotate(value) {
      state.autoRotate = value;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleStart);
      controls.dispose();
      materials.forEach((m) => m.dispose());
      cloudMat.dispose();
      unitBox.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode === container) container.removeChild(canvas);
    },
  };
}
