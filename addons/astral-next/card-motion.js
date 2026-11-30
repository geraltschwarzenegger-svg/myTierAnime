const COLLECTOR_MOTION_PROPERTIES = ['--px', '--py', '--rx', '--ry', '--gx', '--gy'];

class CollectorCardMotion {
  #card;
  #surface;
  #front;
  #canvas;
  #context;
  #flame;
  #observer;
  #active = false;
  #frame = 0;
  #previous = 0;
  #elapsed = 0;
  #lastMove = -Infinity;
  #flameStep = -1;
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

  constructor(dialog, card) {
    this.#card = card;
    this.#surface = dialog.querySelector('.anext-gacha-motion');
    this.#front = card.querySelector('.anext-gacha-front');
    this.#canvas = card.querySelector('.anext-gacha-sparks');
    this.#context = this.#canvas.getContext('2d');
    this.#flame = dialog.querySelector('#anext-flame-filter feOffset');
    this.#observer = new ResizeObserver(() => this.#resizeSparks());
    card.addEventListener('pointermove', this.#trackPointer, { passive: true });
    card.addEventListener('pointerleave', () => this.releasePointer());
    card.addEventListener('pointercancel', () => this.releasePointer());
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
      this.#observer.observe(this.#canvas);
      this.#resizeSparks();
      this.#frame = requestAnimationFrame(this.#tick);
      return;
    }
    cancelAnimationFrame(this.#frame);
    this.#observer.disconnect();
    this.releasePointer();
    this.#pointer = { x: 0, y: 0 };
    this.#tilt = { x: 0, y: 0, vx: 0, vy: 0 };
    this.#elapsed = 0;
    this.#flameStep = -1;
    this.#flame.setAttribute('dy', '0');
    this.#context?.clearRect(0, 0, this.#size.width, this.#size.height);
    for (const property of COLLECTOR_MOTION_PROPERTIES) this.#surface.style.removeProperty(property);
  }

  #trackPointer = event => {
    if (!this.#active || event.pointerType === 'touch' || this.#card.classList.contains('is-dragging')) return;
    const { left, top, width, height } = this.#surface.getBoundingClientRect();
    this.#target.x = Math.max(-1, Math.min(1, 2 * (event.clientX - left) / width - 1));
    this.#target.y = Math.max(-1, Math.min(1, 2 * (event.clientY - top) / height - 1));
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
    const follow = Math.min(1, 6 * dt);
    ptr.x += ((dragging ? 0 : tx) - ptr.x) * follow;
    ptr.y += ((dragging ? 0 : ty) - ptr.y) * follow;

    const stiffness = 46, damping = 10;
    tilt.vy += ((14 * ptr.x - tilt.y) * stiffness - damping * tilt.vy) * dt;
    tilt.vx += ((-12 * ptr.y - tilt.x) * stiffness - damping * tilt.vx) * dt;
    tilt.y += tilt.vy * dt;
    tilt.x += tilt.vx * dt;

    const { style } = this.#surface;
    style.setProperty('--px', ptr.x.toFixed(3));
    style.setProperty('--py', ptr.y.toFixed(3));
    style.setProperty('--rx', tilt.x.toFixed(2) + 'deg');
    style.setProperty('--ry', tilt.y.toFixed(2) + 'deg');
    style.setProperty('--gx', (50 + ptr.x * 38).toFixed(1) + '%');
    style.setProperty('--gy', (50 + ptr.y * 38).toFixed(1) + '%');
    this.#card.classList.toggle('is-rim-lit', lit);

    if (this.#front.getAttribute('aria-hidden') === 'false') this.#drawSparks(t, dt);
    const flameStep = Math.floor(t * 24);
    if (this.#card.dataset.tier === 'S' && flameStep !== this.#flameStep) {
      this.#flame.setAttribute('dy', (-11 + 9 * Math.sin(t * 1.8) + 2 * Math.sin(t * 4.5)).toFixed(2));
      this.#flameStep = flameStep;
    }
    this.#frame = requestAnimationFrame(this.#tick);
  };

  #drawSparks(t, dt) {
    const ctx = this.#context;
    if (!ctx) return;
    const { width, height } = this.#size;
    ctx.clearRect(0, 0, width, height);
    for (const spark of this.#sparks) {
      spark.y -= spark.speed * dt;
      if (spark.y < -.05) {
        spark.y = 1.05;
        spark.x = Math.random();
      }
      const x = spark.x * width + Math.sin(t * 1.4 + spark.phase) * 8;
      const y = spark.y * height;
      const alpha = .25 + .65 * (.5 + .5 * Math.sin(t * 2.5 + spark.phase));
      const ray = spark.size * 1.6, core = spark.size * .28;
      ctx.fillStyle = `rgba(255, 232, 165, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, ray, core, 0, 0, Math.PI * 2);
      ctx.moveTo(x + core, y);
      ctx.ellipse(x, y, core, ray, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
