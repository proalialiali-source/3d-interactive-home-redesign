import * as THREE from "three";

export const ACT_STARTS = [0, 3.6, 6.6, 10.2] as const;
export const ACT_SEEK = [0, 3.9, 6.9, 10.3] as const;
export const DURATION = 13;

export interface FrameInfo {
  act: number;
  time: number;
  anchors: { x: number; y: number }[];
  callouts: number[];
  dive: number;
}

export interface IntroController {
  seek: (act: number) => void;
  dive: () => void;
  dispose: () => void;
}

const CYAN = 0x22d3ee;
const COBALT = 0x3b82f6;

/* ---------- helpers ---------- */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const redraw = () => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
    tex.needsUpdate = true;
  };
  return { tex, redraw };
}

function glowTexture(inner: string, outer: string) {
  return canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, outer);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }).tex;
}

function roundedSquare(size: number, r: number, path: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const h = size / 2;
  path.moveTo(-h + r, -h);
  path.lineTo(h - r, -h);
  path.quadraticCurveTo(h, -h, h, -h + r);
  path.lineTo(h, h - r);
  path.quadraticCurveTo(h, h, h - r, h);
  path.lineTo(-h + r, h);
  path.quadraticCurveTo(-h, h, -h, h - r);
  path.lineTo(-h, -h + r);
  path.quadraticCurveTo(-h, -h, -h + r, -h);
  return path as THREE.Shape;
}

/** Bevelled slab lying flat on XZ, centred on the origin. */
function slab(size: number, height: number, radius: number, bevel: number, hole?: number) {
  const shape = roundedSquare(size - bevel * 2, radius);
  if (hole) shape.holes.push(roundedSquare(hole, radius * 0.6, new THREE.Path()));
  const depth = Math.max(0.005, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.translate(0, 0, -depth / 2);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

type Pt = [number, number];

/** Manhattan + 45 degree traces radiating from an inner square to an outer one. */
function radialTraces(count: number, inner: number, outer: number, seed: number): Pt[][] {
  const rnd = seeded(seed);
  const out: Pt[][] = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < count; i++) {
      const u = -inner * 0.92 + (i / (count - 1)) * inner * 1.84;
      const bend = inner + (outer - inner) * (0.2 + rnd() * 0.3);
      const shift = (u / inner) * (outer - inner) * 0.35;
      const end = outer - rnd() * 0.12;
      const pts: Pt[] = [
        [u, inner],
        [u, bend],
        [u + shift, bend + Math.abs(shift)],
        [u + shift, Math.max(end, bend + Math.abs(shift) + 0.03)],
      ];
      out.push(
        pts.map(([x, z]): Pt => (side === 0 ? [x, z] : side === 1 ? [z, -x] : side === 2 ? [-x, -z] : [-z, x])),
      );
    }
  }
  return out;
}

function makeBus(): Pt[][] {
  return [2.02, 2.14, 2.5].map((z, i): Pt[] => [
    [2.6, z],
    [1.2 - i * 0.1, z],
    [1.0 - i * 0.1, z + 0.14],
    [-0.6 + i * 0.12, z + 0.14],
    [-0.8 + i * 0.12, z],
    [-2.6, z],
  ]);
}

function pathLength(p: Pt[]) {
  let l = 0;
  for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return l;
}

function sample(p: Pt[], dist: number): { x: number; z: number; angle: number } {
  for (let i = 1; i < p.length; i++) {
    const dx = p[i][0] - p[i - 1][0];
    const dz = p[i][1] - p[i - 1][1];
    const l = Math.hypot(dx, dz);
    if (dist <= l || i === p.length - 1) {
      const k = l ? clamp01(dist / l) : 0;
      return { x: p[i - 1][0] + dx * k, z: p[i - 1][1] + dz * k, angle: Math.atan2(-dz, dx) };
    }
    dist -= l;
  }
  return { x: p[0][0], z: p[0][1], angle: 0 };
}

function drawTraces(c: CanvasRenderingContext2D, paths: Pt[][], size: number, px: number, width: number, color: string) {
  const map = (v: number) => ((v + size / 2) / size) * px;
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = "round";
  for (const p of paths) {
    c.beginPath();
    p.forEach(([x, z], i) => (i ? c.lineTo(map(x), map(z)) : c.moveTo(map(x), map(z))));
    c.stroke();
    const [ex, ez] = p[p.length - 1];
    c.beginPath();
    c.arc(map(ex), map(ez), width * 1.7, 0, Math.PI * 2);
    c.stroke();
  }
}

/* ---------- keyframes ---------- */
interface Key {
  t: number;
  cam: [number, number, number];
  tgt: [number, number, number];
  rot: [number, number, number];
  explode: number;
  rings: number;
  fit: number;
  offX: number;
  offY: number;
}

const KEYS: Key[] = [
  { t: 0, cam: [3.4, 0.85, 4.1], tgt: [1.2, 0.05, 2.1], rot: [0, 0, 0], explode: 0, rings: 0, fit: 0, offX: 0, offY: 0 },
  { t: 1.9, cam: [0.1, 0.95, 4.5], tgt: [-1.0, 0.05, 1.9], rot: [0, 0, 0], explode: 0, rings: 0.1, fit: 0, offX: 0, offY: 0.04 },
  { t: 3.5, cam: [8.2, 8.0, 10.4], tgt: [0, 0, 0], rot: [0.1, 0, -0.09], explode: 0, rings: 1, fit: 1, offX: -0.08, offY: 0.08 },
  { t: 4.1, cam: [10.6, 4.6, 10], tgt: [0, 0, 0], rot: [0.12, 0.05, -0.12], explode: 0, rings: 1.05, fit: 1, offX: -0.08, offY: 0.07 },
  { t: 5.8, cam: [11.6, 4.0, 11.2], tgt: [0, 0, 0], rot: [0.14, 0.12, -0.14], explode: 1, rings: 1.25, fit: 1, offX: -0.1, offY: 0.06 },
  { t: 7.2, cam: [7.6, 4.8, 15.2], tgt: [0, 0, 0], rot: [0.08, 0.05, -0.05], explode: 1, rings: 1.3, fit: 1, offX: 0.14, offY: -0.05 },
  { t: 10.2, cam: [-3.4, 5.4, 16.4], tgt: [0, 0, 0], rot: [0.06, -0.08, 0.03], explode: 1, rings: 1.3, fit: 1, offX: 0.14, offY: -0.05 },
  { t: 11.1, cam: [0, 0.2, 18.6], tgt: [0, 0, 0], rot: [Math.PI / 2, 0, 0], explode: 0, rings: 1.08, fit: 1, offX: 0, offY: 0.19 },
  { t: DURATION, cam: [0, 0, 18], tgt: [0, 0, 0], rot: [Math.PI / 2, 0, 0], explode: 0, rings: 1.08, fit: 1, offX: 0, offY: 0.19 },
];

function keyAt(t: number): Key {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const k = inOut(clamp01((t - a.t) / (b.t - a.t)));
  const v3 = (x: [number, number, number], y: [number, number, number]) =>
    [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)] as [number, number, number];
  return {
    t,
    cam: v3(a.cam, b.cam),
    tgt: v3(a.tgt, b.tgt),
    rot: v3(a.rot, b.rot),
    explode: lerp(a.explode, b.explode, k),
    rings: lerp(a.rings, b.rings, k),
    fit: lerp(a.fit, b.fit, k),
    offX: lerp(a.offX, b.offX, k),
    offY: lerp(a.offY, b.offY, k),
  };
}

/* ---------- scene ---------- */
export function createIntroScene(
  container: HTMLElement,
  onFrame: (f: FrameInfo) => void,
  onDiveDone: () => void,
  startTime = 0,
): IntroController {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x03060e, 1);
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 220);

  /* Procedural arctic studio environment for reflections */
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x050a18);
  const panel = (color: number, intensity: number, w: number, h: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(0xdff6ff, 3.2, 9, 3, [0, 9, 3]);
  panel(CYAN, 4, 2, 9, [-10, 2, 0]);
  panel(COBALT, 4.5, 2, 9, [10, 1, -3]);
  panel(0xffffff, 1.6, 6, 1, [3, 3, 10]);
  panel(0x10b981, 1, 5, 1, [-3, -8, 4]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(env, 0.03);
  scene.environment = envTarget.texture;
  pmrem.dispose();
  env.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });

  scene.add(new THREE.HemisphereLight(0x9bd8ff, 0x050814, 0.55));
  const key = new THREE.DirectionalLight(0xeaf6ff, 1.6);
  key.position.set(4, 9, 6);
  const rimA = new THREE.DirectionalLight(CYAN, 2.4);
  rimA.position.set(-8, -1, -5);
  const rimB = new THREE.DirectionalLight(COBALT, 2.6);
  rimB.position.set(8, -3, -2);
  scene.add(key, rimA, rimB);

  const cpu = new THREE.Group();
  scene.add(cpu);
  const layers = [0, 1, 2, 3, 4].map(() => {
    const g = new THREE.Group();
    cpu.add(g);
    return g;
  });
  const [spreader, die, frame, pcb, pga] = layers;
  const assembledY = [0.45, 0.23, 0.19, 0, -0.14];
  const explodedY = [2.55, 1.3, 0.1, -1.15, -2.4];

  const edges = (geo: THREE.BufferGeometry, color: number, opacity: number) =>
    new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 35),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
  const flat = (size: number, mat: THREE.Material, y: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    return m;
  };

  /* L1: frosted sapphire heatspreader */
  const hsGeo = slab(2.9, 0.24, 0.3, 0.055);
  spreader.add(
    new THREE.Mesh(
      hsGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xbfe9fb,
        metalness: 0.05,
        roughness: 0.3,
        transmission: 0.82,
        thickness: 0.45,
        ior: 1.7,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        attenuationColor: new THREE.Color(0x60a5fa),
        attenuationDistance: 2.5,
      }),
    ),
    edges(hsGeo, 0x7dd3fc, 0.55),
  );
  const emblem = canvasTexture(1024, 1024, (c) => {
    c.strokeStyle = "#67e8f9";
    c.shadowColor = "#22d3ee";
    c.shadowBlur = 22;
    c.lineWidth = 7;
    const hex = (r: number, cy: number) => {
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const x = 512 + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.closePath();
      c.stroke();
    };
    hex(230, 420);
    c.lineWidth = 3;
    hex(180, 420);
    c.save();
    c.translate(512, 420);
    c.rotate(Math.PI / 4);
    c.lineWidth = 9;
    c.strokeRect(-75, -75, 150, 150);
    c.fillStyle = "#e0f9ff";
    c.fillRect(-34, -34, 68, 68);
    c.restore();
    c.lineWidth = 4;
    for (const s of [-1, 1]) {
      for (const dy of [-60, 0, 60]) {
        c.beginPath();
        c.moveTo(512 + s * 235, 420 + dy);
        c.lineTo(512 + s * 330, 420 + dy);
        c.lineTo(512 + s * 370, 420 + dy * 1.6);
        c.lineTo(512 + s * 430, 420 + dy * 1.6);
        c.stroke();
      }
    }
    c.fillStyle = "#e0f9ff";
    c.textAlign = "center";
    c.font = "700 84px 'JetBrains Mono', monospace";
    c.fillText("NAWAH // 64-BIT", 512, 790);
    c.font = "500 36px 'JetBrains Mono', monospace";
    c.fillText("QUANTUM LOGIC CORE", 512, 860);
    c.strokeRect(50, 50, 924, 924);
  });
  spreader.add(
    flat(2.6, new THREE.MeshBasicMaterial({ map: emblem.tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.128),
  );

  /* L2: silicon logic die matrix */
  const dieTraces = radialTraces(6, 0.45, 1.14, 11);
  const dieTex = canvasTexture(1024, 1024, (c) => {
    c.fillStyle = "#06122a";
    c.fillRect(0, 0, 1024, 1024);
    const rnd = seeded(5);
    for (let x = 0; x < 26; x++) {
      for (let y = 0; y < 26; y++) {
        const r = rnd();
        c.fillStyle = r > 0.92 ? "#1d7fb8" : r > 0.6 ? "#0f2a52" : "#0a1c3b";
        c.fillRect(14 + x * 38.5, 14 + y * 38.5, 32, 32);
      }
    }
    drawTraces(c, dieTraces, 2.4, 1024, 5, "#38bdf8");
    c.fillStyle = "#081a38";
    c.fillRect(318, 318, 388, 388);
    c.strokeStyle = "#67e8f9";
    c.lineWidth = 6;
    c.strokeRect(318, 318, 388, 388);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 3 === 0 ? "#22d3ee" : "#1e4f9e";
        c.fillRect(342 + i * 90, 342 + j * 90, 68, 68);
      }
  });
  const dieGeo = slab(2.45, 0.14, 0.08, 0.02);
  die.add(
    new THREE.Mesh(dieGeo, new THREE.MeshStandardMaterial({ color: 0x0c1f40, metalness: 0.85, roughness: 0.28 })),
    flat(2.36, new THREE.MeshStandardMaterial({ map: dieTex.tex, emissiveMap: dieTex.tex, emissive: 0xffffff, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.35 }), 0.072),
    edges(dieGeo, CYAN, 0.7),
  );

  /* L3: cobalt-cyan interconnect frame */
  const frGeo = slab(3.6, 0.16, 0.18, 0.025, 2.55);
  frame.add(
    new THREE.Mesh(frGeo, new THREE.MeshStandardMaterial({ color: 0x2563a8, metalness: 0.95, roughness: 0.27 })),
    edges(frGeo, CYAN, 0.55),
  );
  const contactMat = new THREE.MeshStandardMaterial({ color: 0xbdeeff, metalness: 1, roughness: 0.2, emissive: 0x0e7490, emissiveIntensity: 0.6 });
  const contacts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.05, 0.18), contactMat, 100);
  const dummy = new THREE.Object3D();
  let n = 0;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 25; i++) {
      const u = -1.44 + i * 0.12;
      const d = 1.55;
      const a = (side * Math.PI) / 2;
      dummy.position.set(u * Math.cos(a) + d * Math.sin(a), 0.095, -u * Math.sin(a) + d * Math.cos(a));
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      contacts.setMatrixAt(n++, dummy.matrix);
    }
  }
  frame.add(contacts);
  const gridPts: number[] = [];
  for (let i = -5; i <= 5; i++) {
    const v = i * 0.23;
    gridPts.push(v, 0, -1.27, v, 0, 1.27, -1.27, 0, v, 1.27, 0, v);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPts, 3));
  frame.add(
    new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: COBALT, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })),
  );

  /* L4: architectural PCB substrate */
  const PCB = 5.4;
  const pcbTraces = [...radialTraces(15, 1.85, 2.58, 23), ...makeBus()];
  const pcbTex = canvasTexture(2048, 2048, (c) => {
    c.fillStyle = "#050d1f";
    c.fillRect(0, 0, 2048, 2048);
    c.strokeStyle = "rgba(56,189,248,0.07)";
    c.lineWidth = 2;
    for (let i = 0; i <= 2048; i += 64) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 2048);
      c.moveTo(0, i);
      c.lineTo(2048, i);
      c.stroke();
    }
    drawTraces(c, pcbTraces, PCB, 2048, 11, "rgba(34,211,238,0.16)");
    drawTraces(c, pcbTraces, PCB, 2048, 4, "#1c7fae");
    const rnd = seeded(91);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = rnd() > 0.85 ? "#22d3ee" : "#14325c";
      c.beginPath();
      c.arc(rnd() * 2048, rnd() * 2048, 4 + rnd() * 4, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#5fa8d3";
    c.font = "600 30px 'JetBrains Mono', monospace";
    c.fillText("NAWAH-PCB  REV.64  //  BUS_A[0:15]", 90, 62);
    c.fillText("CORE_VDD  ·  CLK_IN  ·  DATA_OUT", 1280, 2010);
    c.strokeStyle = "#1e5f8f";
    c.lineWidth = 6;
    c.strokeRect(24, 24, 2000, 2000);
  });
  const pcbGeo = slab(PCB + 0.08, 0.2, 0.14, 0.02);
  pcb.add(
    new THREE.Mesh(pcbGeo, new THREE.MeshStandardMaterial({ color: 0x0a1530, metalness: 0.55, roughness: 0.42 })),
    flat(PCB - 0.08, new THREE.MeshStandardMaterial({ map: pcbTex.tex, emissiveMap: pcbTex.tex, emissive: 0xffffff, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.45 }), 0.102),
    edges(pcbGeo, COBALT, 0.6),
  );
  const smdBody = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0x1b2a4a, metalness: 0.7, roughness: 0.35 }), 56);
  const smdLed = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.02, 0.05), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }), 56);
  const rnd = seeded(7);
  for (let i = 0; i < 56; i++) {
    const side = i % 4;
    const u = -2.35 + rnd() * 4.7;
    const d = 2.28 + (rnd() - 0.5) * 0.12;
    const a = (side * Math.PI) / 2;
    dummy.position.set(u * Math.cos(a) + d * Math.sin(a), 0.135, -u * Math.sin(a) + d * Math.cos(a));
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    smdBody.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 0.172;
    dummy.updateMatrix();
    smdLed.setMatrixAt(i, dummy.matrix);
  }
  pcb.add(smdBody, smdLed);

  /* L5: platinum pin grid array */
  const platinum = new THREE.MeshStandardMaterial({ color: 0xeef4fb, metalness: 0.92, roughness: 0.22, emissive: 0x33465e, emissiveIntensity: 0.55 });
  const baseGeo = slab(5, 0.08, 0.1, 0.012);
  pga.add(new THREE.Mesh(baseGeo, new THREE.MeshStandardMaterial({ color: 0xc9d6e8, metalness: 0.78, roughness: 0.34, emissive: 0x23334a, emissiveIntensity: 0.6 })), edges(baseGeo, 0xbae6fd, 0.45));
  const pinPos: Pt[] = [];
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 22; j++) {
      const x = -2.31 + i * 0.22;
      const z = -2.31 + j * 0.22;
      if (Math.max(Math.abs(x), Math.abs(z)) > 0.75) pinPos.push([x, z]);
    }
  const pins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.038, 0.026, 0.24, 8), platinum, pinPos.length);
  pinPos.forEach(([x, z], i) => {
    dummy.position.set(x, -0.15, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pins.setMatrixAt(i, dummy.matrix);
  });
  pga.add(pins);

  /* data pulses racing along the traces */
  const glowCyan = glowTexture("rgba(255,255,255,1)", "rgba(34,211,238,0.55)");
  const makePulses = (parent: THREE.Group, paths: Pt[][], count: number, y: number, speed: number, seed: number) => {
    const r = seeded(seed);
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.012, 0.022), new THREE.MeshBasicMaterial({ color: 0xcffafe }), count);
    const haloPos = new Float32Array(count * 3);
    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute("position", new THREE.BufferAttribute(haloPos, 3));
    const halo = new THREE.Points(haloGeo, new THREE.PointsMaterial({ map: glowCyan, size: 0.24, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    mesh.frustumCulled = false;
    halo.frustumCulled = false;
    parent.add(mesh, halo);
    const items = Array.from({ length: count }, (_, i) => {
      const path = paths[i < 3 && paths.length > 20 ? paths.length - 3 + i : Math.floor(r() * paths.length)];
      return { path, len: pathLength(path), off: r() * 10, v: speed * (0.7 + r() * 0.8) };
    });
    return (time: number) => {
      items.forEach((it, i) => {
        const s = sample(it.path, (time * it.v + it.off) % it.len);
        dummy.position.set(s.x, y, s.z);
        dummy.rotation.set(0, s.angle, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        haloPos.set([s.x, y + 0.01, s.z], i * 3);
      });
      mesh.instanceMatrix.needsUpdate = true;
      haloGeo.attributes.position.needsUpdate = true;
    };
  };
  const pcbPulses = makePulses(pcb, pcbTraces, 46, 0.114, 1.1, 3);
  const diePulses = makePulses(die, dieTraces, 16, 0.082, 0.6, 17);

  /* holographic syntax rings */
  const rings = new THREE.Group();
  scene.add(rings);
  const fadeMats: { m: THREE.Material; base: number }[] = [];
  const spins: { g: THREE.Group; v: number }[] = [];
  const glyphs: ReturnType<typeof canvasTexture>[] = [];
  const ringDefs = [
    { r: 3.9, tilt: [0.2, 0, 0.12], v: 0.16, color: CYAN, words: ["{ }", "< />", "=>"] },
    { r: 4.5, tilt: [-0.28, 0, -0.16], v: -0.12, color: COBALT, words: ["def ()", "SELECT *", "git push"] },
    { r: 5.1, tilt: [0.08, 0, -0.34], v: 0.08, color: 0x67e8f9, words: ["=>", "{ }", "< />"] },
  ];
  ringDefs.forEach((def, ri) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(def.tilt[0], def.tilt[1], def.tilt[2]);
    const spin = new THREE.Group();
    tilt.add(spin);
    rings.add(tilt);
    spins.push({ g: spin, v: def.v });
    const add = (geo: THREE.BufferGeometry, opacity: number) => {
      const m = new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const mesh = new THREE.Mesh(geo, m);
      mesh.rotation.x = -Math.PI / 2;
      spin.add(mesh);
      fadeMats.push({ m, base: opacity });
    };
    add(new THREE.TorusGeometry(def.r, 0.011, 6, 180), 0.55);
    add(new THREE.RingGeometry(def.r - 0.14, def.r + 0.14, 160), 0.055);
    add(new THREE.RingGeometry(def.r + 0.2, def.r + 0.24, 120, 1, 0, Math.PI * 0.7), 0.35);
    def.words.forEach((word, i) => {
      const t = canvasTexture(384, 128, (c) => {
        c.font = "700 60px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.shadowColor = "#22d3ee";
        c.shadowBlur = 18;
        c.fillStyle = "#cffafe";
        c.fillText(word, 192, 64);
      });
      glyphs.push(t);
      const m = new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthWrite: false });
      const s = new THREE.Sprite(m);
      const a = (i / def.words.length) * Math.PI * 2 + ri * 0.9;
      s.position.set(Math.cos(a) * def.r, 0.05, Math.sin(a) * def.r);
      s.scale.set(1.35, 0.45, 1);
      spin.add(s);
      fadeMats.push({ m, base: 0.95 });
    });
  });

  /* drifting particles */
  const P = 520;
  const pPos = new Float32Array(P * 3);
  const pr = seeded(41);
  for (let i = 0; i < P; i++) pPos.set([(pr() - 0.5) * 44, (pr() - 0.5) * 28, (pr() - 0.5) * 40], i * 3);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: glowCyan, size: 0.13, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(particles);

  const coreGlowMat = new THREE.SpriteMaterial({ map: glowTexture("rgba(59,130,246,0.55)", "rgba(14,116,144,0.18)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const coreGlow = new THREE.Sprite(coreGlowMat);
  coreGlow.scale.set(16, 16, 1);
  coreGlow.renderOrder = -1;
  scene.add(coreGlow);

  /* shockwave */
  const waves = [0, 1].map(() => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.955, 1, 128),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    scene.add(m);
    return m;
  });

  /* hyperspace streaks, attached to the camera */
  const streakPts: number[] = [];
  const sr = seeded(77);
  for (let i = 0; i < 260; i++) {
    const a = sr() * Math.PI * 2;
    const r = 0.8 + sr() * 5;
    const z = -4 - sr() * 22;
    streakPts.push(Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a) * r, Math.sin(a) * r, z - 2 - sr() * 3);
  }
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute("position", new THREE.Float32BufferAttribute(streakPts, 3));
  const streakMat = new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const streaks = new THREE.LineSegments(streakGeo, streakMat);
  streaks.frustumCulled = false;
  camera.add(streaks);
  scene.add(camera);

  /* ---------- runtime ---------- */
  let width = 1;
  let height = 1;
  const resize = () => {
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const move = (e: PointerEvent) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", move, { passive: true });

  let time = startTime;
  let elapsed = 0;
  let last = performance.now();
  let diveT = -1;
  let diveFired = false;
  let raf = 0;
  let disposed = false;
  const cur = keyAt(time);
  const halves = [1.45, 1.22, 1.8, 2.7, 2.5];
  const v = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const diveFrom = new THREE.Vector3();
  const zAxis = new THREE.Vector3();

  document.fonts?.ready.then(() => {
    if (disposed) return;
    [emblem, pcbTex, ...glyphs].forEach((t) => t.redraw());
  });

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    elapsed += dt;
    if (diveT < 0) time = Math.min(DURATION, time + dt);

    const goal = keyAt(time);
    const k = 1 - Math.exp(-dt * 7.5);
    for (let i = 0; i < 3; i++) {
      cur.cam[i] = lerp(cur.cam[i], goal.cam[i], k);
      cur.tgt[i] = lerp(cur.tgt[i], goal.tgt[i], k);
      cur.rot[i] = lerp(cur.rot[i], goal.rot[i], k);
    }
    for (const p of ["explode", "rings", "fit", "offX", "offY"] as const) cur[p] = lerp(cur[p], goal[p], k);

    cpu.rotation.set(cur.rot[0], cur.rot[1], cur.rot[2]);
    const settle = time > 11.2 ? Math.sin(elapsed * 0.9) * 0.025 : 0;
    cpu.rotation.y += settle;
    layers.forEach((g, i) => {
      g.position.y = lerp(assembledY[i], explodedY[i], cur.explode) + Math.sin(elapsed * 1.4 + i) * 0.035 * cur.explode;
    });

    pcbPulses(elapsed);
    diePulses(elapsed);

    const ringScale = 0.75 + 0.25 * Math.min(cur.rings, 1) + Math.max(0, cur.rings - 1) * 0.55;
    rings.scale.setScalar(ringScale);
    rings.rotation.x = cur.rot[0] * 0.35;
    spins.forEach((s) => (s.g.rotation.y += s.v * dt));
    // calmer rings while the technical callouts are on screen
    const boost = time > 6.6 && time < 10.4 ? 0.55 : 0.85 + cur.explode * 0.45;
    fadeMats.forEach(({ m, base }) => (m.opacity = Math.min(1, base * clamp01(cur.rings) * boost)));
    particles.rotation.y = elapsed * 0.014;
    particles.position.y = Math.sin(elapsed * 0.25) * 0.4;

    /* shockwave when the layers snap back */
    waves.forEach((w, i) => {
      const p = (time - 11.05 - i * 0.22) / 1.5;
      const on = p > 0 && p < 1;
      w.visible = on;
      if (on) {
        w.scale.setScalar(1 + (1 - Math.pow(1 - p, 3)) * 10);
        (w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * (i ? 0.45 : 0.95);
      }
    });
    coreGlowMat.opacity = 0.55 + (time > 11 ? Math.max(0, 1 - (time - 11) / 1.2) * 0.45 : 0);

    /* camera */
    mouse.sx = lerp(mouse.sx, mouse.x, 1 - Math.exp(-dt * 3));
    mouse.sy = lerp(mouse.sy, mouse.y, 1 - Math.exp(-dt * 3));
    const aspect = width / height;
    const narrow = aspect < 1.35 ? Math.min(2.5, Math.pow(1.35 / aspect, 0.92)) : 1;
    const scale = lerp(1, narrow, cur.fit);
    tgt.set(...cur.tgt);
    camPos.set(...cur.cam).sub(tgt).multiplyScalar(scale).add(tgt);
    camPos.x += mouse.sx * 0.55 * (0.3 + cur.fit * 0.7);
    camPos.y += -mouse.sy * 0.35 * (0.3 + cur.fit * 0.7);

    let fov = 35;
    let offX = cur.offX * (aspect < 1 ? (time > 6.6 && time < 10.4 ? 1.25 : 0) : 1);
    let offY = cur.offY;
    let dive = 0;
    if (diveT >= 0) {
      diveT = Math.min(1, diveT + dt / 1.6);
      dive = diveT;
      const e = diveT * diveT * diveT;
      zAxis.copy(tgt).sub(diveFrom).normalize();
      camPos.copy(diveFrom).lerp(v.copy(tgt).addScaledVector(zAxis, 2.5), e);
      tgt.addScaledVector(zAxis, 8);
      fov = 35 + e * 60;
      offX *= 1 - diveT;
      offY *= 1 - diveT;
      streakMat.opacity = Math.sin(Math.min(1, diveT * 1.15) * Math.PI) * 0.9;
      streaks.position.z = (elapsed * 40) % 6;
      if (diveT >= 1 && !diveFired) {
        diveFired = true;
        onDiveDone();
      }
    }
    camera.position.copy(camPos);
    camera.lookAt(tgt);
    camera.fov = fov;
    camera.setViewOffset(width, height, -offX * width, offY * height, width, height);
    renderer.render(scene, camera);

    /* project layer anchors (leftmost corner on screen) for the leader lines */
    scene.updateMatrixWorld();
    const anchors = layers.map((g, i) => {
      let best = { x: Infinity, y: 0 };
      for (const [sx, sz] of [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ]) {
        v.set(sx * halves[i] * 0.96, 0, sz * halves[i] * 0.96);
        g.localToWorld(v).project(camera);
        const x = ((v.x + 1) / 2) * width;
        if (x < best.x) best = { x, y: ((1 - v.y) / 2) * height };
      }
      return best;
    });
    let act = 0;
    ACT_STARTS.forEach((s, i) => {
      if (time >= s) act = i;
    });
    const callouts = layers.map((_, i) => (act === 2 && diveT < 0 ? clamp01((time - 6.9 - i * 0.22) / 0.45) : 0));
    onFrame({ act, time, anchors, callouts, dive });
  };
  raf = requestAnimationFrame(tick);

  return {
    seek(act) {
      if (diveT < 0) time = ACT_SEEK[act];
    },
    dive() {
      if (diveT >= 0) return;
      diveFrom.copy(camera.position);
      diveT = 0;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      const textures = new Set<THREE.Texture>([glowCyan, dieTex.tex, pcbTex.tex, emblem.tex, ...glyphs.map((g) => g.tex)]);
      scene.traverse((o) => {
        const obj = o as THREE.Mesh;
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
        mats.forEach((m) => {
          const map = (m as THREE.MeshBasicMaterial).map;
          if (map) textures.add(map);
          m.dispose();
        });
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
