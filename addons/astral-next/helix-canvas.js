/* 3D Perspective Cylindrical Helix Galaxy with Mirror Floor Reflection & Inertial Physics */
class AstravaHelix3D {
  #dialog;
  #canvas;
  #context;
  #items = [];
  #filter = 'all';
  #images = new Map();
  #projected = [];
  #position = 0;
  #target = 0;
  #velocity = 0;
  #width = 0;
  #height = 0;
  #frame = 0;
  #lastTime = 0;
  #drag;
  #hoverIdx = -1;
  #pointer = { x: 0, y: 0 };
  #stars = Array.from({ length: 68 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 0.6 + (i % 4) * 0.45,
    p: i * 1.37
  }));

  #ensure() {
    if (this.#dialog) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'anext-dialog anext-helix-dialog';
    dialog.setAttribute('aria-labelledby', 'nextHelixTitle');
    dialog.setAttribute('data-html2canvas-ignore', '');
    dialog.innerHTML = `
      <header class="anext-helix-head"><h2 class="anext-title" id="nextHelixTitle">3D-Галактика памяти</h2>
        <button type="button" class="anext-close" aria-label="Закрыть спираль">×</button></header>
      <div class="anext-helix-filters" role="group" aria-label="Фильтр по тиру"></div>
      <div class="anext-helix-stage"><canvas class="anext-helix-canvas" aria-hidden="true"></canvas></div>
      <footer class="anext-helix-controls">
        <p data-helix-caption role="status"></p>
        <input type="range" min="1" step="1" aria-label="Позиция в спирали">
        <div class="anext-helix-nav">
          <button type="button" class="anext-pill" data-prev aria-label="Предыдущий постер">←</button>
          <button type="button" class="anext-btn-primary" data-original>Открыть карточку</button>
          <button type="button" class="anext-pill" data-next aria-label="Следующий постер">→</button>
        </div>
      </footer>`;
    document.body.append(dialog);
    this.#dialog = dialog;
    this.#canvas = dialog.querySelector('canvas');
    this.#context = this.#canvas.getContext('2d');
    dialog.querySelector('.anext-close').onclick = () => dialog.close();
    dialog.querySelector('[data-prev]').onclick = () => this.#select(this.#target - 1);
    dialog.querySelector('[data-next]').onclick = () => this.#select(this.#target + 1);
    dialog.querySelector('[data-original]').onclick = () => this.#openItem(this.#items[this.#target]);
    dialog.querySelector('input').oninput = event => {
      this.#velocity = 0;
      this.#select(Number(event.target.value) - 1);
    };
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.#lastTime = 0;
      this.#drag = null;
      this.#velocity = 0;
      this.#hoverIdx = -1;
      this.#images.clear();
      this.#projected.length = 0;
      this.#canvas.width = this.#canvas.height = 1;
    });
    dialog.addEventListener('keydown', event => {
      if (event.target.matches('input, .anext-helix-filters button')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.#select(this.#target + (event.key === 'ArrowRight' ? 1 : -1));
      } else if (event.key === 'Enter' && this.#items[this.#target]) {
        event.preventDefault();
        this.#openItem(this.#items[this.#target]);
      }
    });

    const canvas = this.#canvas;
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.#drag) return;
      this.#velocity = 0;
      this.#drag = {
        id: event.pointerId,
        x: event.clientX,
        lastX: event.clientX,
        lastT: performance.now(),
        vx: 0,
        startPos: this.#position,
        moved: false
      };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      const lx = event.clientX - left, ly = event.clientY - top;
      if (width && height) {
        this.#pointer.x = ((lx / width) - 0.5) * 2;
        this.#pointer.y = ((ly / height) - 0.5) * 2;
      }
      const drag = this.#drag;
      if (drag?.id === event.pointerId) {
        const diff = drag.x - event.clientX;
        const now = performance.now();
        const dt = Math.max(8, now - drag.lastT);
        drag.vx = ((drag.lastX - event.clientX) / dt) * 16;
        drag.lastX = event.clientX;
        drag.lastT = now;
        drag.moved ||= Math.abs(diff) > 6;
        if (drag.moved) {
          const nextPos = Math.max(0, Math.min(Math.max(0, this.#items.length - 1), drag.startPos + diff / 56));
          this.#position = nextPos;
          this.#select(Math.round(nextPos), false);
          this.#schedule();
        }
        return;
      }
      if (event.pointerType !== 'touch') {
        const hovered = this.#projected.findLast(p => Math.abs(p.x - lx) <= p.w / 2 && Math.abs(p.y - ly) <= p.h / 2);
        const nextHover = hovered ? hovered.index : -1;
        if (nextHover !== this.#hoverIdx) {
          this.#hoverIdx = nextHover;
          canvas.style.cursor = nextHover >= 0 ? 'pointer' : 'grab';
          this.#schedule();
        }
      }
    });
    canvas.addEventListener('pointerup', event => {
      const drag = this.#drag;
      this.#drag = null;
      if (drag?.id !== event.pointerId) return;
      if (drag.moved) {
        const momentum = Math.round(drag.vx * 0.22);
        this.#select(Math.round(this.#position + momentum));
        return;
      }
      const { left, top } = canvas.getBoundingClientRect();
      const x = event.clientX - left, y = event.clientY - top;
      const found = this.#projected.findLast(p => Math.abs(p.x - x) <= p.w / 2 && Math.abs(p.y - y) <= p.h / 2);
      if (found) {
        if (found.index === this.#target) this.#openItem(found.item);
        else this.#select(found.index);
      }
    });
    for (const event of ['pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(event, () => { this.#drag = null; });
    }
    canvas.addEventListener('pointerleave', () => {
      if (this.#hoverIdx !== -1) { this.#hoverIdx = -1; this.#schedule(); }
    });
    canvas.addEventListener('wheel', event => {
      const delta = event.deltaY || event.deltaX;
      if (!delta || event.ctrlKey) return;
      event.preventDefault();
      this.#select(this.#target + Math.sign(delta));
    }, { passive: false });

    const resize = new ResizeObserver(() => { if (dialog.open) this.#resize(); });
    resize.observe(dialog.querySelector('.anext-helix-stage'));
    for (const event of ['quality-change', 'motion-change']) addEventListener(event, () => {
      if (dialog.open) this.#resize();
    });
    addEventListener('capture-start', () => { if (dialog.open) dialog.close(); });
    addEventListener('collection-rendered', () => {
      if (dialog.open) this.#applyFilter(this.#filter, this.#items[this.#target]?.uid);
    });
  }

  #applyFilter(tier, selectedUid) {
    const all = nextItems();
    const filters = this.#dialog.querySelector('.anext-helix-filters');
    const ids = [...new Set(all.map(item => item.tierId))];
    const filter = ids.includes(tier) ? tier : 'all';
    this.#filter = filter;
    filters.replaceChildren(...['all', ...ids].map(id => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'anext-pill'; button.dataset.filter = id;
      button.textContent = id === 'all' ? 'Все' : id;
      button.setAttribute('aria-pressed', String(id === filter));
      button.onclick = () => {
        this.#applyFilter(id);
        [...filters.children].find(control => control.dataset.filter === id)?.focus();
      };
      return button;
    }));
    this.#items = filter === 'all' ? all : all.filter(item => item.tierId === filter);
    this.#position = Math.max(0, this.#items.findIndex(item => item.uid === selectedUid));
    this.#select(this.#position);
  }

  #select(position, snapPosition = false) {
    const count = this.#items.length;
    const index = Math.max(0, Math.min(count - 1, position));
    const item = this.#items[index];
    if (index !== this.#target) window.AstravaNext?.audio?.playFoley?.('carouselTick', 0.35);
    this.#target = index;
    if (snapPosition) this.#position = index;
    const range = this.#dialog.querySelector('input');
    range.value = range.max = String(Math.max(1, count));
    range.value = String(index + 1);
    range.disabled = count < 2;
    const caption = item ? `${item.tierId} · ${item.title} · ${index + 1} из ${count}` : 'В этом тире пока нет аниме';
    range.setAttribute('aria-valuetext', caption);
    this.#dialog.querySelector('[data-helix-caption]').textContent = caption;
    this.#dialog.querySelector('[data-original]').disabled = !item;
    this.#dialog.querySelector('[data-prev]').disabled = index <= 0;
    this.#dialog.querySelector('[data-next]').disabled = index >= count - 1;
    this.#schedule();
  }

  #openItem(item) {
    if (!item) return;
    this.#dialog.close();
    nextOpenPreview(item.uid);
  }

  #resize() {
    const stage = this.#canvas.parentElement;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !this.#context) return;
    const ratio = Math.min(devicePixelRatio || 1, reducedEffects() ? 1 : 1.75);
    this.#width = w; this.#height = h;
    this.#canvas.width = Math.round(w * ratio);
    this.#canvas.height = Math.round(h * ratio);
    this.#context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.#schedule();
  }

  #image(url) {
    if (!url) return null;
    if (!this.#images.has(url)) {
      if (this.#images.size >= 56) this.#images.delete(this.#images.keys().next().value);
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => this.#schedule();
      image.src = url;
      this.#images.set(url, image);
    }
    return this.#images.get(url);
  }

  #schedule() {
    if (!this.#frame && this.#dialog.open && this.#context && !document.hidden) {
      this.#frame = requestAnimationFrame(this.#draw);
    }
  }

  /** Draws an image with true 3D Y-axis perspective foreshortening using vertical slices. */
  #draw3DCard(ctx, image, p, isSelected, isHovered, lite) {
    const yaw = p.yaw || 0;
    const cosY = Math.max(0.32, Math.cos(yaw));
    const cardW = p.w * cosY;
    const cardH = p.h * (isHovered && !lite ? 1.05 : 1);
    const liftY = isHovered && !lite ? -7 : 0;
    const cx = p.x, cy = p.y + liftY;
    const x0 = cx - cardW / 2;
    const pinch = Math.sin(yaw) * p.h * 0.14;
    const accent = TIER_PALETTE[p.item.tierId]?.color || '#eed1a1';

    ctx.save();
    ctx.globalAlpha = p.alpha;

    // Volumetric aura behind the center focused card
    if (isSelected && !lite) {
      const grad = ctx.createRadialGradient(cx, cy, cardW * 0.15, cx, cy, cardW * 1.15);
      grad.addColorStop(0, accent + '55');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, cardW * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    if (image?.complete && image.naturalWidth && !lite && Math.abs(yaw) > 0.06) {
      // Perspective-correct vertical strip projection (gives real 3D rotateY trapezoid look!)
      const slices = 10;
      const sw = image.naturalWidth, sh = image.naturalHeight;
      const stripW = cardW / slices;
      for (let s = 0; s < slices; s++) {
        const u0 = s / slices, u1 = (s + 1) / slices;
        const uMid = (u0 + u1) * 0.5 - 0.5;
        const localH = cardH - uMid * 2 * pinch;
        const sy = cy - localH / 2;
        ctx.drawImage(
          image,
          u0 * sw, 0, (u1 - u0) * sw, sh,
          x0 + s * stripW - 0.4, sy, stripW + 0.8, localH
        );
      }
      // Subtle 3D lighting shade across angled face
      const shade = Math.abs(Math.sin(yaw)) * 0.36;
      if (shade > 0.02) {
        ctx.fillStyle = `rgba(5, 9, 20, ${shade.toFixed(3)})`;
        ctx.fillRect(x0, cy - cardH * 0.55, cardW, cardH * 1.1);
      }
    } else {
      ctx.beginPath();
      ctx.roundRect(x0, cy - cardH / 2, cardW, cardH, 8);
      ctx.fillStyle = '#15213a';
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (image?.complete && image.naturalWidth) {
        const scale = Math.max(cardW / image.naturalWidth, cardH / image.naturalHeight);
        const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
        ctx.drawImage(image, cx - iw / 2, cy - ih / 2, iw, ih);
      } else {
        ctx.fillStyle = '#f2e5ce';
        ctx.textAlign = 'center';
        ctx.font = '600 22px Georgia';
        ctx.fillText(p.item.tierId, cx, cy + 7);
      }
      ctx.restore();
    }

    // Perspective trapezoid metallic rim
    ctx.beginPath();
    const hLeft = cardH + pinch, hRight = cardH - pinch;
    ctx.moveTo(x0, cy - hLeft / 2);
    ctx.lineTo(x0 + cardW, cy - hRight / 2);
    ctx.lineTo(x0 + cardW, cy + hRight / 2);
    ctx.lineTo(x0, cy + hLeft / 2);
    ctx.closePath();
    ctx.strokeStyle = accent;
    ctx.lineWidth = isSelected ? 3.5 : isHovered ? 2.2 : 1.25;
    ctx.stroke();

    ctx.restore();
  }

  #draw = (now = performance.now()) => {
    this.#frame = 0;
    if (!this.#dialog.open || document.hidden) return;
    const lite = reducedEffects();
    const dt = this.#lastTime ? Math.min(0.05, (now - this.#lastTime) * 0.001) : 0.016;
    this.#lastTime = now;

    if (!this.#drag) {
      if (lite) {
        this.#position = this.#target;
        this.#velocity = 0;
      } else {
        const stiffness = 145, damping = 18;
        const force = (this.#target - this.#position) * stiffness - this.#velocity * damping;
        this.#velocity += force * dt;
        this.#position += this.#velocity * dt;
        if (Math.abs(this.#target - this.#position) < 0.004 && Math.abs(this.#velocity) < 0.01) {
          this.#position = this.#target;
          this.#velocity = 0;
        }
      }
    }

    const ctx = this.#context, w = this.#width, h = this.#height;
    ctx.clearRect(0, 0, w, h);

    // 1. Deep Starfield & Orbital Ring Floor
    if (!lite) {
      const tSec = now * 0.001;
      for (const s of this.#stars) {
        const sx = ((s.x * w - this.#position * 14) % w + w) % w;
        const sy = s.y * h * 0.82;
        const alpha = 0.16 + 0.35 * (0.5 + 0.5 * Math.sin(tSec * 1.8 + s.p));
        ctx.fillStyle = `rgba(218, 232, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle glowing orbital floor ellipse
      ctx.save();
      const floorY = h * 0.80;
      const ringGrad = ctx.createRadialGradient(w / 2, floorY, 10, w / 2, floorY, w * 0.42);
      const centerTier = this.#items[Math.round(this.#position)]?.tierId || 'S';
      const ringCol = TIER_PALETTE[centerTier]?.color || '#e9c67d';
      ringGrad.addColorStop(0, ringCol + '24');
      ringGrad.addColorStop(0.7, 'rgba(65, 95, 165, 0.08)');
      ringGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = ringGrad;
      ctx.beginPath();
      ctx.ellipse(w / 2, floorY, w * 0.42, Math.max(18, h * 0.08), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const windowSize = helixWindow(this.#items.length, this.#position, lite || w < 560);
    const projected = [];
    const baseWidth = Math.min(148, w * 0.27, h * 0.35);
    const camShiftX = lite ? 0 : this.#pointer.x * -14;
    const camShiftY = lite ? 0 : this.#pointer.y * -8;

    for (let index = windowSize.start; index < windowSize.end; index++) {
      const item = this.#items[index];
      const pose = helixPose(index, this.#position, w, w < 560);
      const scale = 680 / (680 - pose.z);
      const offset = index - this.#position;
      const yaw = Math.max(-0.88, Math.min(0.88, offset * 0.24));
      projected.push({
        item,
        index,
        z: pose.z,
        yaw,
        x: w / 2 + (pose.x + camShiftX) * scale,
        y: h * 0.46 + (pose.y + camShiftY) * scale,
        w: baseWidth * scale,
        h: baseWidth * 1.47 * scale,
        alpha: pose.opacity
      });
    }
    projected.sort((a, b) => a.z - b.z);
    this.#projected = projected;

    // 2. Glossy Mirror Floor Reflections for front-arc posters
    if (!lite) {
      const floorLine = h * 0.77;
      for (const p of projected) {
        if (p.z < -40) continue;
        const img = this.#image(p.item.src);
        if (!img?.complete || !img.naturalWidth) continue;
        const cosY = Math.max(0.35, Math.cos(p.yaw));
        const rw = p.w * cosY * 0.94;
        const rh = p.h * 0.36;
        const ry = Math.max(floorLine, p.y + p.h * 0.52 + 6);
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.18;
        ctx.translate(p.x, ry + rh);
        ctx.scale(1, -1);
        ctx.drawImage(img, 0, img.naturalHeight * 0.6, img.naturalWidth, img.naturalHeight * 0.4, -rw / 2, 0, rw, rh);
        ctx.restore();
      }
    }

    // 3. Main 3D Perspective Posters
    for (const p of projected) {
      const image = this.#image(p.item.src);
      this.#draw3DCard(ctx, image, p, p.index === this.#target, p.index === this.#hoverIdx, lite);
    }

    if (this.#drag || Math.abs(this.#target - this.#position) > 0.002 || Math.abs(this.#velocity) > 0.005) {
      this.#schedule();
    }
  };

  open() {
    this.#ensure();
    if (!this.#context) { document.getElementById('memoryHelixOpen').click(); return; }
    this.#velocity = 0;
    this.#lastTime = 0;
    this.#applyFilter(this.#filter, this.#items[this.#target]?.uid);
    nextShowDialog(this.#dialog, this.#dialog.querySelector('.anext-close'));
    this.#resize();
  }
}
