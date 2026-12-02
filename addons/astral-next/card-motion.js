const COLLECTOR_MOTION_PROPERTIES = ['--px', '--py', '--rx', '--ry', '--rxn', '--ryn', '--pdist', '--gx', '--gy', '--lenti-mix', '--audio-pulse'];

class CollectorCardMotion {
  #card;
  #surface;
  #front;
  #canvas;
  #context;
  #flame;
  #observer;
  #artRenderer = null;
  #active = false;
  #frame = 0;
  #previous = 0;
  #elapsed = 0;
  #lastMove = -Infinity;
  #flameStep = -1;
  #baseGyro = null;
  #lentiActive = false;
  #sparkBoost = 0;
  #audioLevel = 0;
  #target = { x: 0, y: 0 };
  #pointer = { x: 0, y: 0 };
  #tilt = { x: 0, y: 0, vx: 0, vy: 0 };
  #size = { width: 0, height: 0 };
  #sparks = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: .04 + Math.random() * .08,
    size: 1.6 + Math.random() * 2.6,
    phase: Math.random() * Math.PI * 2
  }));

  constructor(dialog, card, artRenderer = null) {
    this.#card = card;
    this.#surface = dialog.querySelector('.anext-gacha-motion');
    this.#front = card.querySelector('.anext-gacha-front');
    this.#canvas = card.querySelector('.anext-gacha-sparks');
    this.#context = this.#canvas.getContext('2d');
    this.#flame = dialog.querySelector('#anext-flame-filter feOffset');
    this.#artRenderer = artRenderer;
    this.#observer = new ResizeObserver(() => this.#resizeSparks());
    card.addEventListener('pointermove', this.#trackPointer, { passive: true });
    card.addEventListener('pointerleave', () => this.releasePointer());
    card.addEventListener('pointercancel', () => this.releasePointer());
  }

  setArtRenderer(artRenderer) {
    this.#artRenderer = artRenderer;
  }

  pulseSparks(amount = 1) {
    this.#sparkBoost = Math.min(1.6, Math.max(this.#sparkBoost, amount));
  }

  releasePointer() {
    this.#lastMove = -Infinity;
    this.#card.classList.remove('is-rim-lit');
  }

  setActive(active) {
    if (this.#active === active) return;
    this.#active = active;
    if (active) {
      this.#previous = performance.now();
      this.#baseGyro = null;
      this.#observer.observe(this.#canvas);
      this.#resizeSparks();
      addEventListener('deviceorientation', this.#trackGyro, true);
      this.#frame = requestAnimationFrame(this.#tick);
      return;
    }
    cancelAnimationFrame(this.#frame);
    removeEventListener('deviceorientation', this.#trackGyro, true);
    this.#observer.disconnect();
    this.releasePointer();
    this.#pointer = { x: 0, y: 0 };
    this.#tilt = { x: 0, y: 0, vx: 0, vy: 0 };
    this.#elapsed = 0;
    this.#flameStep = -1;
    this.#baseGyro = null;
    this.#lentiActive = false;
    this.#sparkBoost = 0;
    this.#audioLevel = 0;
    this.#flame.setAttribute('dy', '0');
    this.#context?.clearRect(0, 0, this.#size.width, this.#size.height);
    for (const property of COLLECTOR_MOTION_PROPERTIES) this.#surface.style.removeProperty(property);
    this.#artRenderer?.setActive?.(false);
  }

  #trackPointer = event => {
    if (!this.#active || event.pointerType === 'touch' || this.#card.classList.contains('is-dragging')) return;
    const { left, top, width, height } = this.#surface.getBoundingClientRect();
    this.#target.x = Math.max(-1, Math.min(1, 2 * (event.clientX - left) / width - 1));
    this.#target.y = Math.max(-1, Math.min(1, 2 * (event.clientY - top) / height - 1));
    this.#lastMove = performance.now();
  };

  #trackGyro = event => {
    if (!this.#active || event.gamma == null || event.beta == null || this.#card.classList.contains('is-dragging')) return;
    if (!this.#baseGyro) this.#baseGyro = { beta: event.beta, gamma: event.gamma };
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    this.#target.x = clamp(event.gamma - this.#baseGyro.gamma, -20, 20) / 20;
    this.#target.y = clamp(event.beta - this.#baseGyro.beta, -20, 20) / 20;
    this.#lastMove = performance.now();
  };

  #resizeSparks() {
    if (!this.#active || !this.#context) return;
    const { clientWidth: width, clientHeight: height } = this.#canvas;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.#size = { width, height };
    this.#canvas.width = Math.round(width * dpr);
    this.#canvas.height = Math.round(height * dpr);
    this.#context.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.#context.globalCompositeOperation = 'lighter';
  }

  #tick = now => {
    if (!this.#active) return;
    const dt = Math.max(0, Math.min(.05, (now - this.#previous) / 1000));
    this.#previous = now;
    const t = this.#elapsed += dt;
    const dragging = this.#card.classList.contains('is-dragging');
    const lit = !dragging && now - this.#lastMove <= 3000;
    const tx = lit ? this.#target.x : .55 * Math.sin(.55 * t) + .12 * Math.sin(1.3 * t);
    const ty = lit ? this.#target.y : .38 * Math.sin(.8 * t + 1.2);
    const ptr = this.#pointer, tilt = this.#tilt;
    const follow = Math.min(1, (lit ? 7.5 : 4.2) * dt);
    ptr.x += ((dragging ? 0 : tx) - ptr.x) * follow;
    ptr.y += ((dragging ? 0 : ty) - ptr.y) * follow;

    // Dual-mode spring: snappy tracking under pointer, soft organic settle in idle.
    const stiffness = lit ? 54 : 36;
    const damping = lit ? 11 : 8.5;
    tilt.vy += ((14 * ptr.x - tilt.y) * stiffness - damping * tilt.vy) * dt;
    tilt.vx += ((-12 * ptr.y - tilt.x) * stiffness - damping * tilt.vx) * dt;
    tilt.y += tilt.vy * dt;
    tilt.x += tilt.vx * dt;

    const pdist = Math.min(1, Math.hypot(ptr.x, ptr.y));
    const bands = window.AstravaNext?.audio?.getBands?.() || { bass: 0, mid: 0, high: 0 };
    this.#audioLevel += ((bands.bass * 0.6 + bands.mid * 0.4) - this.#audioLevel) * Math.min(1, 10 * dt);
    this.#sparkBoost = Math.max(0, this.#sparkBoost - dt * 1.4);

    const { style } = this.#surface;
    style.setProperty('--px', ptr.x.toFixed(3));
    style.setProperty('--py', ptr.y.toFixed(3));
    style.setProperty('--rx', tilt.x.toFixed(2) + 'deg');
    style.setProperty('--ry', tilt.y.toFixed(2) + 'deg');
    style.setProperty('--rxn', tilt.x.toFixed(3));
    style.setProperty('--ryn', tilt.y.toFixed(3));
    style.setProperty('--pdist', pdist.toFixed(3));
    style.setProperty('--gx', (50 + ptr.x * 38).toFixed(1) + '%');
    style.setProperty('--gy', (50 + ptr.y * 38).toFixed(1) + '%');
    style.setProperty('--audio-pulse', this.#audioLevel.toFixed(3));
    this.#card.classList.toggle('is-rim-lit', lit);

    const isFront = this.#front.getAttribute('aria-hidden') === 'false';
    const lentiEnabled = this.#card.classList.contains('is-lenticular');
    const nowLenti = lentiEnabled && Math.abs(tilt.y) >= 11.5;
    if (nowLenti !== this.#lentiActive) {
      this.#lentiActive = nowLenti;
      style.setProperty('--lenti-mix', nowLenti ? '1' : '0');
      if (lentiEnabled && isFront) {
        window.AstravaNext?.audio?.playTone?.(nowLenti ? 1480 : 1120, 0.045, 0.025, ptr.x * 0.6, 'triangle');
      }
    }

    if (isFront) {
      this.#drawSparks(t, dt, bands.high);
      this.#artRenderer?.render?.({
        px: ptr.x,
        py: ptr.y,
        tiltY: tilt.y,
        time: t,
        audio: this.#audioLevel
      });
    }
    const flameStep = Math.floor(t * 24);
    if (this.#card.dataset.tier === 'S' && flameStep !== this.#flameStep) {
      this.#flame.setAttribute('dy', (-11 + 9 * Math.sin(t * 1.8) + 2 * Math.sin(t * 4.5)).toFixed(2));
      this.#flameStep = flameStep;
    }
    this.#frame = requestAnimationFrame(this.#tick);
  };

  #drawSparks(t, dt, highAudio = 0) {
    const ctx = this.#context;
    if (!ctx) return;
    const { width, height } = this.#size;
    ctx.clearRect(0, 0, width, height);
    const boost = 1 + this.#sparkBoost * 2.2 + highAudio * 1.4;
    for (const spark of this.#sparks) {
      spark.y -= spark.speed * boost * dt;
      if (spark.y < -.05) {
        spark.y = 1.05;
        spark.x = Math.random();
      }
      const x = spark.x * width + Math.sin(t * 1.4 + spark.phase) * 8;
      const y = spark.y * height;
      const alpha = Math.min(1, (.25 + .65 * (.5 + .5 * Math.sin(t * 2.5 + spark.phase))) * (1 + this.#sparkBoost * .4 + highAudio * .6));
      const ray = spark.size * (1.6 + this.#sparkBoost * .55), core = spark.size * .28;
      ctx.fillStyle = `rgba(255, 232, 165, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, ray, core, 0, 0, Math.PI * 2);
      ctx.moveTo(x + core, y);
      ctx.ellipse(x, y, core, ray, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
