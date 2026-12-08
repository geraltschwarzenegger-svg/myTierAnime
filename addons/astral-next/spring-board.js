/**
 * ASTRAVA · 60/120Hz Critically-Damped 3D Spring Board, Poster Color Bleed & Astral Bokeh
 * - Frame-rate-independent Hooke spring 3D card tilt & lift (stiffness 185, damping 19)
 * - Automatic dominant poster RGB extraction for ambient underglow (--card-bleed-rgb)
 * - Hover-only "◈ 3D" quick-launch pill on cards
 * - 60/120Hz world-reactive foreground depth bokeh & celestial fireflies
 */
class AstravaSpringBoard {
  #ultra;
  #springs = new Map();
  #colorCache = new Map();
  #sampleCanvas;
  #sampleCtx;
  #hoveredCard = null;
  #springFrame = 0;
  #lastSpringTs = 0;

  #bokehCanvas;
  #bokehCtx;
  #bokehOrbs = [];
  #bokehSprites = null;
  #bokehWorld = '';
  #bokehFrame = 0;
  #lastBokehTs = 0;
  #pointerNorm = { x: 0, y: 0 };
  #bleedQueue = [];
  #bleedIdleId = 0;

  constructor({ ultra }) {
    this.#ultra = ultra;
  }

  init() {
    this.#decorateCards();
    addEventListener('collection-rendered', () => {
      this.#clearAllSprings();
      this.#decorateCards();
    });

    const board = document.getElementById('board');
    if (board) {
      board.addEventListener('pointerdown', e => {
        if (e.target.closest?.('.card[data-uid]') && this.#springs.size) {
          this.#clearAllSprings();
        }
      }, { passive: true, capture: true });
      board.addEventListener('click', e => {
        const quick = e.target.closest?.('.anext-card-3d-quick');
        if (!quick) return;
        const card = quick.closest('.card[data-uid]');
        if (!card || document.body.classList.contains('editing')) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.#clearAllSprings();
        this.#ultra?.openGachaShowcase?.('collection', Number(card.dataset.uid));
      }, true);
    }

    document.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (innerWidth > 0 && innerHeight > 0) {
        this.#pointerNorm.x = (e.clientX / innerWidth) * 2 - 1;
        this.#pointerNorm.y = (e.clientY / innerHeight) * 2 - 1;
      }
      if (!this.#canSpring()) {
        if (this.#springs.size) this.#clearAllSprings();
        return;
      }
      const card = e.target.closest?.('#board .card');
      if (this.#hoveredCard && this.#hoveredCard !== card) {
        const prev = this.#springs.get(this.#hoveredCard);
        if (prev) {
          prev.hovered = false;
          prev.tx = 0;
          prev.ty = 0;
          prev.tlift = 0;
        }
      }
      this.#hoveredCard = card || null;
      if (!card) return;

      this.#ensureCardBleed(card);
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      const tier = card.dataset.tier || card.closest('.tier')?.dataset.tier || 'A';
      const maxDeg = { S: 13.5, A: 11.2, B: 9.5, C: 8.2 }[tier] || 9.5;

      let state = this.#springs.get(card);
      if (!state) {
        state = {
          rx: 0, ry: 0, lift: 0,
          vx: 0, vy: 0, vlift: 0,
          tx: 0, ty: 0, tlift: 0,
          px: 50, py: 50,
          hovered: true
        };
        this.#springs.set(card, state);
      }
      state.hovered = true;
      state.tx = nx * maxDeg * 2;
      state.ty = -ny * maxDeg * 2;
      state.tlift = 1;
      state.px = (nx + 0.5) * 100;
      state.py = (ny + 0.5) * 100;
      card.classList.add('is-spring-active');

      if (!this.#springFrame) {
        this.#lastSpringTs = performance.now();
        this.#springFrame = requestAnimationFrame(this.#stepSprings);
      }
    }, { passive: true });

    document.addEventListener('pointerout', e => {
      const card = e.target.closest?.('#board .card');
      if (!card || (e.relatedTarget instanceof Node && card.contains(e.relatedTarget))) return;
      const state = this.#springs.get(card);
      if (state) {
        state.hovered = false;
        state.tx = 0;
        state.ty = 0;
        state.tlift = 0;
      }
      if (this.#hoveredCard === card) this.#hoveredCard = null;
    }, { passive: true });

    this.#initBokeh();

    const syncAll = () => {
      if (!this.#canSpring()) this.#clearAllSprings();
      this.#syncBokeh();
    };
    for (const ev of ['motion-change', 'quality-change', 'capture-start', 'astral-atmosphere-change', 'fx-change']) {
      addEventListener(ev, syncAll);
    }
    document.addEventListener('visibilitychange', syncAll);
    motionPreference.addEventListener('change', syncAll);
    const bodyObs = new MutationObserver(syncAll);
    bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-quality', 'data-as-skin'] });
    const previewEl = document.getElementById('preview');
    if (previewEl) {
      new MutationObserver(() => this.#syncBokeh()).observe(previewEl, { attributes: true, attributeFilter: ['class'] });
    }
  }

  #canSpring() {
    return finePointer.matches &&
      !reducedEffects() &&
      document.body.classList.contains('fx-tilt') &&
      !document.body.classList.contains('editing') &&
      !document.querySelector('dialog[open], .overlay.show');
  }

  #clearAllSprings() {
    if (this.#springFrame) {
      cancelAnimationFrame(this.#springFrame);
      this.#springFrame = 0;
    }
    this.#hoveredCard = null;
    for (const card of this.#springs.keys()) {
      card.style.removeProperty('transform');
      card.classList.remove('is-spring-active');
    }
    this.#springs.clear();
  }

  #stepSprings = now => {
    this.#springFrame = 0;
    if (!this.#canSpring()) {
      this.#clearAllSprings();
      return;
    }
    const rawDt = Math.min(0.034, Math.max(0.001, (now - this.#lastSpringTs) * 0.001));
    this.#lastSpringTs = now;

    // Sub-step integration for identical critically-damped feel across 60Hz, 120Hz & 240Hz
    const steps = Math.max(1, Math.ceil(rawDt / 0.008));
    const dt = rawDt / steps;
    const k = 185;
    const c = 19.5;

    for (const [card, s] of this.#springs) {
      if (!card.isConnected) {
        this.#springs.delete(card);
        continue;
      }
      for (let i = 0; i < steps; i++) {
        s.vx += ((s.tx - s.rx) * k - s.vx * c) * dt;
        s.vy += ((s.ty - s.ry) * k - s.vy * c) * dt;
        s.vlift += ((s.tlift - s.lift) * 210 - s.vlift * 22) * dt;
        s.rx += s.vx * dt;
        s.ry += s.vy * dt;
        s.lift += s.vlift * dt;
      }

      const settled = !s.hovered &&
        Math.abs(s.rx) < 0.045 &&
        Math.abs(s.ry) < 0.045 &&
        Math.abs(s.lift) < 0.012 &&
        Math.abs(s.vx) < 0.08 &&
        Math.abs(s.vy) < 0.08;

      if (settled) {
        card.style.removeProperty('transform');
        card.classList.remove('is-spring-active');
        this.#springs.delete(card);
        continue;
      }

      const yPx = (-9.5 * s.lift).toFixed(2);
      const scale = (1 + 0.044 * s.lift).toFixed(4);
      const dxC = (s.px - 50) / 50;
      const dyC = (s.py - 50) / 50;
      const fromCenter = Math.min(1, Math.hypot(dxC, dyC));
      const bgX = (35 + (s.px / 100) * 30).toFixed(1);
      const bgY = (35 + (s.py / 100) * 30).toFixed(1);
      card.style.transform = `perspective(760px) rotateY(${s.rx.toFixed(2)}deg) rotateX(${s.ry.toFixed(2)}deg) translateY(${yPx}px) scale(${scale})`;
      card.style.setProperty('--poster-x', s.px.toFixed(1) + '%');
      card.style.setProperty('--poster-y', s.py.toFixed(1) + '%');
      card.style.setProperty('--holo-bg-x', bgX + '%');
      card.style.setProperty('--holo-bg-y', bgY + '%');
      card.style.setProperty('--holo-edge', fromCenter.toFixed(2));
      card.style.setProperty('--rf-rx', (s.rx * 0.36).toFixed(2) + 'deg');
      card.style.setProperty('--rf-ry', (s.ry * 0.36).toFixed(2) + 'deg');
    }

    if (this.#springs.size) {
      this.#springFrame = requestAnimationFrame(this.#stepSprings);
    }
  };

  #decorateCards() {
    const cards = document.querySelectorAll('#board .card[data-uid]');
    this.#bleedQueue.length = 0;
    for (const card of cards) {
      if (!card.querySelector('.anext-card-3d-quick')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'anext-card-3d-quick';
        btn.tabIndex = -1;
        btn.setAttribute('data-html2canvas-ignore', '');
        btn.setAttribute('aria-label', 'Открыть в 3D');
        btn.textContent = '◈ 3D';
        card.appendChild(btn);
      }
      if (card.dataset.bleedReady !== '1') this.#bleedQueue.push(card);
    }
    this.#scheduleBleedBatch();
  }

  #scheduleBleedBatch() {
    if (this.#bleedIdleId || !this.#bleedQueue.length) return;
    const run = deadline => {
      this.#bleedIdleId = 0;
      let count = 0;
      while (this.#bleedQueue.length && count < 6) {
        if (deadline && typeof deadline.timeRemaining === 'function' && deadline.timeRemaining() < 4) break;
        const card = this.#bleedQueue.shift();
        if (card?.isConnected && card.dataset.bleedReady !== '1') {
          const img = card.querySelector('img');
          if (img?.complete && img.naturalWidth > 0) this.#ensureCardBleed(card);
          else if (img) img.addEventListener('load', () => this.#ensureCardBleed(card), { once: true });
        }
        count++;
      }
      if (this.#bleedQueue.length) this.#scheduleBleedBatch();
    };
    if (typeof requestIdleCallback === 'function') {
      this.#bleedIdleId = requestIdleCallback(run, { timeout: 350 });
    } else {
      this.#bleedIdleId = setTimeout(() => run(null), 40);
    }
  }

  #ensureCardBleed(card) {
    if (card.dataset.bleedReady === '1') return;
    const tier = card.dataset.tier || card.closest('.tier')?.dataset.tier || 'A';
    const fallback = {
      S: '255, 198, 92',
      A: '78, 226, 236',
      B: '176, 132, 255',
      C: '255, 196, 98'
    }[tier] || '233, 198, 125';

    const img = card.querySelector('img');
    const key = img?.currentSrc || img?.getAttribute('src') || '';
    if (!img || !key || !img.complete || !img.naturalWidth) {
      card.style.setProperty('--card-bleed-rgb', fallback);
      return;
    }
    if (this.#colorCache.has(key)) {
      card.style.setProperty('--card-bleed-rgb', this.#colorCache.get(key));
      card.dataset.bleedReady = '1';
      return;
    }

    try {
      if (!this.#sampleCanvas) {
        this.#sampleCanvas = document.createElement('canvas');
        this.#sampleCanvas.width = 10;
        this.#sampleCanvas.height = 10;
        this.#sampleCtx = this.#sampleCanvas.getContext('2d', { willReadFrequently: true });
      }
      this.#sampleCtx.clearRect(0, 0, 10, 10);
      this.#sampleCtx.drawImage(img, 0, 0, 10, 10);
      const d = this.#sampleCtx.getImageData(0, 0, 10, 10).data;
      let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const sat = max ? (max - min) / max : 0;
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        // Favor saturated, mid-to-bright poster accents over dark shadows or white borders
        const weight = 0.15 + sat * 2.2 * (lum > 0.14 && lum < 0.92 ? 1 : 0.2);
        rSum += r * weight;
        gSum += g * weight;
        bSum += b * weight;
        wSum += weight;
      }
      if (wSum > 0) {
        // Boost vibrancy slightly for atmospheric neon-glass underglow
        let rr = rSum / wSum, gg = gSum / wSum, bb = bSum / wSum;
        const avg = (rr + gg + bb) / 3;
        rr = Math.min(255, Math.max(55, Math.round(avg + (rr - avg) * 1.35 + 18)));
        gg = Math.min(255, Math.max(55, Math.round(avg + (gg - avg) * 1.35 + 18)));
        bb = Math.min(255, Math.max(55, Math.round(avg + (bb - avg) * 1.35 + 18)));
        const rgb = `${rr}, ${gg}, ${bb}`;
        this.#colorCache.set(key, rgb);
        card.style.setProperty('--card-bleed-rgb', rgb);
        card.dataset.bleedReady = '1';
        return;
      }
    } catch {
      this.#colorCache.set(key, fallback);
    }
    card.style.setProperty('--card-bleed-rgb', fallback);
    card.dataset.bleedReady = '1';
  }

  /* ── 60/120Hz World-Reactive Foreground Bokeh & Celestial Fireflies ── */
  #initBokeh() {
    if (document.querySelector('.anext-bokeh-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'anext-bokeh-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-html2canvas-ignore', '');
    document.body.appendChild(canvas);
    this.#bokehCanvas = canvas;
    this.#bokehCtx = canvas.getContext('2d');

    this.#seedBokeh();
    addEventListener('resize', () => this.#resizeBokeh(), { passive: true });
    this.#resizeBokeh();
    this.#syncBokeh();
  }

  #seedBokeh() {
    this.#bokehOrbs = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + (i / 24) * 0.75,
      r: 2.2 + Math.random() * 8.5,
      vx: (Math.random() - 0.5) * 0.014,
      vy: -0.008 - Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2,
      hueAlt: i % 3 === 0
    }));
  }

  #resizeBokeh() {
    if (!this.#bokehCanvas) return;
    const rect = this.#bokehCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || innerWidth));
    const h = Math.max(1, Math.round(rect.height || innerHeight));
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.#bokehCanvas.width = Math.round(w * dpr);
    this.#bokehCanvas.height = Math.round(h * dpr);
    this.#bokehCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  #canBokeh() {
    // Avoid stacking a second full-screen 120Hz particle canvas on top of AstralStudio's #asWeather
    if (window.AstralStudio?.effective?.().running) return false;
    return Boolean(this.#bokehCtx) &&
      !reducedEffects() &&
      document.body.classList.contains('fx-particles') &&
      document.body.dataset.asSkin !== 'pearl' &&
      !document.querySelector('dialog[open], .overlay.show, #preview.show');
  }

  #worldPalette() {
    const world = window.AstralStudio?.effective?.().atmosphere || 'midnight';
    const palettes = {
      midnight: [[233, 198, 125], [134, 172, 255]],
      ember: [[255, 164, 92], [255, 220, 142]],
      abyss: [[78, 224, 248], [126, 156, 255]],
      sakura: [[255, 176, 214], [255, 228, 196]],
      shibuya: [[118, 218, 255], [244, 152, 255]],
      midori: [[144, 240, 182], [238, 220, 148]],
      hinode: [[255, 206, 134], [255, 152, 168]],
      storm: [[188, 148, 255], [132, 214, 255]],
      snow: [[220, 242, 255], [180, 216, 255]]
    };
    return palettes[world] || palettes.midnight;
  }

  #syncBokeh() {
    if (!this.#bokehCanvas) return;
    if (this.#canBokeh()) {
      this.#bokehCanvas.hidden = false;
      if (!this.#bokehFrame) {
        this.#lastBokehTs = performance.now();
        this.#bokehFrame = requestAnimationFrame(this.#tickBokeh);
      }
    } else {
      if (this.#bokehFrame) {
        cancelAnimationFrame(this.#bokehFrame);
        this.#bokehFrame = 0;
      }
      this.#bokehCanvas.hidden = true;
    }
  }

  #ensureBokehSprites() {
    const world = window.AstralStudio?.effective?.().atmosphere || 'midnight';
    if (this.#bokehSprites && this.#bokehWorld === world) return this.#bokehSprites;
    this.#bokehWorld = world;
    const [c1, c2] = this.#worldPalette();
    const makeSprite = ([r, g, b]) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const gctx = c.getContext('2d');
      const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
      grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 0.36)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 64, 64);
      return c;
    };
    this.#bokehSprites = [makeSprite(c1), makeSprite(c2)];
    return this.#bokehSprites;
  }

  #tickBokeh = now => {
    this.#bokehFrame = 0;
    if (!this.#canBokeh()) {
      this.#bokehCanvas.hidden = true;
      return;
    }
    this.#bokehFrame = requestAnimationFrame(this.#tickBokeh);
    if (this.#lastBokehTs && now - this.#lastBokehTs < 33) return;
    const dt = Math.min(0.06, Math.max(0.001, (now - this.#lastBokehTs) * 0.001));
    this.#lastBokehTs = now;

    const w = this.#bokehCanvas.clientWidth || innerWidth;
    const h = this.#bokehCanvas.clientHeight || innerHeight;
    if (!w || !h) return;

    const ctx = this.#bokehCtx;
    ctx.clearRect(0, 0, w, h);

    const [sp1, sp2] = this.#ensureBokehSprites();
    const bands = window.AstravaNext?.audio?.getBands?.() || { bass: 0, high: 0 };
    const audioBoost = 1 + bands.bass * 0.42 + bands.high * 0.32;
    const t = now * 0.001;

    for (const orb of this.#bokehOrbs) {
      orb.x += (orb.vx + Math.sin(t * 0.45 + orb.phase) * 0.006) * dt * orb.z;
      orb.y += orb.vy * dt * orb.z;
      if (orb.y < -0.06) { orb.y = 1.06; orb.x = Math.random(); }
      if (orb.x < -0.06) orb.x = 1.06;
      else if (orb.x > 1.06) orb.x = -0.06;

      const px = orb.x * w - this.#pointerNorm.x * 16 * orb.z;
      const py = orb.y * h - this.#pointerNorm.y * 12 * orb.z;
      const radius = orb.r * (0.65 + orb.z * 0.65) * audioBoost * 2.2;
      ctx.globalAlpha = (0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.4 + orb.phase))) * orb.z;
      ctx.drawImage(orb.hueAlt ? sp2 : sp1, px - radius, py - radius, radius * 2, radius * 2);
    }
    ctx.globalAlpha = 1;
  };
}
