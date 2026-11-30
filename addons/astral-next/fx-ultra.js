const TIER_PALETTE = {
  S: { color: '#ffbe4d', glow: '#ff6a2b', rarity: 'АБСОЛЮТНАЯ · S', pips: '✦✦✦✦✦✦✦✦', kanji: '神話・極上' },
  A: { color: '#4ef2ea', glow: '#5e9bff', rarity: 'МИФИЧЕСКАЯ · A', pips: '✦✦✦✦✦✦✧✧', kanji: '伝説・蒼穹' },
  B: { color: '#c49bff', glow: '#8e5bff', rarity: 'ЭПИЧЕСКАЯ · B', pips: '✦✦✦✦✧✧✧✧', kanji: '紫電・星屑' },
  C: { color: '#7ee6ab', glow: '#34b875', rarity: 'РЕДКАЯ · C', pips: '✦✦✦✧✧✧✧✧', kanji: '翠玉・記憶' }
};

const COLLECTOR_TEMPLATE = `
        <div class="anext-helix-shell">
          <header class="anext-helix-head">
            <div>

              <h2 class="anext-title" id="nextCardHeading">Коллекционная 3D-карта</h2>
            </div>
            <button type="button" class="anext-close" data-gacha-close aria-label="Закрыть">✕</button>
          </header>
          <div class="anext-gacha-mode" data-gacha-mode>
            <button type="button" class="anext-pill is-active" data-mode="collection">Коллекция</button>
            <button type="button" class="anext-pill" data-mode="album">Альбом шедевров · S</button>
          </div>
          <p class="anext-gacha-status" data-gacha-status role="status"></p>
          <div class="anext-gacha-stage">
            <div class="anext-gacha-floor"></div>
            <div class="anext-gacha-card" data-gacha-card data-rarity="diamond">
              <div class="anext-gacha-face">
                <div class="anext-gacha-wave"></div>
                <div class="anext-gacha-art" data-gacha-art></div>
                <div class="anext-gacha-holo"></div>
                <div class="anext-gacha-bezel"></div>
                <div class="anext-gacha-gems">
                  <span class="anext-gacha-gem tl"></span>
                  <span class="anext-gacha-gem tr"></span>
                  <span class="anext-gacha-gem bl"></span>
                  <span class="anext-gacha-gem br"></span>
                </div>
                <div class="anext-gacha-frame">
                  <div class="anext-gacha-kanji" aria-hidden="true" data-gacha-kanji>神話・極上</div>
                  <div class="anext-gacha-top">
                    <span class="anext-gacha-serial" data-gacha-serial><small>КОЛЛЕКЦИЯ · ASTRAVA</small></span>
                    <span class="anext-gacha-rarity" data-gacha-rarity>АБСОЛЮТНАЯ · S</span>
                  </div>
                  <div class="anext-gacha-bottom">
                    <h3 class="anext-gacha-title" data-gacha-title>ASTRAVA</h3>
                    <div class="anext-gacha-footer">
                      <span>ASTRAVA</span>
                      <span class="anext-gacha-pips" data-gacha-pips></span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="anext-gacha-face anext-gacha-back">
                <div class="anext-gacha-back-inner">
                  <svg class="anext-gacha-back-emblem" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <defs>
                      <linearGradient id="anext-flame-grad" x1="25" y1="12" x2="95" y2="112" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stop-color="#f7dc9c"/>
                        <stop offset="48%" stop-color="#c39eff"/>
                        <stop offset="100%" stop-color="#7c4dff"/>
                      </linearGradient>
                    </defs>
                    <path d="M62 10C67 28 84 39 84 62c0 16-11 28-24 28s-24-12-24-28c0-10 4-19 10-26 1 8 5 13 11 13 6 0 10-6 10-14 0-8-2-16-5-25Z" fill="url(#anext-flame-grad)" stroke="#f5e6ff" stroke-opacity=".55" stroke-width="2"/>
                    <path d="M60 44c6 7 10 13 10 21a10 10 0 1 1-20 0c0-6 3-11 6-15 1 4 3 6 5 6 3 0 4-3 4-7 0-2-.2-3.6-.5-5Z" fill="#17102c" fill-opacity=".75"/>
                    <circle cx="60" cy="67" r="4" fill="#ffe7a8"/>
                    <path d="M95 22l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5Z" fill="#f7dc9c"/>
                    <path d="M24 32l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z" fill="#c39eff"/>
                  </svg>
                  <div class="anext-gacha-back-brand">ASTRAVA</div>
                  <div class="anext-gacha-back-made">Коллекция</div>
                  <div class="anext-gacha-back-tier" data-gacha-seal></div>
                </div>
              </div>
            </div>
          </div>
          <div class="anext-gacha-rarities" data-gacha-rarities>
            <button type="button" class="anext-pill is-active" data-set-rarity="diamond">Алмаз</button>
            <button type="button" class="anext-pill" data-set-rarity="raden">Радэн</button>
            <button type="button" class="anext-pill" data-set-rarity="mythic">Мифик</button>
            <button type="button" class="anext-pill" data-set-rarity="crystal">Хрусталь</button>
            <button type="button" class="anext-pill" data-set-rarity="epic">Эпик</button>
          </div>
          <div class="anext-gacha-controls">
            <button type="button" class="anext-pill" data-gacha-prev aria-label="Предыдущая карта">←</button>
            <button type="button" class="anext-pill" data-gacha-flip>↻ Перевернуть</button>
            <button type="button" class="anext-pill is-active" data-gacha-rand>✦ Случайная</button>
            <button type="button" class="anext-pill" data-gacha-next aria-label="Следующая карта">→</button>
          </div>
        </div>
      `;

const ULTRA_STORAGE_KEY = 'astrava.next.ultra.v1';

class AstravaUltraFX {
  enabled = false;
  #effectFrame = 0;
  #pointerFrame = 0;
  #particles = [];
  #active;
  #canvas;
  #dialog;
  #cards = [];
  #index = 0;
  #mode = 'collection';
  #angle = 0;
  #drag;

  init() {
    try { this.enabled = localStorage.getItem(ULTRA_STORAGE_KEY) === '1'; } catch {}
    this.#syncEffects();
    document.addEventListener('pointermove', event => {
      if (!this.#canPlay() || !finePointer.matches || event.pointerType === 'touch') return;
      const target = event.target.closest?.('#board .card, .tier-muses .cat-sticker');
      if (this.#active !== target) this.#clearHover();
      if (!target || this.#pointerFrame) return;
      this.#active = target;
      this.#pointerFrame = requestAnimationFrame(() => {
        this.#pointerFrame = 0;
        if (!target.isConnected || !this.#canPlay()) return this.#clearHover();
        const rect = target.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        target.style.setProperty('--next-x', px * 100 + '%');
        target.style.setProperty('--next-y', py * 100 + '%');
        target.classList.add('anext-lit');
      });
    }, {passive: true});
    document.addEventListener('pointerout', event => {
      if (!this.#active || (event.relatedTarget instanceof Node && this.#active.contains(event.relatedTarget))) return;
      this.#clearHover();
    }, {passive: true});
    document.addEventListener('click', event => {
      const target = event.target.closest?.('#board .card, .tier-muses .cat-sticker');
      if (!target || !this.#canPlay() || !event.detail) return;
      const palette = TIER_PALETTE[target.closest('.tier')?.dataset.tier] || TIER_PALETTE.S;
      this.#burst(event.clientX, event.clientY, palette);
    }, {passive: true});
    for (const event of ['quality-change','motion-change','capture-start','collection-rendered']) {
      addEventListener(event, () => this.#syncEffects());
    }
    document.addEventListener('visibilitychange', () => this.#syncEffects());
    motionPreference.addEventListener('change', () => this.#syncEffects());
    addEventListener('resize', () => this.#stopEffects(), {passive: true});
    addEventListener('capture-start', () => { if (this.#dialog?.open) this.#dialog.close(); });
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    try { localStorage.setItem(ULTRA_STORAGE_KEY, this.enabled ? '1' : '0'); } catch {}
    this.#syncEffects();
    dispatchEvent(new Event('astrava-next-effects'));
    return this.enabled;
  }

  #canPlay() {
    return this.enabled && !reducedEffects() && !document.querySelector('dialog[open], .overlay.show');
  }

  #clearHover() {
    this.#active?.classList.remove('anext-lit');
    this.#active = null;
    cancelAnimationFrame(this.#pointerFrame);
    this.#pointerFrame = 0;
  }

  #syncEffects() {
    document.body.classList.toggle('anext-ultra', this.enabled && !reducedEffects());
    this.#stopEffects();
  }

  #stopEffects() {
    this.#clearHover();
    cancelAnimationFrame(this.#effectFrame);
    this.#effectFrame = 0;
    this.#particles.length = 0;
    if (this.#canvas) this.#canvas.hidden = true;
  }

  #burst(x, y, palette) {
    if (!this.#canvas) {
      this.#canvas = document.createElement('canvas');
      this.#canvas.className = 'anext-fx-canvas';
      this.#canvas.setAttribute('aria-hidden', 'true');
      this.#canvas.setAttribute('data-html2canvas-ignore', '');
      document.body.append(this.#canvas);
    }
    const ctx = this.#canvas.getContext('2d');
    if (!ctx) return;
    if (this.#canvas.hidden || !this.#effectFrame) {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      this.#canvas.width = Math.round(innerWidth * ratio);
      this.#canvas.height = Math.round(innerHeight * ratio);
      this.#canvas.hidden = false;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const start = performance.now();
    for (let i = 0; i < 18; i++) {
      const angle = i * Math.PI / 9;
      const speed = 34 + Math.random() * 45;
      this.#particles.push({x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed,
        color:i%3 ? palette.color : palette.glow, start});
    }
    this.#particles.splice(0, Math.max(0, this.#particles.length - 72));
    if (this.#effectFrame) return;
    const draw = now => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (!this.#canPlay()) return this.#stopEffects();
      this.#particles = this.#particles.filter(particle => now - particle.start < 550);
      for (const p of this.#particles) {
        const age = Math.max(0, now - p.start) / 550;
        ctx.globalAlpha = (1-age)*.8;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x+p.vx*age, p.y+p.vy*age-age*12, 2.8*(1-age), 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.#particles.length) this.#effectFrame = requestAnimationFrame(draw);
      else this.#stopEffects();
    };
    this.#effectFrame = requestAnimationFrame(draw);
  }

  #ensureDialog() {
    if (this.#dialog) return this.#dialog;
    const dialog = document.createElement('dialog');
    dialog.className = 'anext-dialog anext-gacha-dialog';
    dialog.setAttribute('aria-labelledby', 'nextCardHeading');
    dialog.setAttribute('data-html2canvas-ignore', '');
    dialog.innerHTML = COLLECTOR_TEMPLATE;
    document.body.append(dialog);
    this.#dialog = dialog;
    const card = dialog.querySelector('[data-gacha-card]');
    dialog.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-gacha-close')) dialog.close();
      else if (btn.dataset.mode) this.#selectMode(btn.dataset.mode);
      else if (btn.dataset.setRarity) this.#setRarity(btn.dataset.setRarity);
      else if (btn.hasAttribute('data-gacha-flip')) this.#setAngle(this.#angle + 180, true);
      else if (btn.hasAttribute('data-gacha-prev')) this.#move(this.#index - 1);
      else if (btn.hasAttribute('data-gacha-next')) this.#move(this.#index + 1);
      else if (btn.hasAttribute('data-gacha-rand') && this.#cards.length > 1) {
        this.#move(this.#index + 1 + Math.floor(Math.random() * (this.#cards.length - 1)));
      }
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.#move(this.#index + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    card.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.#drag) return;
      this.#drag = {id:event.pointerId, x:event.clientX, start:this.#angle};
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove', event => {
      if (this.#drag?.id === event.pointerId && !reducedEffects()) {
        this.#setAngle(this.#drag.start + (event.clientX-this.#drag.x) * .8);
      }
    });
    const finishDrag = event => {
      if (this.#drag?.id !== event.pointerId) return;
      this.#drag = null;
      this.#setAngle(Math.round(this.#angle/180)*180, true);
    };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) card.addEventListener(event, finishDrag);
    dialog.addEventListener('close', () => { this.#drag = null; });
    this.#setRarity('diamond', false);
    return dialog;
  }

  #setAngle(angle, transition = false) {
    this.#angle = angle;
    const card = this.#dialog.querySelector('[data-gacha-card]');
    card.classList.toggle('is-flipping', transition && !reducedEffects());
    card.style.setProperty('--gry', angle+'deg');
    if (transition) {
      const back = Math.abs(Math.round(angle / 180)) % 2 === 1;
      card.querySelector('.anext-gacha-face').setAttribute('aria-hidden', String(back));
      card.querySelector('.anext-gacha-back').setAttribute('aria-hidden', String(!back));
      this.#dialog.querySelector('[data-gacha-flip]').setAttribute('aria-pressed', String(back));
    }
  }

  #setRarity(rarity, animate = true) {
    const dialog = this.#dialog;
    dialog.querySelectorAll('[data-set-rarity]').forEach(button => {
      const selected = button.dataset.setRarity === rarity;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const card = dialog.querySelector('[data-gacha-card]');
    card.dataset.rarity = rarity;
    if (!animate || reducedEffects()) return;
    const wave = card.querySelector('.anext-gacha-wave');
    wave.getAnimations().forEach(effect => effect.cancel());
    wave.animate([{transform:'translateY(110%)',opacity:.7},{transform:'translateY(-120%)',opacity:0}], {duration:560});
  }

  #selectMode(mode, start) {
    this.#mode = mode === 'album' ? 'album' : 'collection';
    this.#cards = this.#mode === 'collection' ? nextItems() :
      Array.from(document.querySelectorAll('.s-album-grid .album-frame'), frame => ({
        title: frame.querySelector('.album-title').textContent, tierId:'S',
        photo:frame.querySelector('.album-photo'),
        cropTop:frame.style.getPropertyValue('--album-top'),
        cropSize:frame.style.getPropertyValue('--album-size')
      }));
    this.#dialog.querySelectorAll('[data-mode]').forEach(button => {
      const current = button.dataset.mode === this.#mode;
      button.classList.toggle('is-active', current);
      button.setAttribute('aria-pressed', String(current));
    });
    this.#move(Math.max(0,this.#cards.findIndex(item => item.uid === start && start != null)));
  }

  #move(index) {
    const count = this.#cards.length;
    this.#index = count ? (index % count + count) % count : 0;
    this.#setAngle(0);
    const dialog = this.#dialog;
    const item = this.#cards[this.#index];
    const card = dialog.querySelector('[data-gacha-card]');
    card.querySelector('.anext-gacha-face').setAttribute('aria-hidden', 'false');
    card.querySelector('.anext-gacha-back').setAttribute('aria-hidden', 'true');
    dialog.querySelector('[data-gacha-flip]').setAttribute('aria-pressed', 'false');
    card.hidden = !item;
    dialog.querySelector('[data-gacha-flip]').disabled = !item;
    for (const key of ['prev','next','rand']) dialog.querySelector(`[data-gacha-${key}]`).disabled = count < 2;
    dialog.querySelector('[data-gacha-status]').textContent = item
      ? `${this.#index+1} из ${count} · ${item.title}`
      : 'Коллекция пуста. Добавь аниме или открой альбом.';
    if (!item) return;
    const theme = TIER_PALETTE[item.tierId];
    card.style.setProperty('--card-metal', theme?.color || '#e1cba9');
    card.classList.toggle('is-album', Boolean(item.photo));
    const art = dialog.querySelector('[data-gacha-art]');
    art.replaceChildren();
    if (item.photo) {
      const image = item.photo.cloneNode(true);
      image.removeAttribute('role');
      image.removeAttribute('aria-label');
      image.style.setProperty('--album-top', item.cropTop);
      image.style.setProperty('--album-size', item.cropSize);
      image.querySelector('img').loading = 'eager';
      art.append(image);
    } else if (item.src) {
      const image = new Image(200,300);
      image.alt = '';
      image.src = item.src;
      image.addEventListener('error', () => image.remove(), {once:true});
      art.append(image);
    }
    const label = theme?.rarity || ('Тир '+item.tierId);
    const title = dialog.querySelector('[data-gacha-title]');
    title.textContent = item.title;
    if (dialog.open && !reducedEffects()) {
      title.getAnimations().forEach(animation => animation.cancel());
      title.animate([{transform:'translateY(5px)',opacity:.55},{transform:'translateY(0)',opacity:1}],{duration:280,easing:'ease-out'});
    }
    dialog.querySelector('[data-gacha-serial]').textContent = `${String(this.#index+1).padStart(2,'0')} / ${count}`;
    dialog.querySelector('[data-gacha-rarity]').textContent = label;
    dialog.querySelector('[data-gacha-kanji]').textContent = theme?.kanji || '';
    dialog.querySelector('[data-gacha-pips]').textContent = item.date || theme?.pips || '';
    dialog.querySelector('[data-gacha-seal]').textContent = label;
  }

  openGachaShowcase(mode = 'collection', uid) {
    const dialog = this.#ensureDialog();
    this.#selectMode(mode, uid);
    nextShowDialog(dialog, dialog.querySelector('[data-gacha-close]'));
  }
}
