import * as THREE from "three";
import type { Track, TrackId } from "../types";
import { drawBrushed, drawEmblem, drawFace, drawGlow, drawObsidian, drawReflectionMask, drawRings } from "./chipTexture";

export interface StageOptions {
  tracks: Track[];
  footers: Record<TrackId, string>;
  initial: TrackId;
  visible: TrackId[];
  onActive: (id: TrackId) => void;
  onOpen: (id: TrackId) => void;
}

export interface StageController {
  setActive: (id: TrackId) => void;
  setVisible: (ids: TrackId[], active: TrackId) => void;
  step: (dir: 1 | -1) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

const W = 2.4;
const H = 3.1;
const FLOOR = -2.3;
const FRONT_Z = 1.5;

/** Chamfered "tech" outline: large cuts on two opposite corners, small on the others. */
function outline(w: number, h: number, big: number, small: number) {
  const x = w / 2;
  const y = h / 2;
  return [
    [-x + small, y],
    [x - big, y],
    [x, y - big],
    [x, -y + small],
    [x - small, -y],
    [-x + big, -y],
    [-x, -y + big],
    [-x, y - small],
  ].map(([px, py]) => new THREE.Vector2(px, py));
}

/** Maps a flat shape's UVs onto the full face texture. */
function facePlane(shape: THREE.Shape, w: number, h: number) {
  const geo = new THREE.ShapeGeometry(shape);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return geo;
}

interface Chip {
  id: TrackId;
  root: THREE.Group;
  body: THREE.Group;
  emblem: THREE.Mesh;
  hit: THREE.Mesh;
  reflection: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  pool: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  halo: THREE.Sprite;
  from: THREE.Vector3;
  fromVis: number;
  vis: number;
  phase: number;
  redraw: () => void;
}

export function createLanguageStage(el: HTMLDivElement, opts: StageOptions): StageController {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const textures: THREE.Texture[] = [];
  const tex = (c: HTMLCanvasElement, srgb = true) => {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(t);
    return t;
  };

  /* ---------- studio environment: emissive softboxes give the metal something to reflect ---------- */
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#040916");
  const panel = (color: string, intensity: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  panel("#dbeafe", 3, 8, 2, 0, 8, 2);
  panel("#22d3ee", 2.6, 2, 9, -8, 1, 1);
  panel("#3b82f6", 2.6, 2, 9, 8, 1, 1);
  panel("#e0f2fe", 0.8, 10, 1, 0, 0, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio, 0.03);
  scene.environment = env.texture;
  pmrem.dispose();
  studio.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });

  scene.add(new THREE.HemisphereLight("#bae6fd", "#020617", 0.5));
  const key = new THREE.DirectionalLight("#e0f2fe", 1.3);
  key.position.set(1, 6, 7);
  const rimL = new THREE.DirectionalLight("#22d3ee", 2.4);
  rimL.position.set(-7, 4, -3);
  const rimR = new THREE.DirectionalLight("#3b82f6", 2.6);
  rimR.position.set(7, 4, -3);
  const spot = new THREE.PointLight("#67e8f9", 14, 9, 1.6);
  spot.position.set(0, 2.8, FRONT_Z + 1.6);
  scene.add(key, rimL, rimR, spot);

  const glowTex = tex(drawGlow());
  const additive = (map: THREE.Texture, color: string, opacity: number) =>
    new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const flat = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, order: number, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, y, z);
    m.renderOrder = order;
    scene.add(m);
    return m;
  };

  /* ---------- obsidian floor, blueprint rings and pedestal ---------- */
  flat(new THREE.CircleGeometry(15, 64), new THREE.MeshBasicMaterial({ map: tex(drawObsidian()), transparent: true, depthWrite: false }), FLOOR - 0.01, -6, -2);
  const ringTex = tex(drawRings());
  const rings = flat(new THREE.PlaneGeometry(13, 13), additive(ringTex, "#ffffff", 0.75), FLOOR, -3, FRONT_Z);
  const farRings = flat(new THREE.PlaneGeometry(27, 27), additive(ringTex, "#3b82f6", 0.35), FLOOR - 0.005, -4, -4);

  const metal = new THREE.MeshStandardMaterial({ color: "#1b2740", metalness: 1, roughness: 0.3 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.2, 72, 1, true), metal);
  plinth.position.set(0, FLOOR + 0.1, FRONT_Z);
  scene.add(plinth);
  const accentRing = new THREE.MeshBasicMaterial({ color: "#22d3ee", toneMapped: false });
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.018, 8, 96), accentRing);
  lip.rotation.x = Math.PI / 2;
  lip.position.set(0, FLOOR + 0.2, FRONT_Z);
  scene.add(lip);

  /* ---------- volumetric light shafts ---------- */
  const shaftMat = (color: string, strength: number) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uStrength; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ float edge=pow(abs(dot(normalize(vN),normalize(vV))),2.2); float fall=pow(vUv.y,1.6)*smoothstep(0.,.18,vUv.y);
          float flicker=.9+.1*sin(uTime*.8+vUv.x*25.); gl_FragColor=vec4(uColor, edge*fall*uStrength*flicker); }`,
    });
  const shafts = [
    { x: 0, z: FRONT_Z - 0.6, tilt: 0, r: 2.3, color: "#38bdf8", s: 0.16 },
    { x: -5.2, z: -3.5, tilt: -0.3, r: 1.7, color: "#22d3ee", s: 0.2 },
    { x: 5.2, z: -3.5, tilt: 0.3, r: 1.7, color: "#3b82f6", s: 0.24 },
  ].map((s) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, s.r, 10, 40, 1, true), shaftMat(s.color, s.s));
    m.position.set(s.x, FLOOR + 5, s.z);
    m.rotation.z = s.tilt;
    m.renderOrder = 5;
    scene.add(m);
    return m;
  });

  /* ---------- drifting dust ---------- */
  const dustPos = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) dustPos.set([(Math.random() - 0.5) * 18, Math.random() * 7 - 2, (Math.random() - 0.7) * 9], i * 3);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowTex, color: "#7dd3fc", size: 0.07, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  /* ---------- shared chip geometry ---------- */
  const outer = outline(W, H, 0.38, 0.12);
  const inner = outline(W - 0.24, H - 0.24, 0.33, 0.08);
  const frameShape = new THREE.Shape(outer);
  frameShape.holes.push(new THREE.Path(inner.slice().reverse()));
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.04, bevelSegments: 3 });
  const backGeo = new THREE.ExtrudeGeometry(new THREE.Shape(outer), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  const faceGeo = facePlane(new THREE.Shape(inner), W - 0.24, H - 0.24);
  const ledGeo = new THREE.BoxGeometry(0.05, H * 0.6, 0.07);
  const pinGeo = new THREE.BoxGeometry(0.1, 0.17, 0.05);
  const emblemGeo = new THREE.PlaneGeometry(1.72, 1.72);
  const hitGeo = new THREE.BoxGeometry(W, H, 0.4);
  const poolGeo = new THREE.PlaneGeometry(4.2, 4.2);
  const edgeGeo = new THREE.BufferGeometry().setFromPoints(outline(W + 0.13, H + 0.13, 0.41, 0.14).map((p) => new THREE.Vector3(p.x, p.y, 0.04)));

  const brushed = tex(drawBrushed(), false);
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(0.45, 0.9);
  const titanium = new THREE.MeshPhysicalMaterial({ color: "#8a9bbd", metalness: 1, roughness: 0.55, roughnessMap: brushed, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  const backMetal = new THREE.MeshStandardMaterial({ color: "#111a2e", metalness: 0.9, roughness: 0.45 });
  const gold = new THREE.MeshStandardMaterial({ color: "#d9b45b", metalness: 1, roughness: 0.28 });
  const sapphire = new THREE.MeshPhysicalMaterial({
    color: "#7dd3fc",
    metalness: 0,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
  });
  const maskTex = tex(drawReflectionMask(), false);

  const chips: Chip[] = opts.tracks.map((track, i) => {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const faceTex = tex(drawFace(track, i, opts.footers[track.id]));
    const emblemTex = tex(drawEmblem(track));

    const frame = new THREE.Mesh(frameGeo, titanium);
    frame.position.z = -0.04;
    const back = new THREE.Mesh(backGeo, backMetal);
    back.position.z = -0.1;
    const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: faceTex, toneMapped: false }));
    face.position.z = 0.07;
    const glass = new THREE.Mesh(faceGeo, sapphire);
    glass.position.z = 0.17;
    const emblem = new THREE.Mesh(emblemGeo, new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true, depthWrite: false, toneMapped: false }));
    emblem.position.set(0, 0.2, 0.4);
    emblem.renderOrder = 2;
    body.add(frame, back, face, glass, emblem);

    [track.accent, track.accent2].forEach((color, side) => {
      const sign = side ? 1 : -1;
      const led = new THREE.Mesh(ledGeo, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      led.position.set(sign * (W / 2 + 0.055), 0, 0.06);
      const bloom = new THREE.Mesh(new THREE.PlaneGeometry(0.55, H * 0.95), additive(glowTex, color, 0.55));
      bloom.position.set(sign * (W / 2 + 0.06), 0, 0.12);
      body.add(led, bloom);
    });
    body.add(new THREE.LineLoop(edgeGeo, new THREE.LineBasicMaterial({ color: track.accent, transparent: true, opacity: 0.75, toneMapped: false })));
    for (let p = 0; p < 9; p++) {
      const pin = new THREE.Mesh(pinGeo, gold);
      pin.position.set(-0.72 + p * 0.18, -H / 2 - 0.1, 0);
      body.add(pin);
    }

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: track.accent, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(5.2, 5.6, 1);
    halo.position.z = -0.7;
    halo.renderOrder = -1;
    root.add(halo);

    const hit = new THREE.Mesh(hitGeo);
    hit.visible = false;
    hit.userData.id = track.id;
    root.add(hit);

    const reflection = new THREE.Mesh(
      faceGeo,
      new THREE.MeshBasicMaterial({ map: faceTex, alphaMap: maskTex, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    reflection.renderOrder = -2;
    const pool = new THREE.Mesh(poolGeo, additive(glowTex, track.accent, 0.3));
    pool.rotation.x = -Math.PI / 2;
    pool.renderOrder = -2;
    scene.add(root, reflection, pool);

    const redraw = () => {
      faceTex.image = drawFace(track, i, opts.footers[track.id]);
      emblemTex.image = drawEmblem(track);
      faceTex.needsUpdate = emblemTex.needsUpdate = true;
    };

    return { id: track.id, root, body, emblem, hit, reflection, pool, halo, from: new THREE.Vector3(), fromVis: 0, vis: 0, phase: i * 1.7, redraw };
  });

  /* ---------- carousel state ---------- */
  let list = opts.visible;
  let active = opts.initial;
  let target = Math.max(0, list.indexOf(active));
  let cur = target - (reduced ? 0 : 2.2); // gentle spin-in on first paint
  let blend = 1;
  const loops = () => list.length >= 5;
  const mod = (v: number, n: number) => ((v % n) + n) % n;
  const offset = (i: number) => {
    const n = list.length;
    const d = i - cur;
    return loops() ? mod(d + n / 2, n) - n / 2 : d;
  };
  const clampTarget = (v: number) => (loops() ? v : THREE.MathUtils.clamp(v, 0, list.length - 1));

  const report = () => {
    const id = list[mod(Math.round(target), list.length)];
    if (id && id !== active) {
      active = id;
      opts.onActive(id);
    }
  };
  const goTo = (v: number) => {
    target = clampTarget(Math.round(v));
    report();
  };
  const focusOn = (id: TrackId) => {
    const idx = list.indexOf(id);
    if (idx < 0) return;
    const n = list.length;
    const now = Math.round(target);
    let delta = idx - (loops() ? mod(now, n) : now);
    if (loops()) delta = mod(delta + Math.floor(n / 2), n) - Math.floor(n / 2);
    goTo(now + delta);
  };

  /* ---------- sizing ---------- */
  let width = 1;
  let height = 1;
  const baseCam = new THREE.Vector3();
  const resize = () => {
    width = el.clientWidth || 1;
    height = el.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(9.6, 4.3 / (2 * half * camera.aspect));
    baseCam.set(0, 1.25, FRONT_Z + dist);
    // Desktop: shift the composition left so the HUD (right side) never covers the active chip.
    const shift = width >= 1180 ? 90 : width >= 700 ? 160 : 0;
    if (shift) camera.setViewOffset(width, height, shift, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  /* ---------- input ---------- */
  const pointer = new THREE.Vector2(9, 9);
  const ray = new THREE.Raycaster();
  let drag: { x: number; lastX: number; lastT: number; start: number; moved: boolean; id: number } | null = null;
  let velocity = 0;
  let hovered: TrackId | null = null;

  const pick = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(chips.filter((c) => c.vis > 0.5).map((c) => c.hit))[0];
    return (hit?.object.userData.id as TrackId | undefined) ?? null;
  };
  const pxPerSlot = () => THREE.MathUtils.clamp(width * 0.2, 90, 260);

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, lastX: e.clientX, lastT: performance.now(), start: cur, moved: false, id: e.pointerId };
    target = cur;
    velocity = 0;
  };
  const move = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        canvas.setPointerCapture(e.pointerId);
      }
      if (drag.moved) {
        const now = performance.now();
        velocity = (e.clientX - drag.lastX) / pxPerSlot() / Math.max(8, now - drag.lastT);
        drag.lastX = e.clientX;
        drag.lastT = now;
        target = clampTarget(drag.start + dx / pxPerSlot());
        report();
      }
    }
    if (e.pointerType === "mouse") {
      hovered = pick(e);
      canvas.style.cursor = drag?.moved ? "grabbing" : hovered ? "pointer" : "grab";
    }
  };
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.moved) {
      const fling = performance.now() - d.lastT < 90 ? THREE.MathUtils.clamp(velocity * 170, -1.6, 1.6) : 0;
      goTo(target + fling);
    } else if (e.type === "pointerup") {
      const id = pick(e);
      if (id && id === active) opts.onOpen(id);
      else if (id) focusOn(id);
      else goTo(target);
    } else goTo(target);
  };
  const leave = () => {
    pointer.set(9, 9);
    hovered = null;
  };

  // Horizontal wheel always rotates; vertical wheel only while over a chip, so page scrolling isn't trapped.
  let wheelSum = 0;
  let wheelAt = 0;
  let pageScrollAt = 0;
  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey) return;
    const now = performance.now();
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!horizontal && (now - pageScrollAt < 350 || !pick(e))) {
      pageScrollAt = now;
      return;
    }
    e.preventDefault();
    wheelSum += (horizontal ? e.deltaX || e.deltaY : e.deltaY) * (e.deltaMode === 1 ? 32 : 1);
    if (Math.abs(wheelSum) > 40 && now - wheelAt > 170) {
      goTo(target + Math.sign(wheelSum));
      wheelSum = 0;
      wheelAt = now;
    }
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("wheel", wheel, { passive: false });

  /* ---------- frame loop ---------- */
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let onScreen = true;
  let paused = false;
  let disposed = false;
  const tmpColor = new THREE.Color();
  const trackById = Object.fromEntries(opts.tracks.map((t) => [t.id, t])) as Record<TrackId, Track>;
  const par = new THREE.Vector2();

  // Adaptive resolution: if the GPU can't hold ~60fps, trade pixels for smoothness.
  let slowTime = 0;
  let samples = 0;
  const adapt = (ms: number) => {
    if (ms > 250) return; // tab switches and one-off stalls
    slowTime += ms;
    if (++samples < 90) return;
    const ratio = renderer.getPixelRatio();
    if (slowTime / samples > 22 && ratio > 1) {
      renderer.setPixelRatio(Math.max(1, ratio - 0.5));
      resize();
    }
    slowTime = samples = 0;
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const elapsed = now - last;
    const dt = Math.min(0.05, elapsed / 1000);
    last = now;
    if (!onScreen || paused || document.hidden) return;
    adapt(elapsed);
    if (!reduced) time += dt;

    const k = 1 - Math.exp(-dt * (drag ? 18 : reduced ? 20 : 6.5));
    cur += (target - cur) * k;
    blend = Math.min(1, blend + dt * (reduced ? 10 : 1.6));
    const ease = 1 - Math.pow(1 - blend, 3);
    const inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
    par.x += ((inside && !reduced ? pointer.x : 0) - par.x) * (1 - Math.exp(-dt * 4));
    par.y += ((inside && !reduced ? pointer.y : 0) - par.y) * (1 - Math.exp(-dt * 4));

    const n = list.length;
    const fadeAt = loops() ? Math.min(3.5, n / 2 - 0.55) : 3.5;
    for (const chip of chips) {
      const idx = list.indexOf(chip.id);
      const d = idx < 0 ? 0 : offset(idx);
      const ad = Math.abs(d);
      const focus = Math.max(0, 1 - ad);
      const th = d * 0.34;
      const gap = THREE.MathUtils.clamp(d, -1, 1) * 0.5;
      const hover = hovered === chip.id && focus < 0.5 ? 0.3 : 0;
      let tx = -Math.sin(th) * 9 - gap;
      let ty = 0.05 + focus * 0.08 + Math.sin(time * 1.2 + chip.phase) * 0.07;
      let tz = (Math.cos(th) - 1) * 9.5 + focus * FRONT_Z + hover;
      let tv = idx < 0 ? 0 : 1 - THREE.MathUtils.smoothstep(ad, fadeAt, fadeAt + 0.5);
      if (idx < 0) {
        tx = chip.from.x;
        ty = FLOOR;
        tz = chip.from.z - 3;
        tv = 0;
      }
      const p = chip.root.position;
      p.set(THREE.MathUtils.lerp(chip.from.x, tx, ease), THREE.MathUtils.lerp(chip.from.y, ty, ease), THREE.MathUtils.lerp(chip.from.z, tz, ease));
      chip.vis = THREE.MathUtils.lerp(chip.fromVis, tv, ease);
      const on = chip.vis > 0.02;
      chip.root.visible = chip.reflection.visible = chip.pool.visible = on;
      if (!on) continue;

      const s = chip.vis * (0.9 + focus * 0.1);
      chip.root.scale.setScalar(s);
      chip.body.rotation.y = th * 0.78 + focus * (par.x * 0.28 + Math.sin(time * 0.55) * 0.09);
      chip.body.rotation.x = focus * -par.y * 0.14;
      chip.hit.rotation.y = th * 0.78;
      chip.emblem.position.z = 0.34 + focus * 0.16;
      chip.halo.material.opacity = (0.1 + focus * 0.34) * chip.vis;

      chip.reflection.position.set(p.x, 2 * FLOOR - p.y, p.z + 0.07);
      chip.reflection.rotation.y = chip.body.rotation.y;
      chip.reflection.scale.set(s, -s, s);
      chip.reflection.material.opacity = (0.16 + focus * 0.34) * chip.vis;
      chip.pool.position.set(p.x, FLOOR + 0.01, p.z);
      chip.pool.material.opacity = (0.16 + focus * 0.45) * chip.vis;
    }

    // Pedestal and key light take on the active language's signature colour.
    tmpColor.set(trackById[active].accent);
    accentRing.color.lerp(tmpColor, 0.08);
    spot.color.lerp(tmpColor, 0.08);
    rings.rotation.z = time * 0.08;
    farRings.rotation.z = -time * 0.025;
    shafts.forEach((s) => ((s.material as THREE.ShaderMaterial).uniforms.uTime.value = time));
    dust.rotation.y = Math.sin(time * 0.06) * 0.25;
    dust.position.y = Math.sin(time * 0.2) * 0.2;

    camera.position.set(baseCam.x + par.x * 0.35, baseCam.y + par.y * 0.2, baseCam.z);
    camera.lookAt(0, -0.38, 0);
    renderer.render(scene, camera);
  };

  // Entrance: chips rise from the floor into their slots.
  chips.forEach((c, i) => c.from.set((i - 4) * 0.8, FLOOR - 1, -4));
  blend = reduced ? 1 : 0;
  raf = requestAnimationFrame(frame);

  const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), { rootMargin: "80px" });
  io.observe(el);

  document.fonts
    ?.load('700 40px "JetBrains Mono"')
    .then(() => !disposed && chips.forEach((c) => c.redraw()))
    .catch(() => {});

  return {
    setActive(id) {
      if (id === active) return;
      active = id;
      focusOn(id);
    },
    setVisible(ids, next) {
      if (ids.join() === list.join()) return;
      chips.forEach((c) => {
        c.from.copy(c.root.position);
        c.fromVis = c.vis;
        if (c.vis < 0.02) c.from.set(0, FLOOR, -5);
      });
      list = ids;
      active = next;
      target = cur = Math.max(0, ids.indexOf(next));
      blend = 0;
    },
    step(dir) {
      goTo(target + dir);
    },
    setPaused(v) {
      paused = v;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("wheel", wheel);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) geometries.add(m.geometry);
        if (m.material) [m.material].flat().forEach((x) => materials.add(x));
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

