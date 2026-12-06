/* =========================================================
   ORBITA · Mundo 3D
   Escena Three.js de juguete: isla espacial, nave-carita,
   monedas, flota y celebraciones. API mínima en Orbita3D.
   ========================================================= */
(function () {
  'use strict';

  const canvas = document.getElementById('scene-3d');
  if (!canvas) return;

  const PALETTES = {
    nova:      { body: 0xf7f3ff, accent: 0x6d7eff, trim: 0xffd447, glow: 0x5deaff, glass: 0x9ff8ff },
    aurora:    { body: 0xe9fff8, accent: 0x20c39a, trim: 0xffe16b, glow: 0x62ffd1, glass: 0xc8fff3 },
    bubble:    { body: 0xfff0fb, accent: 0xf765b6, trim: 0x8ff4ff, glow: 0xff8ce3, glass: 0xd9f9ff },
    nebula:    { body: 0xe8dcff, accent: 0x8a54ea, trim: 0xffb0f7, glow: 0xd774ff, glass: 0xd6b6ff },
    eclipse:   { body: 0x343650, accent: 0xffbd4a, trim: 0xa79dc7, glow: 0xffc75e, glass: 0xffdda4 },
    phoenix:   { body: 0xfff1cf, accent: 0xf25b2c, trim: 0xffd44a, glow: 0xff8d3c, glass: 0xffe0a0 },
    void:      { body: 0xa39be0, accent: 0x3a2477, trim: 0x9ff5ff, glow: 0x8b78ff, glass: 0xc3bcff },
    comet:     { body: 0xe8faff, accent: 0x2f9ee6, trim: 0xffe69e, glow: 0x73e8ff, glass: 0xbdf4ff },
    prism:     { body: 0xf7ffff, accent: 0x67dcee, trim: 0xffbaf1, glow: 0x85f7ff, glass: 0xd8ffff },
    dragon:    { body: 0xe6ffd2, accent: 0x32a351, trim: 0xb8ff77, glow: 0x88ff62, glass: 0xd4ffba },
    solar:     { body: 0xfff9db, accent: 0xf5b62d, trim: 0xfff0a1, glow: 0xffdc55, glass: 0xfff3b8 },
    sovereign: { body: 0xfffdf0, accent: 0xd9b24b, trim: 0xfff1a0, glow: 0xffe788, glass: 0xfff6d0 },
    hologram:  { body: 0xddfff7, accent: 0x31d5b9, trim: 0xffbdf5, glow: 0x5dfff0, glass: 0xb9fff8 }
  };

  const FOLLOWER_COLORS = [0x65e8ff, 0xff85c8, 0xffd35c, 0x87f2b3, 0xad94ff, 0xffa56f];
  const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  let renderer = null;
  let scene = null;
  let camera = null;
  let clock = null;
  let ready = false;
  let failed = false;
  let rafId = 0;
  let lastRender = 0;
  let hidden = false;
  let initialized = false;

  const sceneWrap = document.getElementById('scene-3d-wrap');
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const data = {
    fleet: 0,
    rebirths: 0,
    skin: 'nova',
    rate: 0,
    clickPower: 1,
    premium: false,
    double: false,
    speed: false,
    click: false
  };

  let world;
  let island;
  let ship;
  let shipRoot;
  let shipBody;
  let shipMat;
  let accentMat;
  let trimMat;
  let glassMat;
  let engineMat;
  let engineGlowMat;
  let engineFlames = [];
  let engineLight;
  let crown;
  let auraRings = [];
  let followerGroup;
  let followers = [];
  let coinGroup;
  let orbitCoins = [];
  let planetBig;
  let planetRingA;
  let planetRingB;
  let planetSmall;
  let moon;
  let starField;
  let nebulaSprites = [];
  let floatingRocks = [];
  let burstParticles = [];
  let shockwaves = [];
  let tapTime = -10;
  let tapCritical = false;
  let currentSkin = '';
  let followerTarget = 0;
  let followerShown = 0;
  let shipScaleTarget = 1;
  let shipScale = 1;
  let lastTime = 0;
  let orbitAngle = 0;
  let orbitRadius = 10;

  const tmpColor = new THREE.Color();
  const tmpVec = new THREE.Vector3();

  function isReduced() {
    return document.body.classList.contains('reduced-motion') ||
      (reduceQuery && reduceQuery.matches);
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function orbitSpeedFor(rebirths) {
    const level = Math.max(0, Math.round(Number(rebirths) || 0));
    const production = Math.max(0, Number(data.rate) || 0);
    const speed = Math.min(3.0, 0.42 + level * 0.62 + Math.min(0.5, Math.log10(1 + production) * 0.35));
    return speed * (1 + Math.min(0.45, Math.log10(1 + level) * 0.06));
  }

  function toonMat(color, extra) {
    const options = Object.assign({
      color,
      roughness: 0.64,
      metalness: 0.02,
      flatShading: false
    }, extra || {});
    return new THREE.MeshStandardMaterial(options);
  }

  function addOutline(mesh, scale, color, opacity) {
    if (!mesh || !mesh.geometry) return null;
    const outline = new THREE.Mesh(
      mesh.geometry,
      new THREE.MeshBasicMaterial({
        color: color === undefined ? 0x24164d : color,
        side: THREE.BackSide,
        transparent: opacity !== undefined,
        opacity: opacity !== undefined ? opacity : 1
      })
    );
    outline.scale.setScalar(scale || 1.055);
    outline.raycast = function () {};
    mesh.add(outline);
    return outline;
  }

  function makeSoftSprite(color, size, opacity) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, color);
    grad.addColorStop(0.3, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: opacity === undefined ? 0.75 : opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    return sprite;
  }

  function makeNebulaSprite(hex, size, opacity) {
    const color = '#' + new THREE.Color(hex).getHexString();
    const sprite = makeSoftSprite(color, size, opacity);
    sprite.material.blending = THREE.NormalBlending;
    return sprite;
  }

  function init() {
    if (initialized) return ready;
    initialized = true;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(1, 1, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.BasicShadowMap;
      renderer.setClearColor(0x000000, 0);
    } catch (error) {
      failWebGL();
      return false;
    }

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x30206e, 0.0065);

    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 160);
    camera.position.set(0, 6.2, 14.5);

    clock = new THREE.Clock();
    buildLights();
    buildUniverse();
    buildIsland();
    buildShip();
    buildFollowers();
    buildCoins();
    buildShockwaves();
    applySkin('nova');

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(resize);
      observer.observe(sceneWrap || canvas);
    }
    if (reduceQuery && reduceQuery.addEventListener) reduceQuery.addEventListener('change', resize);

    resize();
    ready = true;
    document.body.classList.remove('no-webgl');
    document.body.classList.add('webgl-ready');
    rafId = requestAnimationFrame(frame);
    return true;
  }

  function failWebGL() {
    failed = true;
    ready = false;
    document.body.classList.add('no-webgl');
    if (sceneWrap) sceneWrap.classList.add('is-failed');
    if (renderer) {
      try { renderer.dispose(); } catch (e) { /* noop */ }
    }
  }

  function buildLights() {
    const hemi = new THREE.HemisphereLight(0xffe2ff, 0x342473, 1.05);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff0cf, 1.55);
    sun.position.set(7.5, 12, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -4;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 35;
    sun.shadow.bias = -0.001;
    scene.add(sun);

    const rimCyan = new THREE.PointLight(0x48ecff, 11, 30, 2);
    rimCyan.position.set(-6, 4.5, 5);
    scene.add(rimCyan);

    const rimPink = new THREE.PointLight(0xff5fa8, 9, 28, 2);
    rimPink.position.set(6, 3.5, 2.5);
    scene.add(rimPink);

    const padLight = new THREE.PointLight(0x79ffe0, 6, 12, 2);
    padLight.position.set(0, 1.6, 0);
    scene.add(padLight);
  }

  function buildUniverse() {
    world = new THREE.Group();
    scene.add(world);

    // Estrellas
    const starCount = 700;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const starPalette = [0xfff4d6, 0xc5f7ff, 0xffd9f2, 0xd7d0ff];
    for (let i = 0; i < starCount; i++) {
      const radius = rand(32, 82);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(rand(-0.75, 1));
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.75 + 4;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius - 8;
      tmpColor.setHex(starPalette[i % starPalette.length]);
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.2,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    starField = new THREE.Points(starGeo, starMat);
    world.add(starField);

    // Nebulosas suaves de fondo (pequeñas, para no lavar la escena)
    const n1 = makeNebulaSprite(0x9b5cff, 13, 0.26);
    n1.position.set(-17, 12, -28);
    world.add(n1);
    const n2 = makeNebulaSprite(0xff5ca8, 11, 0.18);
    n2.position.set(18, 2.5, -30);
    world.add(n2);
    const n3 = makeNebulaSprite(0x3de0ff, 9, 0.15);
    n3.position.set(10, 18, -26);
    world.add(n3);
    nebulaSprites.push(n1, n2, n3);

    // Planeta grande con anillos
    planetBig = new THREE.Group();
    const planetMat = new THREE.MeshToonMaterial({ color: 0xff5f9f });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(5.6, 36, 26), planetMat);
    planet.scale.set(1, 1, 1);
    planet.castShadow = false;
    planetBig.add(planet);
    const planetOutline = new THREE.Mesh(
      new THREE.SphereGeometry(5.78, 36, 26),
      new THREE.MeshBasicMaterial({ color: 0x2b165c, side: THREE.BackSide })
    );
    planetBig.add(planetOutline);

    const planetHighlight = new THREE.Mesh(
      new THREE.SphereGeometry(5.63, 36, 26),
      new THREE.MeshBasicMaterial({ color: 0xffc7df, transparent: true, opacity: 0.1, depthWrite: false })
    );
    planetBig.add(planetHighlight);

    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0xffd2e4,
      transparent: true,
      opacity: 0.54,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    planetRingA = new THREE.Mesh(new THREE.TorusGeometry(7.55, 0.5, 2, 90), ringMatA);
    planetRingA.rotation.x = Math.PI / 2.55;
    planetRingA.rotation.z = -0.28;
    planetRingA.scale.z = 0.7;
    planetBig.add(planetRingA);

    const ringMatB = new THREE.MeshBasicMaterial({
      color: 0x89ebff,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    planetRingB = new THREE.Mesh(new THREE.TorusGeometry(9.7, 0.14, 2, 90), ringMatB);
    planetRingB.rotation.x = Math.PI / 2.55;
    planetRingB.rotation.z = -0.28;
    planetBig.add(planetRingB);

    planetBig.position.set(-14.5, 10.5, -20);
    planetBig.rotation.z = -0.35;
    world.add(planetBig);

    // Luna pequeña
    moon = new THREE.Group();
    const moonBody = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      toonMat(0x74e8dc, { roughness: 0.6 })
    );
    moon.add(moonBody);
    const moonRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.06, 6, 48),
      new THREE.MeshBasicMaterial({ color: 0xcdfff9, transparent: true, opacity: 0.52 })
    );
    moonRing.rotation.x = Math.PI / 2.8;
    moonRing.rotation.z = 0.4;
    moon.add(moonRing);
    moon.position.set(10.7, 9.2, -10);
    world.add(moon);

    // Planeta diminuto de fondo
    planetSmall = new THREE.Group();
    const smallBody = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 18, 14),
      new THREE.MeshToonMaterial({ color: 0x7f6dff })
    );
    planetSmall.add(smallBody);
    const smallRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.08, 5, 40),
      new THREE.MeshBasicMaterial({ color: 0xffdd7a, transparent: true, opacity: 0.66 })
    );
    smallRing.rotation.x = Math.PI / 2.2;
    planetSmall.add(smallRing);
    planetSmall.position.set(12.4, 4.4, -16);
    world.add(planetSmall);

    // Rocas flotantes
    const rockMat = toonMat(0x7b58d6, { roughness: 0.82, flatShading: true });
    const rockMat2 = toonMat(0x5e40b6, { roughness: 0.82, flatShading: true });
    for (let i = 0; i < 7; i++) {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rand(0.18, 0.52), 0),
        i % 2 ? rockMat : rockMat2
      );
      const angle = Math.random() * Math.PI * 2;
      const radius = rand(6.5, 12);
      rock.position.set(Math.cos(angle) * radius, rand(0.7, 7.5), Math.sin(angle) * radius * 0.55 - 2);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      rock.userData = { baseY: rock.position.y, phase: Math.random() * Math.PI * 2, spin: rand(-0.4, 0.4) };
      world.add(rock);
      floatingRocks.push(rock);
    }
  }

  function buildIsland() {
    island = new THREE.Group();
    island.position.y = 0;
    world.add(island);

    // Base de roca
    const rockMat = toonMat(0x5a39b8, { roughness: 0.82, flatShading: true });
    const rockGeom = new THREE.CylinderGeometry(4.4, 1.35, 2.2, 11, 3);
    const rock = new THREE.Mesh(rockGeom, rockMat);
    rock.position.y = 0.15;
    rock.rotation.y = Math.PI / 11;
    rock.castShadow = true;
    rock.receiveShadow = true;
    island.add(rock);

    const rockBand = new THREE.Mesh(
      new THREE.CylinderGeometry(4.43, 4.0, 0.5, 11, 1),
      toonMat(0x7b56df, { roughness: 0.76, flatShading: true })
    );
    rockBand.position.y = 0.98;
    rockBand.rotation.y = Math.PI / 11;
    island.add(rockBand);

    // Césped / plataforma pastel
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(4.32, 4.32, 0.36, 24),
      toonMat(0x7de4c8, { roughness: 0.72 })
    );
    top.position.y = 1.24;
    top.receiveShadow = true;
    island.add(top);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.31, 0.095, 7, 70),
      new THREE.MeshBasicMaterial({ color: 0xd8fff2, transparent: true, opacity: 0.66 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.43;
    island.add(rim);

    // Pista de aterrizaje
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.7, 0.2, 30),
      toonMat(0x342572, { roughness: 0.58 })
    );
    pad.position.y = 1.48;
    pad.receiveShadow = true;
    island.add(pad);

    const padInset = new THREE.Mesh(
      new THREE.CylinderGeometry(2.23, 2.23, 0.12, 30),
      toonMat(0x4f3ca8, { roughness: 0.5 })
    );
    padInset.position.y = 1.6;
    padInset.receiveShadow = true;
    island.add(padInset);

    const padRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.38, 0.055, 6, 54),
      new THREE.MeshBasicMaterial({ color: 0x6dffe4 })
    );
    padRing.rotation.x = Math.PI / 2;
    padRing.position.y = 1.68;
    island.add(padRing);

    const padRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.034, 5, 44),
      new THREE.MeshBasicMaterial({ color: 0x69e9ff, transparent: true, opacity: 0.54 })
    );
    padRing2.rotation.x = Math.PI / 2;
    padRing2.position.y = 1.69;
    island.add(padRing2);

    // Balizas de la pista
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xffd35f,
      emissive: 0xffa800,
      emissiveIntensity: 1.3,
      roughness: 0.38
    });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), beaconMat);
      beacon.position.set(Math.cos(angle) * 3.1, 1.7, Math.sin(angle) * 3.1);
      island.add(beacon);
    }

    // Cristales que flotan bajo la isla
    const crystalColors = [0x62f0ff, 0xff7fc8, 0xffd85e, 0xa78bff];
    for (let i = 0; i < 9; i++) {
      const crystal = new THREE.Mesh(
        new THREE.ConeGeometry(rand(0.16, 0.34), rand(0.8, 1.9), 5),
        new THREE.MeshStandardMaterial({
          color: crystalColors[i % crystalColors.length],
          emissive: crystalColors[i % crystalColors.length],
          emissiveIntensity: 0.24,
          roughness: 0.24,
          transparent: true,
          opacity: 0.88
        })
      );
      const angle = rand(0, Math.PI * 2);
      const radius = rand(1.15, 3.25);
      crystal.position.set(Math.cos(angle) * radius, rand(-2.45, -1.35), Math.sin(angle) * radius);
      crystal.rotation.z = rand(-0.35, 0.35);
      crystal.userData = { baseY: crystal.position.y, phase: rand(0, 6.28) };
      island.add(crystal);
    }

    // Arbustos de burbuja
    const bushColors = [0x7dffbc, 0x9f8dff, 0xff8fd1, 0x75eaff];
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + 0.2;
      const radius = rand(3.45, 4.0);
      const bush = new THREE.Group();
      const size = rand(0.16, 0.34);
      for (let k = 0; k < 3; k++) {
        const bubble = new THREE.Mesh(
          new THREE.SphereGeometry(size * (1 - k * 0.16), 10, 8),
          toonMat(bushColors[(i + k) % bushColors.length], { roughness: 0.45 })
        );
        bubble.position.set(rand(-0.2, 0.2), k * size * 0.8, rand(-0.18, 0.18));
        bush.add(bubble);
      }
      bush.position.set(Math.cos(angle) * radius, 1.44, Math.sin(angle) * radius);
      bush.scale.setScalar(rand(0.8, 1.25));
      island.add(bush);
    }

    // Faros redondos de los lados
    for (let side = -1; side <= 1; side += 2) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.09, 1.45, 8),
        toonMat(0xc9c2f7, { roughness: 0.35 })
      );
      pole.position.set(side * 3.55, 2.2, 1.7);
      island.add(pole);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 10),
        new THREE.MeshStandardMaterial({
          color: side < 0 ? 0x62f1ff : 0xff8bcf,
          emissive: side < 0 ? 0x2adfff : 0xff3c9e,
          emissiveIntensity: 1.2,
          roughness: 0.2
        })
      );
      lamp.position.set(side * 3.55, 2.98, 1.7);
      island.add(lamp);
      const lampGlow = makeSoftSprite(side < 0 ? '#62f1ff' : '#ff8bcf', 1.35, 0.4);
      lampGlow.position.copy(lamp.position);
      island.add(lampGlow);
    }

    // Portal de luz detrás de la nave
    const portal = new THREE.Group();
    const portalRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.055, 6, 64),
      new THREE.MeshBasicMaterial({ color: 0xffd75f, transparent: true, opacity: 0.52 })
    );
    portal.add(portalRing);
    const portalRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.46, 0.025, 5, 64),
      new THREE.MeshBasicMaterial({ color: 0x73e9ff, transparent: true, opacity: 0.34 })
    );
    portal.add(portalRing2);
    portal.position.set(0, 3.6, -2.8);
    portal.rotation.x = 0.1;
    portal.userData.spin = portalRing2;
    island.add(portal);
    island.userData.portal = portal;
    island.userData.portalRing = portalRing;

    // Destellos ambientales
    for (let i = 0; i < 8; i++) {
      const glint = makeSoftSprite(i % 2 ? '#ffd86c' : '#7af4ff', rand(0.3, 0.7), 0.6);
      const angle = rand(0, Math.PI * 2);
      glint.position.set(Math.cos(angle) * rand(3.3, 5.7), rand(1.8, 5.4), Math.sin(angle) * rand(2.0, 4.2));
      glint.userData = { baseY: glint.position.y, phase: rand(0, 8), speed: rand(0.3, 0.8) };
      island.add(glint);
      floatingRocks.push(glint);
    }
  }

  function buildShip() {
    ship = new THREE.Group();
    ship.position.set(0, 3.55, 0);
    ship.rotation.y = -0.04;
    world.add(ship);
    shipRoot = new THREE.Group();
    ship.add(shipRoot);

    shipMat = new THREE.MeshStandardMaterial({ color: 0xf7f3ff, roughness: 0.46, metalness: 0.06 });
    accentMat = new THREE.MeshStandardMaterial({ color: 0x6d7eff, roughness: 0.42, metalness: 0.12 });
    trimMat = new THREE.MeshStandardMaterial({ color: 0xffd447, roughness: 0.34, metalness: 0.16 });
    glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x9ff8ff,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      transmission: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.12
    });
    const darkMat = toonMat(0x2a1b5e, { roughness: 0.35 });
    const metalMat = toonMat(0xc9c7f7, { roughness: 0.26, metalness: 0.4 });
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff87bf, transparent: true, opacity: 0.88 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1e1543 });
    const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Cuerpo principal
    shipBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.83, 1.48, 8, 20), shipMat);
    shipBody.castShadow = true;
    shipRoot.add(shipBody);
    addOutline(shipBody, 1.055);

    // Franja inferior
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.72, 0.34, 24), accentMat);
    stripe.position.y = -0.97;
    stripe.castShadow = true;
    shipRoot.add(stripe);

    // Cúpula de cristal
    const canopyRim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 22), trimMat);
    canopyRim.position.set(0, 0.5, 0.68);
    canopyRim.rotation.x = Math.PI / 2;
    shipRoot.add(canopyRim);

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.9), glassMat);
    canopy.scale.set(1.0, 0.92, 0.66);
    canopy.position.set(0, 0.57, 0.54);
    canopy.rotation.x = -0.15;
    shipRoot.add(canopy);

    // Carita de piloto dentro de la cúpula
    const face = new THREE.Group();
    face.position.set(0, 0.56, 0.95);
    const faceBall = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 12), toonMat(0xbfffe9, { roughness: 0.42 }));
    faceBall.scale.set(1, 0.94, 0.55);
    face.add(faceBall);
    for (let side = -1; side <= 1; side += 2) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 8), eyeWhiteMat);
      eye.scale.set(1, 1.35, 0.52);
      eye.position.set(side * 0.13, 0.08, 0.245);
      face.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), pupilMat);
      pupil.position.set(side * 0.13, 0.075, 0.31);
      face.add(pupil);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 5), shineMat);
      shine.position.set(side * 0.115 + 0.016, 0.11, 0.35);
      face.add(shine);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), cheekMat);
      cheek.scale.set(1, 0.52, 0.3);
      cheek.position.set(side * 0.215, -0.075, 0.235);
      face.add(cheek);
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 5, 12, Math.PI), pupilMat);
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, -0.075, 0.30);
    face.add(mouth);
    shipRoot.add(face);

    // Brillo de la cúpula
    const canopyShine = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 })
    );
    canopyShine.scale.set(1.8, 0.55, 0.22);
    canopyShine.position.set(-0.17, 0.84, 0.92);
    shipRoot.add(canopyShine);

    // Aletas laterales
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0.2);
    finShape.lineTo(1.15, -0.52);
    finShape.lineTo(0.82, -0.72);
    finShape.lineTo(0.18, -0.16);
    finShape.closePath();
    const finGeom = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
      steps: 1
    });
    finGeom.center();
    for (let side = -1; side <= 1; side += 2) {
      const fin = new THREE.Mesh(finGeom, accentMat);
      fin.position.set(side * 0.9, -0.56, -0.02);
      fin.rotation.y = side < 0 ? Math.PI : 0;
      fin.rotation.z = side * 0.12;
      fin.castShadow = true;
      shipRoot.add(fin);
      addOutline(fin, 1.055);
    }

    // Aleta dorsal
    const dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(0, 0);
    dorsalShape.quadraticCurveTo(0.38, 0.8, 0.05, 1.1);
    dorsalShape.lineTo(-0.15, 0.82);
    dorsalShape.lineTo(-0.1, 0);
    dorsalShape.closePath();
    const dorsalGeom = new THREE.ExtrudeGeometry(dorsalShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2
    });
    dorsalGeom.center();
    const dorsal = new THREE.Mesh(dorsalGeom, trimMat);
    dorsal.position.set(0, 0.8, -0.66);
    dorsal.rotation.y = Math.PI / 2;
    dorsal.rotation.z = Math.PI / 2;
    shipRoot.add(dorsal);
    addOutline(dorsal, 1.055);

    // Propulsores laterales
    const boosterGeom = new THREE.CylinderGeometry(0.2, 0.24, 0.92, 12);
    for (let side = -1; side <= 1; side += 2) {
      const booster = new THREE.Mesh(boosterGeom, metalMat);
      booster.position.set(side * 0.83, -0.46, -0.3);
      booster.castShadow = true;
      shipRoot.add(booster);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.2, 10), darkMat);
      nozzle.position.set(side * 0.83, -0.98, -0.3);
      shipRoot.add(nozzle);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.62, 8),
        new THREE.MeshBasicMaterial({ color: 0x5deaff, transparent: true, opacity: 0.84, blending: THREE.AdditiveBlending })
      );
      flame.position.set(side * 0.83, -1.34, -0.3);
      flame.rotation.z = Math.PI;
      flame.userData.baseScale = 1;
      shipRoot.add(flame);
      engineFlames.push(flame);
    }

    // Motor central
    const engineNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.48, 0.42, 16), darkMat);
    engineNozzle.position.y = -1.58;
    shipRoot.add(engineNozzle);
    const engineRing = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 6, 20), trimMat);
    engineRing.rotation.x = Math.PI / 2;
    engineRing.position.y = -1.78;
    shipRoot.add(engineRing);
    engineMat = new THREE.MeshBasicMaterial({
      color: 0x5deaff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const mainFlame = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.95, 12), engineMat);
    mainFlame.position.y = -2.08;
    mainFlame.rotation.z = Math.PI;
    mainFlame.userData.baseScale = 1.2;
    shipRoot.add(mainFlame);
    engineFlames.push(mainFlame);
    engineGlowMat = new THREE.SpriteMaterial({
      color: 0x5deaff,
      map: makeSoftSprite('#5deaff', 1, 1).material.map,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const engineGlow = new THREE.Sprite(engineGlowMat);
    engineGlow.position.set(0, -1.95, 0);
    engineGlow.scale.set(1.15, 1.15, 1);
    shipRoot.add(engineGlow);

    engineLight = new THREE.PointLight(0x5deaff, 4.5, 6, 2);
    engineLight.position.set(0, -1.75, 0);
    shipRoot.add(engineLight);

    // Antena y estrellita
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.65, 6), metalMat);
    antenna.position.set(0.24, 1.65, -0.2);
    antenna.rotation.z = -0.22;
    shipRoot.add(antenna);
    const antennaStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: 0xffdf67, emissive: 0xffaa1e, emissiveIntensity: 0.8, roughness: 0.28 })
    );
    antennaStar.position.set(0.32, 1.94, -0.2);
    shipRoot.add(antennaStar);
    ship.userData.antennaStar = antennaStar;

    // Remaches decorativos
    const rivetMat = new THREE.MeshStandardMaterial({ color: 0xffe692, roughness: 0.3 });
    for (let i = 0; i < 4; i++) {
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 5), rivetMat);
      const angle = (i / 4) * Math.PI * 2;
      rivet.position.set(Math.cos(angle) * 0.48, -0.74, Math.sin(angle) * 0.48);
      shipRoot.add(rivet);
    }

    // Sombra suave sobre la pista
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.35, 26),
      new THREE.MeshBasicMaterial({ color: 0x1a1140, transparent: true, opacity: 0.26, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 1.72;
    shadow.scale.set(1.1, 0.52, 1);
    island.add(shadow);
    ship.userData.shadow = shadow;

    // Anillos de legado (renacimientos)
    for (let i = 0; i < 3; i++) {
      const aura = new THREE.Mesh(
        new THREE.TorusGeometry(1.45 + i * 0.28, 0.025, 5, 54),
        new THREE.MeshBasicMaterial({
          color: i === 1 ? 0x72edff : 0xffd964,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending
        })
      );
      aura.rotation.x = Math.PI / 2.25;
      aura.rotation.z = i * 0.6;
      aura.position.y = 0.1;
      aura.visible = false;
      shipRoot.add(aura);
      auraRings.push(aura);
    }

    // Corona Premium
    crown = new THREE.Group();
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0xffd34b,
      emissive: 0xff9b00,
      emissiveIntensity: 0.5,
      metalness: 0.45,
      roughness: 0.24
    });
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.16, 5), crownMat);
    crown.add(crownBase);
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.3, 5), crownMat);
      point.position.set(Math.cos(angle) * 0.27, 0.2, Math.sin(angle) * 0.27);
      crown.add(point);
    }
    const crownJewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x73f4ff })
    );
    crownJewel.position.y = 0.09;
    crown.add(crownJewel);
    crown.position.set(0, 2.05, 0);
    crown.visible = false;
    shipRoot.add(crown);

    // Nombre flotante no: la UI HTML ya muestra la placa.

    shipRoot.position.y = 0.15;
  }

  function buildFollower() {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.46 });
    const accentMatF = new THREE.MeshStandardMaterial({ color: 0x69eaff, roughness: 0.4, emissive: 0x0c2238, emissiveIntensity: 0.4 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.32, 5, 10), bodyMat);
    body.rotation.x = Math.PI / 2;
    group.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 8), accentMatF);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = 0.48;
    group.add(nose);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.28), accentMatF);
    wing.position.z = -0.1;
    group.add(wing);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.36, 6),
      new THREE.MeshBasicMaterial({ color: 0x74f3ff, transparent: true, opacity: 0.76, blending: THREE.AdditiveBlending })
    );
    flame.rotation.x = Math.PI / 2;
    flame.position.z = -0.55;
    group.add(flame);
    group.userData.flame = flame;
    group.visible = false;
    followerGroup.add(group);
    return group;
  }

  function buildFollowers() {
    followerGroup = new THREE.Group();
    world.add(followerGroup);
    const max = 18;
    for (let i = 0; i < max; i++) {
      const follower = buildFollower();
      const color = new THREE.Color(FOLLOWER_COLORS[i % FOLLOWER_COLORS.length]);
      follower.traverse(child => {
        if (child.isMesh && child.material) {
          if (child.material.color && child.material.type !== 'MeshBasicMaterial') {
            // Las alas y la nariz reciben el color del escuadrón.
            if (child.geometry.type === 'ConeGeometry' || child.geometry.type === 'BoxGeometry') {
              child.material.color.copy(color);
            }
          }
        }
      });
      follower.userData = {
        phase: (i / max) * Math.PI * 2,
        radius: rand(4.4, 6.2),
        height: rand(3.0, 6.2),
        speed: rand(0.06, 0.13) * (i % 2 ? 1 : -1),
        scale: rand(0.42, 0.7),
        bob: rand(0, Math.PI * 2)
      };
      followers.push(follower);
    }
  }

  function buildCoins() {
    coinGroup = new THREE.Group();
    world.add(coinGroup);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffcb3f,
      emissive: 0xff8a00,
      emissiveIntensity: 0.24,
      metalness: 0.55,
      roughness: 0.25
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xffe482,
      emissive: 0xffae14,
      emissiveIntensity: 0.35,
      metalness: 0.5,
      roughness: 0.3
    });
    for (let i = 0; i < 7; i++) {
      const coin = new THREE.Group();
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.075, 18), coinMat);
      face.rotation.x = Math.PI / 2;
      coin.add(face);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.035, 5, 20), edgeMat);
      inner.position.z = 0.05;
      coin.add(inner);
      const sparkle = makeSoftSprite('#ffe794', 0.8, 0.4);
      sparkle.position.z = 0.12;
      coin.add(sparkle);
      coin.userData = {
        angle: (i / 7) * Math.PI * 2,
        radius: rand(2.2, 3.2),
        height: rand(2.6, 6.0),
        speed: rand(0.17, 0.3) * (i % 2 ? -1 : 1),
        bob: rand(0, 6.28),
        spin: rand(0.4, 1.2)
      };
      coinGroup.add(coin);
      orbitCoins.push(coin);
    }
  }

  function buildShockwaves() {
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.035, 6, 54),
        new THREE.MeshBasicMaterial({
          color: 0xffdc6b,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      mesh.visible = false;
      mesh.userData.life = 0;
      shipRoot.add(mesh);
      shockwaves.push(mesh);
    }
  }

  function applySkin(id) {
    const palette = PALETTES[id] || PALETTES.nova;
    if (!shipMat) return;
    currentSkin = id;
    shipMat.color.setHex(palette.body);
    accentMat.color.setHex(palette.accent);
    trimMat.color.setHex(palette.trim);
    glassMat.color.setHex(palette.glass);
    engineGlowMat.color.setHex(palette.glow);
    if (engineLight) engineLight.color.setHex(palette.glow);
    engineFlames.forEach(flame => {
      if (flame.material && flame.material.color) flame.material.color.setHex(palette.glow);
    });
    if (engineMat) engineMat.color.setHex(palette.glow);
    if (data.premium) {
      trimMat.emissive = new THREE.Color(0x5f4200);
      trimMat.emissiveIntensity = 0.18;
    } else {
      trimMat.emissive = new THREE.Color(0x000000);
      trimMat.emissiveIntensity = 0;
    }
  }

  function setState(next) {
    if (!next || !ready) return;
    const skinChanged = next.skin && next.skin !== currentSkin;
    Object.assign(data, next);
    if (skinChanged) applySkin(data.skin);
    if (crown) crown.visible = Boolean(data.premium);

    auraRings.forEach((ring, index) => {
      ring.visible = (Number(data.rebirths) || 0) > index;
    });

    const fleet = Math.max(0, Number(data.fleet) || 0);
    followerTarget = fleet <= 0 ? 0 : Math.min(followers.length, Math.ceil(1 + Math.log10(fleet + 1) * 4.2));
    const rate = Math.max(0, Number(data.rate) || 0);
    shipScaleTarget = 1 + Math.min(0.42, Math.log10(fleet + 1) * 0.075) + Math.min(0.28, (Number(data.rebirths) || 0) * 0.018);
    ship.userData.rate = rate;
    ship.userData.skin = data.skin;
    if (engineLight) {
      engineLight.intensity = (data.double ? 6.5 : 4.5) + Math.min(7, Math.log10(rate + 1) * 1.6);
    }
    if (engineGlowMat) engineGlowMat.opacity = data.double ? 0.48 : 0.32;
  }

  let shockwaveCursor = 0;

  function pulse(critical) {
    if (!ready) return;
    tapTime = lastTime;
    tapCritical = Boolean(critical);
    const waveCount = critical ? 3 : 2;
    for (let i = 0; i < waveCount; i++) {
      shockwaveCursor = (shockwaveCursor + 1) % shockwaves.length;
      const wave = shockwaves[shockwaveCursor];
      if (!wave) continue;
      wave.visible = true;
      wave.userData.life = 0.58 + i * 0.10;
      wave.userData.maxLife = wave.userData.life;
      wave.userData.delay = i * 0.08;
      wave.userData.critical = tapCritical;
      wave.position.set(0, 0.1 + i * 0.15, 0);
      wave.rotation.set(0, 0, 0);
      wave.scale.setScalar(0.9 + i * 0.5);
      wave.material.color.setHex(tapCritical ? 0x9ef8ff : 0xffdc6b);
      wave.material.opacity = 0.78;
    }
    burst(critical);
  }

  function burst(critical) {
    if (!ready) return;
    const colors = critical ? [0x8ffbff, 0xffdf70, 0xffffff, 0xff9bd7] : [0xffd35c, 0x7ceaff, 0xc6a8ff];
    const count = critical ? 18 : 10;
    for (let i = 0; i < count; i++) {
      if (burstParticles.length > 64) break;
      const geometry = Math.random() > 0.45
        ? new THREE.IcosahedronGeometry(rand(0.055, 0.12), 0)
        : new THREE.TorusGeometry(rand(0.06, 0.11), 0.025, 4, 8);
      const material = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const particle = new THREE.Mesh(geometry, material);
      const startY = ship.position.y + rand(-0.5, 1.2);
      particle.position.set(rand(-0.45, 0.45), startY, rand(-0.25, 0.5));
      particle.userData.life = rand(0.7, 1.2);
      particle.userData.maxLife = particle.userData.life;
      particle.userData.velocity = new THREE.Vector3(rand(-2.2, 2.2), rand(1.2, 3.8), rand(-1.1, 1.1));
      particle.userData.spin = new THREE.Vector3(rand(-7, 7), rand(-7, 7), rand(-7, 7));
      world.add(particle);
      burstParticles.push(particle);
    }
  }

  function onPointerMove(event) {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    pointer.tx = clamp((event.clientX / w) * 2 - 1, -1, 1);
    pointer.ty = clamp((event.clientY / h) * 2 - 1, -1, 1);
  }

  function onVisibility() {
    hidden = document.hidden;
    if (hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (ready && !rafId) {
      clock.getDelta();
      rafId = requestAnimationFrame(frame);
    }
  }

  function resize() {
    if (!renderer || !camera) return;
    const width = Math.max(1, (sceneWrap || canvas.parentElement || canvas).clientWidth);
    const height = Math.max(1, (sceneWrap || canvas.parentElement || canvas).clientHeight);
    if (width < 2 || height < 2) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    camera.aspect = aspect;
    if (aspect < 0.78) {
      camera.fov = 51;
      camera.position.set(0, 6.6, 18.2);
    } else if (aspect < 1.05) {
      camera.fov = 46;
      camera.position.set(0, 6.3, 16.2);
    } else {
      camera.fov = 41;
      camera.position.set(0, 6.1, 14.6);
    }
    camera.lookAt(0, 3.15, 0);
    camera.updateProjectionMatrix();
  }

  function animateFollowers(t, reduced) {
    let visibleTarget = Math.round(followerTarget);
    while (followerShown < visibleTarget) {
      followers[followerShown].visible = true;
      followerShown++;
    }
    while (followerShown > visibleTarget) {
      followerShown--;
      followers[followerShown].visible = false;
    }

    followers.forEach((follower, index) => {
      if (!follower.visible) return;
      const d = follower.userData;
      const angle = d.phase + t * d.speed * (reduced ? 0.15 : 1);
      const radius = d.radius + Math.sin(t * 0.42 + d.phase) * 0.28;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.66 - 0.3;
      const y = d.height + Math.sin(t * 0.9 + d.bob) * 0.36;
      follower.position.set(x, y, z);
      follower.scale.setScalar(d.scale * (1 + Math.sin(t * 1.4 + d.phase) * 0.04));
      const nextAngle = angle + 0.03 * Math.sign(d.speed || 1);
      const nx = Math.cos(nextAngle) * radius;
      const nz = Math.sin(nextAngle) * radius * 0.66 - 0.3;
      follower.lookAt(nx, y, nz);
      if (follower.userData.flame) {
        const sc = 0.7 + Math.sin(t * 9 + index) * 0.16;
        follower.userData.flame.scale.set(1, sc, 1);
      }
    });
  }

  function animateCoins(t, reduced) {
    orbitCoins.forEach((coin, index) => {
      const d = coin.userData;
      const angle = d.angle + t * d.speed * (reduced ? 0.25 : 1);
      coin.position.set(
        Math.cos(angle) * d.radius,
        d.height + Math.sin(t * 0.8 + d.bob) * 0.24,
        Math.sin(angle) * d.radius * 0.6
      );
      coin.rotation.y = t * d.spin;
      coin.rotation.z = Math.sin(t * 0.6 + d.bob) * 0.35;
      coin.rotation.x = Math.sin(t * 0.5 + index) * 0.2;
    });
  }

  function animateShockwaves(dt) {
    shockwaves.forEach(wave => {
      if (!wave.visible) return;
      if (wave.userData.delay > 0) {
        wave.userData.delay -= dt;
        return;
      }
      wave.userData.life -= dt;
      const progress = 1 - Math.max(0, wave.userData.life) / wave.userData.maxLife;
      const scale = 0.9 + progress * 4.1;
      wave.scale.set(scale, scale, scale);
      wave.rotation.z = progress * 0.6;
      wave.material.opacity = Math.max(0, (1 - progress) * 0.7);
      if (wave.userData.life <= 0) wave.visible = false;
    });
  }

  function animateParticles(dt) {
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const particle = burstParticles[i];
      particle.userData.life -= dt;
      if (particle.userData.life <= 0) {
        world.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        burstParticles.splice(i, 1);
        continue;
      }
      particle.position.addScaledVector(particle.userData.velocity, dt);
      particle.userData.velocity.y -= 5.2 * dt;
      particle.rotation.x += particle.userData.spin.x * dt;
      particle.rotation.y += particle.userData.spin.y * dt;
      particle.rotation.z += particle.userData.spin.z * dt;
      const alpha = clamp(particle.userData.life / particle.userData.maxLife, 0, 1);
      particle.material.opacity = alpha;
      particle.scale.setScalar(0.5 + alpha * 0.8);
    }
  }

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (!ready || hidden) return;

    const dtRaw = clock.getDelta();
    const dt = Math.min(dtRaw, 0.05);
    const t = clock.elapsedTime;
    lastTime = t;
    const reduced = isReduced();
    const motion = reduced ? 0.2 : 1;

    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    if (!reduced) {
      camera.position.x = pointer.x * 0.55;
      camera.position.y = 6.15 + pointer.y * -0.24;
      camera.lookAt(ship.position.x, ship.position.y + 0.4, ship.position.z);
    } else {
      camera.position.x = 0;
      camera.position.y = 6.15;
      camera.lookAt(ship.position.x, ship.position.y + 0.4, ship.position.z);
    }

    // Isla flotante
    island.position.y = Math.sin(t * 0.5) * 0.08 * motion;
    island.rotation.y = Math.sin(t * 0.12) * 0.035 * motion;

    // Nave: órbita alrededor del planeta, más grande y más rápida con cada renacimiento
    const rebirthLevel = Math.max(0, Math.round(Number(data.rebirths) || 0));
    const planetScale = 1 + Math.min(0.6, rebirthLevel * 0.16);
    if (planetBig) {
      planetBig.scale.setScalar(planetScale);
      planetBig.rotation.z = -0.35 + rebirthLevel * 0.3;
    }
    const effectivePlanet = 5.6 * planetScale;
    const nextOrbitRadius = effectivePlanet + 4.6;
    if (Math.abs(nextOrbitRadius - orbitRadius) > 0.01) orbitRadius = nextOrbitRadius;
    const speed = orbitSpeedFor(rebirthLevel);
    orbitAngle += speed * dt * motion;
    const orbitR = orbitRadius;
    const orbitX = planetBig ? planetBig.position.x : -14.5;
    const orbitZ = planetBig ? planetBig.position.z : -20;

    shipScale += (shipScaleTarget - shipScale) * 0.06;
    const tapAge = t - tapTime;
    let bounce = 0;
    let squash = 1;
    if (tapAge >= 0 && tapAge < 0.5 && !reduced) {
      const p = tapAge / 0.5;
      bounce = Math.sin(p * Math.PI) * (tapCritical ? 0.7 : 0.45);
      squash = 1 + Math.sin(p * Math.PI) * 0.055;
    }
    const hoverY = 3.55 + Math.sin(t * 1.35) * 0.12 * motion + bounce;
    ship.position.set(
      orbitX + Math.cos(orbitAngle) * orbitR,
      hoverY,
      orbitZ + Math.sin(orbitAngle) * orbitR
    );
    shipRoot.scale.set(shipScale * squash, shipScale / squash, shipScale * squash);
    shipRoot.rotation.z = Math.sin(t * 0.9) * 0.032 * motion;
    shipRoot.rotation.x = Math.sin(t * 0.7 + 0.6) * 0.022 * motion;
    ship.rotation.y = -0.04 + Math.sin(t * 0.36) * 0.08 * motion + pointer.x * 0.035;
    ship.rotation.x = pointer.y * 0.018;

    ship.userData.shadow.position.y = 1.72;
    const shadowScale = 1.06 - (ship.position.y - 3.55) * 0.08;
    ship.userData.shadow.scale.set(1.1 * shadowScale, 0.52 * shadowScale, 1);

    // Energía del motor según producción
    const rate = Math.max(0, ship.userData.rate || 0);
    const energy = clamp(Math.log10(rate + 1) / 6, 0, 1);
    engineFlames.forEach((flame, index) => {
      const base = flame.userData.baseScale || 1;
      const pulseScale = 0.78 + Math.sin(t * 11 + index * 1.7) * 0.14 + energy * 0.45 + (data.speed ? 0.18 : 0);
      flame.scale.set(0.9 + energy * 0.16, base * pulseScale, 0.9 + energy * 0.16);
      flame.material.opacity = 0.54 + energy * 0.28 + Math.sin(t * 13 + index) * 0.07;
    });
    if (engineGlowMat) {
      engineGlowMat.opacity = 0.28 + energy * 0.18 + Math.sin(t * 7) * 0.035 + (data.double ? 0.08 : 0);
    }
    if (engineLight) {
      engineLight.intensity = (data.double ? 6.5 : 4.5) + energy * 6;
    }
    if (ship.userData.antennaStar) {
      const st = ship.userData.antennaStar;
      st.rotation.y = t * 1.5;
      st.position.y = 1.94 + Math.sin(t * 2.2) * 0.035;
    }
    if (crown && crown.visible) {
      crown.position.y = 2.05 + Math.sin(t * 2.1) * 0.035;
      crown.rotation.y = Math.sin(t * 0.8) * 0.16;
    }
    auraRings.forEach((ring, index) => {
      ring.rotation.z = t * (0.22 + index * 0.06) * (index % 2 ? -1 : 1);
      ring.rotation.x = Math.PI / 2.25 + Math.sin(t * 0.5 + index) * 0.08;
    });

    // Portal
    if (island.userData.portal) {
      island.userData.portalRing.rotation.z = t * 0.18;
      island.userData.portalRing.material.opacity = 0.42 + Math.sin(t * 1.2) * 0.11;
      if (island.userData.portal.userData.spin) {
        island.userData.portal.userData.spin.rotation.z = -t * 0.25;
      }
    }

    // Cosmos
    planetBig.rotation.y = t * 0.018;
    planetRingA.rotation.z = -0.28 + Math.sin(t * 0.15) * 0.04;
    planetRingB.rotation.z = -0.28 + Math.sin(t * 0.11) * 0.05;
    moon.rotation.y = t * 0.14;
    moon.position.y = 9.2 + Math.sin(t * 0.4) * 0.24;
    planetSmall.rotation.y = -t * 0.21;
    starField.rotation.y = t * 0.003;
    nebulaSprites.forEach((sprite, index) => {
      sprite.material.opacity = (0.24 + (index === 0 ? 0.12 : 0.02)) + Math.sin(t * 0.22 + index) * 0.035;
    });

    floatingRocks.forEach((rock, index) => {
      if (rock.isSprite) {
        rock.position.y = rock.userData.baseY + Math.sin(t * rock.userData.speed + rock.userData.phase) * 0.22;
        rock.material.opacity = 0.35 + Math.sin(t * 1.3 + index) * 0.2;
      } else {
        rock.position.y = rock.userData.baseY + Math.sin(t * 0.35 + rock.userData.phase) * 0.25;
        rock.rotation.y += rock.userData.spin * dt;
        rock.rotation.x += rock.userData.spin * 0.4 * dt;
      }
    });

    animateFollowers(t, reduced);
    animateCoins(t, reduced);
    animateShockwaves(dt);
    animateParticles(dt);

    renderer.render(scene, camera);
  }

  function destroy() {
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
    ready = false;
  }

  window.Orbita3D = {
    init,
    setState,
    pulse,
    burst,
    resize,
    destroy,
    get ready() { return ready; },
    get failed() { return failed; },
    getOrbit: () => ({
      rebirths: Number(data.rebirths) || 0,
      planetScale: planetBig ? planetBig.scale.x : 1,
      orbitRadius: orbitRadius,
      angle: orbitAngle,
      speed: orbitSpeedFor(Number(data.rebirths))
    })
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
