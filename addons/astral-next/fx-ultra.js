const TIER_PALETTE = {
  S: { color: '#ffbe4d', glow: '#ff6a2b', rarity: 'АБСОЛЮТНАЯ · S', pips: '✦✦✦✦✦✦✦✦', kanji: '神話・極上' },
  A: { color: '#4ef2ea', glow: '#5e9bff', rarity: 'МИФИЧЕСКАЯ · A', pips: '✦✦✦✦✦✦✧✧', kanji: '伝説・蒼穹' },
  B: { color: '#c49bff', glow: '#8e5bff', rarity: 'ЭПИЧЕСКАЯ · B', pips: '✦✦✦✦✧✧✧✧', kanji: '紫電・星屑' },
  C: { color: '#7ee6ab', glow: '#34b875', rarity: 'РЕДКАЯ · C', pips: '✦✦✦✧✧✧✧✧', kanji: '翠玉・記憶' }
};

const COLLECTOR_RIM = `
  <div class="anext-gacha-bezel" aria-hidden="true"><span class="anext-gacha-wave"></span></div>
  <div class="anext-gacha-gems" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
`;

const COLLECTOR_TEMPLATE = `
        <div class="anext-helix-shell">
          <header class="anext-helix-head">
            <h2 class="anext-title" id="nextCardHeading">Коллекционная 3D-карта</h2>
            <button type="button" class="anext-close" data-gacha-close aria-label="Закрыть">✕</button>
          </header>
          <div class="anext-gacha-mode" data-gacha-mode>
            <button type="button" class="anext-pill is-active" data-mode="collection">Коллекция</button>
            <button type="button" class="anext-pill" data-mode="album">Альбом шедевров · S</button>
          </div>
          <p class="anext-gacha-status" data-gacha-status role="status"></p>
          <div class="anext-gacha-stage">
            <div class="anext-gacha-floor"></div>
            <div class="anext-gacha-motion">
              <div class="anext-gacha-card" data-gacha-card data-rarity="diamond">
              <div class="anext-gacha-face anext-gacha-front">
                <div class="anext-gacha-art" data-gacha-art></div>
                ${COLLECTOR_RIM}
                <div class="anext-gacha-frame">
                  <div class="anext-gacha-kanji" aria-hidden="true" data-gacha-kanji>神話・極上</div>
                  <div class="anext-gacha-top">
                    <span class="anext-gacha-serial" data-gacha-serial></span>
                    <span class="anext-gacha-rarity" data-gacha-rarity>АБСОЛЮТНАЯ · S</span>
                  </div>
                  <div class="anext-gacha-bottom">
                    <h3 class="anext-gacha-title" data-gacha-title>ASTRAVA</h3>
                    <div class="anext-gacha-footer">
                      <span class="anext-gacha-credit" translate="no">made in Exovance</span>
                      <span class="anext-gacha-pips" data-gacha-pips></span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="anext-gacha-face anext-gacha-back">
                ${COLLECTOR_RIM}
                <span class="anext-gacha-edition" data-gacha-back-serial></span>
                <div class="anext-gacha-back-inner">
                  <div class="anext-gacha-orbit" aria-hidden="true">
                    <i></i><i></i><i></i><b></b>
                  </div>
                  <p class="anext-gacha-back-made" translate="no">made in <strong>Exovance</strong></p>
                </div>
                <span class="anext-gacha-back-tier" data-gacha-seal></span>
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
            <button type="button" class="anext-pill" data-gacha-next aria-label="Следующая карта">→</button>
            <button type="button" class="anext-pill" data-gacha-motion aria-pressed="true" aria-describedby="nextCardMotionNote">Движение</button>
            <button type="button" class="anext-pill is-active" data-gacha-rand>✦ Случайная</button>
          </div>
          <p id="nextCardMotionNote" class="anext-gacha-motion-note" hidden></p>
        </div>
      `;

const collectorGraphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;

// The archive's staggered letters, with intact words and grapheme clusters.
function renderCollectorLettering(target, text) {
  const content = document.createDocumentFragment();
  let index = 0;
  for (const word of text.split(/(\s+)/u)) {
    if (!word) continue;
    if (/^\s+$/u.test(word)) {
      content.append(word);
      continue;
    }
    const group = document.createElement('span');
    group.className = 'anext-word';
    const letters = collectorGraphemes ? Array.from(collectorGraphemes.segment(word), part => part.segment) : Array.from(word);
    for (const value of letters) {
      const letter = document.createElement('span');
      letter.className = 'anext-char';
      letter.style.setProperty('--letter-delay', `${index++ % 27 * 95}ms`);
      letter.textContent = value;
      group.append(letter);
    }
    content.append(group);
  }
  target.replaceChildren(content);
}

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
  #cardMotion = true;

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
    const brand = dialog.querySelector('.anext-gacha-back-made strong');
    renderCollectorLettering(brand, brand.textContent);
    document.body.append(dialog);
    this.#dialog = dialog;
    const card = dialog.querySelector('[data-gacha-card]');
    const stage = dialog.querySelector('.anext-gacha-stage');
    let tiltFrame = 0, pointer;
    const resetTilt = () => {
      cancelAnimationFrame(tiltFrame);
      tiltFrame = 0;
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
      card.style.removeProperty('--foil-aim');
      card.style.removeProperty('--foil-height');
      card.classList.remove('is-rim-lit');
      card.style.removeProperty('--art-x');
      card.style.removeProperty('--art-y');
    };
    const syncMotion = () => {
      this.#syncCardMotion();
      if (!dialog.classList.contains('is-living')) resetTilt();
    };
    for (const event of ['motion-change', 'quality-change']) addEventListener(event, syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    motionPreference.addEventListener('change', syncMotion);
    stage.addEventListener('pointermove', event => {
      if (!finePointer.matches || event.pointerType === 'touch' || this.#drag ||
          !dialog.classList.contains('is-living') || !card.matches(':hover')) return;
      pointer = event;
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = 0;
        const rect = card.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, 2 * (pointer.clientX - rect.left) / rect.width - 1));
        const y = Math.max(-1, Math.min(1, 2 * (pointer.clientY - rect.top) / rect.height - 1));
        card.style.setProperty('--tilt-x', (-y * 7).toFixed(2) + 'deg');
        card.style.setProperty('--tilt-y', (x * 9).toFixed(2) + 'deg');
        card.style.setProperty('--foil-aim', (50 + x * 49).toFixed(1) + '%');
        card.style.setProperty('--foil-height', (50 + y * 49).toFixed(1) + '%');
        card.classList.add('is-rim-lit');
        card.style.setProperty('--art-x', (x * 1.25).toFixed(1) + 'px');
        card.style.setProperty('--art-y', (y * 1.25).toFixed(1) + 'px');
      });
    }, {passive:true});
    card.addEventListener('pointerleave', resetTilt);
    dialog.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-gacha-close')) dialog.close();
      else if (btn.dataset.mode) this.#selectMode(btn.dataset.mode);
      else if (btn.dataset.setRarity) this.#setRarity(btn.dataset.setRarity);
      else if (btn.hasAttribute('data-gacha-flip')) {
        resetTilt();
        this.#setAngle(this.#angle + 180, true);
      } else if (btn.hasAttribute('data-gacha-motion')) {
        this.#cardMotion = !this.#cardMotion;
        syncMotion();
      } else if (btn.hasAttribute('data-gacha-prev')) this.#move(this.#index - 1);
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
      this.#drag = {id:event.pointerId, x:event.clientX, start:this.#angle, moved:false};
      card.classList.add('is-dragging');
      resetTilt();
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove', event => {
      const drag = this.#drag;
      if (drag?.id !== event.pointerId) return;
      const delta = event.clientX - drag.x;
      drag.moved ||= Math.abs(delta) > 6;
      if (drag.moved && dialog.classList.contains('is-living')) this.#setAngle(drag.start + delta * .8);
    });
    const finishDrag = event => {
      const drag = this.#drag;
      if (drag?.id !== event.pointerId) return;
      this.#drag = null;
      card.classList.remove('is-dragging');
      const angle = event.type !== 'pointerup' ? drag.start :
        drag.moved ? Math.round(this.#angle / 180) * 180 : drag.start + 180;
      this.#setAngle(angle, true);
    };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) card.addEventListener(event, finishDrag);
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      this.#drag = null;
      card.classList.remove('is-dragging');
      resetTilt();
      syncMotion();
    });
    this.#setRarity('diamond', false);
    return dialog;
  }

  #cardMotionAllowed() {
    return !document.hidden && !reduceMotion &&
      !document.body.matches('.exporting, [data-quality="lite"]');
  }

  #syncCardMotion() {
    const dialog = this.#dialog;
    const blocked = !this.#cardMotionAllowed();
    const active = dialog.open && !blocked && this.#cardMotion && this.#cards.length > 0;
    dialog.classList.toggle('is-living', active);
    const control = dialog.querySelector('[data-gacha-motion]');
    control.disabled = blocked || !this.#cards.length;
    control.setAttribute('aria-pressed', String(active));
    const note = dialog.querySelector('#nextCardMotionNote');
    let reason = '';
    if (reduceMotion) {
      reason = motionChoice === 'auto'
        ? 'В режиме «Авто» учтена системная настройка уменьшения движения.'
        : 'В панели «Эффекты» выбран режим «Без движения».';
    } else if (document.body.dataset.quality === 'lite') {
      reason = 'Для анимации выбери «Авто» или «Детали» в настройках качества.';
    }
    note.textContent = reason;
    note.hidden = !reason;
  }

  #setAngle(angle, transition = false) {
    this.#angle = angle;
    const card = this.#dialog.querySelector('[data-gacha-card]');
    card.classList.toggle('is-flipping', transition && this.#dialog.classList.contains('is-living'));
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
    if (!animate || !dialog.classList.contains('is-living')) return;
    const side = card.querySelector('.anext-gacha-face[aria-hidden="false"]');
    const wave = side?.querySelector('.anext-gacha-wave');
    if (!wave) return;
    wave.getAnimations().forEach(effect => effect.cancel());
    wave.animate([
      {transform:'translateY(80%)',opacity:0},
      {opacity:.95,offset:.4},
      {transform:'translateY(-80%)',opacity:0},
    ],{duration:680,easing:'cubic-bezier(.22,1,.36,1)'});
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
    this.#syncCardMotion();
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
      image.draggable = false;
      image.decoding = 'async';
      image.src = item.src;
      image.addEventListener('error', () => image.remove(), {once:true});
      art.append(image);
    }
    const label = theme?.rarity || ('Тир '+item.tierId);
    const title = dialog.querySelector('[data-gacha-title]');
    title.setAttribute('aria-label', item.title);
    renderCollectorLettering(title, item.title);
    const serial = `${String(this.#index+1).padStart(2,'0')} / ${count}`;
    dialog.querySelector('[data-gacha-serial]').textContent = serial;
    dialog.querySelector('[data-gacha-back-serial]').textContent = serial;
    dialog.querySelector('[data-gacha-rarity]').textContent = label;
    dialog.querySelector('[data-gacha-kanji]').textContent = theme?.kanji || '';
    dialog.querySelector('[data-gacha-pips]').textContent = item.date || theme?.pips || '';
    dialog.querySelector('[data-gacha-seal]').textContent = label;
  }

  openGachaShowcase(mode = 'collection', uid) {
    const dialog = this.#ensureDialog();
    this.#selectMode(mode, uid);
    nextShowDialog(dialog, dialog.querySelector('[data-gacha-close]'));
    this.#syncCardMotion();
  }
}
