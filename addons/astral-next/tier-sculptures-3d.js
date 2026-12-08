/**
 * ASTRAVA · Procedural 3D Tier Sculptures Engine (S / A / B / C)
 * Renders genuine 3D faceted sculptures with Blinn-Phong specular highlights,
 * Fresnel crystalline rim lighting, chromatic dispersion, 3D gyroscopic rings,
 * and depth-sorted orbital starlight sparks behind each tier letter and in Studio preview.
 *
 * Modes (integrated into Studio's "Скульптуры тиров · 3D" selector):
 * - 'sovereign3d': Sculpted 24K Gold Armillary Diamond (S), Sapphire Crystal Bipyramid (A),
 *                  Amethyst Eclipse Icosahedron (B), Emerald Faceted Torus (C)
 * - 'prism3d':     Iridescent Optical Glass Dispersion with glowing Fresnel edges
 * - 'astral3d':    Celestial Wireframe Observatory Polyhedra with glowing star cores & triple orbits
 *
 * Zero WebGL context exhaustion, IntersectionObserver viewport culling, 0% CPU offscreen.
 */
const SCULPTURE_3D_MODES = new Set(['sovereign3d', 'prism3d', 'astral3d']);

const TIER_3D_PALETTES = [
  // S · 24K Imperial Gold & Warm Amber
  { base: [248, 198, 92], hi: [255, 248, 214], rim: [255, 224, 140], deep: [110, 52, 22], hue: 42 },
  // A · Ice Sapphire & Aquamarine
  { base: [74, 214, 232], hi: [232, 255, 255], rim: [142, 244, 255], deep: [20, 68, 118], hue: 190 },
  // B · Royal Amethyst & Lavender
  { base: [176, 128, 252], hi: [246, 234, 255], rim: [212, 174, 255], deep: [62, 32, 122], hue: 268 },
  // C · Radiant Emerald & Champagne Gold
  { base: [116, 226, 168], hi: [242, 255, 236], rim: [236, 220, 148], deep: [24, 88, 62], hue: 152 }
];

/* ── Procedural 3D Geometry Builders (distinct architectural silhouette per tier) ── */
function makeBipyramid(sides, radius, topH, botH, midSkew = 0) {
  const verts = [[0, -topH, 0], [0, botH, 0]];
  const faces = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const r = i % 2 === 0 ? radius : radius * (1 - midSkew);
    verts.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
  }
  for (let i = 0; i < sides; i++) {
    const a = 2 + i;
    const b = 2 + ((i + 1) % sides);
    faces.push([0, b, a]);
    faces.push([1, a, b]);
  }
  return { verts, faces };
}

function makeDiamondCrown() {
  // Multi-tiered royal emerald-cut diamond (crown + pavilion + star girdle)
  const sides = 8;
  const verts = [[0, -0.94, 0], [0, 0.94, 0]];
  const faces = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    verts.push([Math.cos(a) * 0.44, -0.52, Math.sin(a) * 0.44]); // upper crown ring (2..9)
    verts.push([Math.cos(a + Math.PI / sides) * 0.72, -0.08, Math.sin(a + Math.PI / sides) * 0.72]); // girdle (10..17)
    verts.push([Math.cos(a) * 0.46, 0.44, Math.sin(a) * 0.46]); // lower pavilion (18..25)
  }
  for (let i = 0; i < sides; i++) {
    const n = (i + 1) % sides;
    const u0 = 2 + i * 3, u1 = 2 + n * 3;
    const g0 = 3 + i * 3, g1 = 3 + n * 3;
    const l0 = 4 + i * 3, l1 = 4 + n * 3;
    faces.push([0, u1, u0]);
    faces.push([u0, u1, g0]);
    faces.push([u1, g1, g0]);
    faces.push([g0, l1, l0]);
    faces.push([g0, g1, l1]);
    faces.push([1, l0, l1]);
  }
  return { verts, faces };
}

function makeIcosahedron(scale = 0.72) {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
  ];
  const verts = raw.map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [(x / l) * scale, (y / l) * scale, (z / l) * scale];
  });
  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
  ];
  return { verts, faces };
}

function makeFacetedTorus(R = 0.56, r = 0.21, segU = 12, segV = 6) {
  const verts = [];
  const faces = [];
  for (let i = 0; i < segU; i++) {
    const u = (i / segU) * Math.PI * 2;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j < segV; j++) {
      const v = (j / segV) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      verts.push([(R + r * cv) * cu, (R + r * cv) * su, r * sv]);
    }
  }
  for (let i = 0; i < segU; i++) {
    const ni = (i + 1) % segU;
    for (let j = 0; j < segV; j++) {
      const nj = (j + 1) % segV;
      const a = i * segV + j;
      const b = ni * segV + j;
      const c = ni * segV + nj;
      const d = i * segV + nj;
      faces.push([a, b, c]);
      faces.push([a, c, d]);
    }
  }
  return { verts, faces };
}

function makeRingMesh(radius, tube, segs = 28) {
  const pts = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius, 0]);
  }
  return { pts, radius, tube };
}

const TIER_MESHES = [
  makeDiamondCrown(),                       // S: Royal Faceted Diamond
  makeBipyramid(6, 0.54, 0.95, 0.95, 0.08), // A: Elongated Sapphire Crystal
  makeIcosahedron(0.68),                    // B: Amethyst Star Icosahedron
  makeFacetedTorus(0.56, 0.20, 12, 6)       // C: Emerald Faceted Torus
];

function rotPoint([x, y, z], rx, ry, rz) {
  // Rotate around Z, then X, then Y
  const cz = Math.cos(rz), sz = Math.sin(rz);
  let x1 = x * cz - y * sz, y1 = x * sz + y * cz, z1 = z;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  let y2 = y1 * cx - z1 * sx, z2 = y1 * sx + z1 * cx, x2 = x1;
  const cy = Math.cos(ry), sy = Math.sin(ry);
  return [x2 * cy + z2 * sy, y2, -x2 * sy + z2 * cy];
}

class AstravaTierSculptures3D {
  #instances = new Map();
  #observer = null;
  #frame = 0;
  #lastTs = 0;
  #mode = 'sovereign3d';

  init() {
    this.#syncModeFromStudio();
    if ('IntersectionObserver' in window) {
      this.#observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const inst = this.#instances.get(entry.target);
          if (inst) inst.visible = entry.isIntersecting;
        }
        this.#syncLoop();
      }, { threshold: 0.02 });
    }

    this.#mountAll();
    addEventListener('collection-rendered', () => this.#mountAll());
    addEventListener('astral-atmosphere-change', () => {
      this.#syncModeFromStudio();
      this.#mountAll();
    });

    // React gently to pointer movement over any tier badge
    document.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || reducedEffects()) return;
      const badge = e.target.closest?.('.badge, .as-demo');
      if (!badge) return;
      const host = badge.querySelector('.anext-sculpt-3d');
      const inst = host && this.#instances.get(host);
      if (!inst) return;
      const r = badge.getBoundingClientRect();
      if (!r.width || !r.height) return;
      inst.targetMx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      inst.targetMy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const badge = e.target.closest?.('.badge, .as-demo');
      if (!badge || (e.relatedTarget instanceof Node && badge.contains(e.relatedTarget))) return;
      const host = badge.querySelector('.anext-sculpt-3d');
      const inst = host && this.#instances.get(host);
      if (inst) { inst.targetMx = 0; inst.targetMy = 0; }
    }, { passive: true });

    const bodyObs = new MutationObserver(records => {
      const sigilChanged = records.some(r => r.attributeName === 'data-as-sigil');
      const prevMode = this.#mode;
      this.#syncModeFromStudio();
      if (sigilChanged || prevMode !== this.#mode) {
        queueMicrotask(() => this.#mountAll());
      } else {
        this.#syncLoop();
      }
    });
    bodyObs.observe(document.body, { attributes: true, attributeFilter: ['data-as-sigil', 'class', 'data-quality', 'data-as-skin'] });
    const previewEl = document.getElementById('preview');
    if (previewEl) {
      new MutationObserver(() => this.#syncLoop()).observe(previewEl, { attributes: true, attributeFilter: ['class'] });
    }

    // Watch Studio dialog opening & preview row redraws so all 4 S/A/B/C preview sculptures stay live
    const studioDlg = document.getElementById('asStudio');
    if (studioDlg) {
      new MutationObserver(() => {
        queueMicrotask(() => this.#mountAll());
      }).observe(studioDlg, { attributes: true, attributeFilter: ['open'] });
      const previewRow = studioDlg.querySelector('.as-preview-row');
      if (previewRow) {
        new MutationObserver(() => {
          if (this.#mode && !previewRow.querySelector('canvas.anext-sculpt-3d')) this.#mountAll();
        }).observe(previewRow, { childList: true });
      }
    }

    for (const ev of ['motion-change', 'quality-change', 'capture-start', 'fx-change']) {
      addEventListener(ev, () => this.#syncLoop());
    }
    document.addEventListener('visibilitychange', () => this.#syncLoop());
    motionPreference.addEventListener('change', () => this.#syncLoop());
  }

  #syncModeFromStudio() {
    const sigil = window.AstralStudio?.settings?.().sigil || document.body.dataset.asSigil || 'sovereign3d';
    this.#mode = SCULPTURE_3D_MODES.has(sigil) ? sigil : '';
    document.body.classList.toggle('anext-has-sculpt3d', Boolean(this.#mode));
  }

  #mountAll() {
    // Cleanup disconnected canvases
    for (const [canvas, inst] of this.#instances) {
      if (!canvas.isConnected || !this.#mode) {
        this.#observer?.unobserve(canvas);
        if (!this.#mode) canvas.remove();
        this.#instances.delete(canvas);
      }
    }
    if (!this.#mode) {
      this.#syncLoop();
      return;
    }

    const targets = [];
    document.querySelectorAll('#board .tier .badge .lstage').forEach((stage, i) => {
      const rank = Number(stage.closest('.tier')?.dataset.rank) || i + 1;
      targets.push({ container: stage, tierIdx: (rank - 1) % 4, isDemo: false });
    });
    document.querySelectorAll('#asStudio .as-preview-row .as-demo').forEach((demo, i) => {
      targets.push({ container: demo, tierIdx: i % 4, isDemo: true });
    });

    for (const { container, tierIdx, isDemo } of targets) {
      let canvas = container.querySelector(':scope > canvas.anext-sculpt-3d');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'anext-sculpt-3d' + (isDemo ? ' is-demo' : '');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.setAttribute('data-html2canvas-ignore', '');
        container.prepend(canvas);
      }
      if (!this.#instances.has(canvas)) {
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        const sparks = Array.from({ length: isDemo ? 6 : 10 }, (_, k) => ({
          angle: (k / (isDemo ? 6 : 10)) * Math.PI * 2,
          speed: 0.45 + (k % 3) * 0.22,
          radius: 0.86 + (k % 4) * 0.08,
          tilt: ((k % 3) - 1) * 0.65,
          size: 1.5 + (k % 3) * 0.7
        }));
        const r = canvas.getBoundingClientRect();
        const inView = isDemo || (r.bottom >= -40 && r.top <= innerHeight + 40);
        const inst = {
          canvas, ctx, tierIdx, isDemo,
          visible: inView,
          mx: 0, my: 0, targetMx: 0, targetMy: 0,
          phase: tierIdx * 1.45,
          sparks,
          ring1: makeRingMesh(0.98, 2.5, 24),
          ring2: makeRingMesh(0.82, 1.8, 20)
        };
        this.#instances.set(canvas, inst);
        if (!isDemo) this.#observer?.observe(canvas);
        this.#drawInstance(inst, 0.25, 0);
      }
    }
    this.#syncLoop();
  }

  #canAnimate() {
    if (!this.#mode || reducedEffects() || !document.body.classList.contains('fx-tier-motion')) return false;
    const openDlg = document.querySelector('dialog[open], .overlay.show, #preview.show');
    if (openDlg && openDlg.id !== 'asStudio') return false;
    for (const inst of this.#instances.values()) {
      if (inst.isDemo && openDlg?.id === 'asStudio') return true;
      if (!inst.isDemo && !openDlg && inst.visible) return true;
    }
    return false;
  }

  #syncLoop() {
    if (this.#canAnimate()) {
      if (!this.#frame) {
        this.#lastTs = performance.now();
        this.#frame = requestAnimationFrame(this.#tick);
      }
    } else if (this.#frame) {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
    }
  }

  #tick = now => {
    this.#frame = 0;
    if (!this.#canAnimate()) return;
    this.#frame = requestAnimationFrame(this.#tick);
    // Cap at silky ~40 FPS (25ms) for smooth orbital rotation with half the Canvas2D budget
    if (this.#lastTs && now - this.#lastTs < 25) return;
    const dt = Math.min(0.06, Math.max(0.001, (now - this.#lastTs) * 0.001));
    this.#lastTs = now;
    const openDlg = document.querySelector('dialog[open], .overlay.show, #preview.show');
    const studioOpen = openDlg?.id === 'asStudio';
    const bands = window.AstravaNext?.audio?.getBands?.() || { bass: 0, high: 0 };
    const audioEnergy = bands.bass * 0.75 + bands.high * 0.35;

    for (const inst of this.#instances.values()) {
      if (studioOpen ? !inst.isDemo : (inst.isDemo || !inst.visible)) continue;
      inst.phase += dt;
      inst.mx += (inst.targetMx - inst.mx) * Math.min(1, dt * 8);
      inst.my += (inst.targetMy - inst.my) * Math.min(1, dt * 8);
      this.#drawInstance(inst, inst.phase, audioEnergy);
    }
  };

  #drawInstance(inst, t, audio) {
    const { canvas, ctx, tierIdx, isDemo } = inst;
    const cssW = Math.max(64, Math.round(canvas.clientWidth || (isDemo ? 84 : 156)));
    const cssH = Math.max(64, Math.round(canvas.clientHeight || (isDemo ? 84 : 156)));
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const rw = Math.round(cssW * dpr), rh = Math.round(cssH * dpr);
    if (canvas.width !== rw || canvas.height !== rh) {
      canvas.width = rw;
      canvas.height = rh;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const cx = cssW * 0.5;
    const cy = cssH * 0.5;
    const scale = Math.min(cssW, cssH) * (isDemo ? 0.40 : 0.44) * (1 + audio * 0.07);
    const pal = TIER_3D_PALETTES[tierIdx] || TIER_3D_PALETTES[0];
    const mode = this.#mode;
    const pearl = document.body.dataset.asSkin === 'pearl';

    // Volumetric core glow behind the 3D sculpture
    const coreR = scale * 1.18;
    const bgGrad = ctx.createRadialGradient(cx, cy, coreR * 0.08, cx, cy, coreR);
    bgGrad.addColorStop(0, `rgba(${pal.rim[0]}, ${pal.rim[1]}, ${pal.rim[2]}, ${(pearl ? 0.22 : 0.32) + audio * 0.14})`);
    bgGrad.addColorStop(0.55, `rgba(${pal.base[0]}, ${pal.base[1]}, ${pal.base[2]}, ${pearl ? 0.08 : 0.12})`);
    bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();

    // 3D rotation angles (unique motion personality per tier + pointer inertia)
    const rx = Math.sin(t * 0.62 + tierIdx) * 0.38 + inst.my * 0.55 + (tierIdx === 3 ? 0.45 : 0.18);
    const ry = t * (0.48 + tierIdx * 0.05) + inst.mx * 0.72;
    const rz = Math.cos(t * 0.44 + tierIdx) * 0.18;

    const fov = 3.2;
    const project = ([x, y, z]) => {
      const k = fov / (fov + z);
      return [cx + x * scale * k, cy + y * scale * k, z, k];
    };

    // Build flat draw list sorted back-to-front by Z (zero per-frame closures = zero GC jank)
    const drawables = [];

    // 1. 3D Gyroscopic Armillary Rings (sliced into front & back segments for true 3D occlusion!)
    const addRing = (ring, rRx, rRy, rRz, colorRgb, alphaBase, width) => {
      const pts = ring.pts.map(p => project(rotPoint(p, rRx, rRy, rRz)));
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const zAvg = (a[2] + b[2]) * 0.5;
        const depthFade = Math.max(0.22, Math.min(1, 0.72 - zAvg * 0.45));
        drawables.push({
          k: 0, z: zAvg,
          x0: a[0], y0: a[1], x1: b[0], y1: b[1],
          lw: width * ((a[3] + b[3]) * 0.5),
          stroke: `rgba(${colorRgb[0]},${colorRgb[1]},${colorRgb[2]},${(alphaBase * depthFade).toFixed(2)})`
        });
      }
    };

    const ringTiltA = 1.08 + Math.sin(t * 0.5) * 0.16 + inst.my * 0.35;
    const ringSpinA = t * 0.58 + inst.mx * 0.45;
    addRing(inst.ring1, ringTiltA, ringSpinA, 0.32, pal.rim, pearl ? 0.72 : 0.90, isDemo ? 1.5 : 2.3);
    addRing(inst.ring2, -ringTiltA * 0.76, -ringSpinA * 1.15, -0.55, pal.hi, pearl ? 0.52 : 0.72, isDemo ? 1.1 : 1.6);

    // 2. Main 3D Faceted Sculpture Mesh (Blinn-Phong + Fresnel + Optional Optical Dispersion)
    const mesh = TIER_MESHES[tierIdx] || TIER_MESHES[0];
    const tVerts = mesh.verts.map(v => rotPoint(v, rx, ry, rz));
    const pVerts = tVerts.map(project);
    const L1 = [-0.48, -0.62, -0.62];
    const L2 = [0.65, 0.45, -0.60];

    for (let fi = 0; fi < mesh.faces.length; fi++) {
      const [i0, i1, i2] = mesh.faces[fi];
      const v0 = tVerts[i0], v1 = tVerts[i1], v2 = tVerts[i2];
      const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
      const vx = v2[0] - v0[0], vy = v2[1] - v0[1], vz = v2[2] - v0[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      const facing = -nz;
      if (mode !== 'astral3d' && mode !== 'prism3d' && facing < -0.15) continue;

      const p0 = pVerts[i0], p1 = pVerts[i1], p2 = pVerts[i2];
      const zAvg = (v0[2] + v1[2] + v2[2]) / 3;
      const diff1 = Math.max(0, nx * L1[0] + ny * L1[1] + nz * L1[2]);
      const diff2 = Math.max(0, nx * L2[0] + ny * L2[1] + nz * L2[2]);
      const hx = L1[0], hy = L1[1], hz = L1[2] - 1;
      const hl = Math.hypot(hx, hy, hz) || 1;
      const spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 18);
      const fresnel = Math.pow(1 - Math.abs(Math.max(-1, Math.min(1, facing))), 2.2);

      let fill, stroke, lw;
      if (mode === 'prism3d') {
        const hue = (pal.hue + nx * 72 + ny * 54 + t * 28 + 360) % 360;
        const light = Math.min(92, 42 + diff1 * 34 + spec * 45 + fresnel * 22);
        const alpha = (0.16 + fresnel * 0.36 + spec * 0.35) * (facing >= 0 ? 1 : 0.45);
        fill = `hsla(${hue.toFixed(0)},88%,${light.toFixed(0)}%,${alpha.toFixed(2)})`;
        lw = isDemo ? 0.75 : 1.05;
        stroke = `hsla(${((hue + 35) % 360).toFixed(0)},95%,86%,${(0.32 + fresnel * 0.55).toFixed(2)})`;
      } else if (mode === 'astral3d') {
        fill = `rgba(${pal.base[0]},${pal.base[1]},${pal.base[2]},${(0.06 + diff1 * 0.12).toFixed(2)})`;
        lw = isDemo ? 0.85 : 1.15;
        stroke = `rgba(${pal.hi[0]},${pal.hi[1]},${pal.hi[2]},${(0.36 + fresnel * 0.48 + spec * 0.3).toFixed(2)})`;
      } else {
        const mix = Math.min(1, 0.25 + diff1 * 0.65 + diff2 * 0.25);
        const r = Math.min(255, Math.round(pal.deep[0] * (1 - mix) + pal.base[0] * mix + pal.hi[0] * (spec * 0.85 + fresnel * 0.35)));
        const g = Math.min(255, Math.round(pal.deep[1] * (1 - mix) + pal.base[1] * mix + pal.hi[1] * (spec * 0.85 + fresnel * 0.35)));
        const b = Math.min(255, Math.round(pal.deep[2] * (1 - mix) + pal.base[2] * mix + pal.hi[2] * (spec * 0.85 + fresnel * 0.35)));
        const alpha = tierIdx === 1 ? 0.48 + fresnel * 0.34 : 0.62 + fresnel * 0.25;
        fill = `rgba(${r},${g},${b},${Math.min(0.92, alpha).toFixed(2)})`;
        lw = isDemo ? 0.65 : 0.95;
        stroke = `rgba(${pal.hi[0]},${pal.hi[1]},${pal.hi[2]},${(0.22 + fresnel * 0.52 + spec * 0.38).toFixed(2)})`;
      }
      drawables.push({ k: 1, z: zAvg, p0, p1, p2, fill, stroke, lw });
    }

    // 3. 3D Orbital Starlight Sparks
    for (const sp of inst.sparks) {
      const a = sp.angle + t * sp.speed;
      const p3 = rotPoint([Math.cos(a) * sp.radius, Math.sin(a) * sp.radius * 0.42, Math.sin(a) * sp.radius * 0.85], sp.tilt, ry * 0.5, 0);
      const [sx, sy, sz, sk] = project(p3);
      const rad = sp.size * sk * (1 + audio * 0.4);
      const alpha = Math.max(0.25, Math.min(1, 0.78 - sz * 0.45));
      drawables.push({
        k: 2, z: sz, sx, sy, rad,
        fill: `rgba(${pal.hi[0]},${pal.hi[1]},${pal.hi[2]},${alpha.toFixed(2)})`
      });
    }

    // Painter's algorithm: farthest Z first, closest Z last
    drawables.sort((a, b) => b.z - a.z);
    for (let i = 0; i < drawables.length; i++) {
      const d = drawables[i];
      if (d.k === 0) {
        ctx.beginPath();
        ctx.moveTo(d.x0, d.y0);
        ctx.lineTo(d.x1, d.y1);
        ctx.lineWidth = d.lw;
        ctx.strokeStyle = d.stroke;
        ctx.stroke();
      } else if (d.k === 1) {
        ctx.beginPath();
        ctx.moveTo(d.p0[0], d.p0[1]);
        ctx.lineTo(d.p1[0], d.p1[1]);
        ctx.lineTo(d.p2[0], d.p2[1]);
        ctx.closePath();
        ctx.fillStyle = d.fill;
        ctx.fill();
        ctx.lineWidth = d.lw;
        ctx.strokeStyle = d.stroke;
        ctx.stroke();
      } else {
        const { sx, sy, rad } = d;
        ctx.fillStyle = d.fill;
        ctx.beginPath();
        ctx.moveTo(sx, sy - rad * 1.9);
        ctx.lineTo(sx + rad * 0.65, sy - rad * 0.65);
        ctx.lineTo(sx + rad * 1.9, sy);
        ctx.lineTo(sx + rad * 0.65, sy + rad * 0.65);
        ctx.lineTo(sx, sy + rad * 1.9);
        ctx.lineTo(sx - rad * 0.65, sy + rad * 0.65);
        ctx.lineTo(sx - rad * 1.9, sy);
        ctx.lineTo(sx - rad * 0.65, sy - rad * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}
