/**
 * ASTRAVA · Interactive 3D Foil Booster Pack Opening ("Вскрытие 3D-бустера")
 * Inspired by tactile TCG foil unboxings:
 * - Sculpted 3D metallic wrapper reacting to cursor & gyroscope
 * - Interactive drag-to-tear glowing plasma seam with procedural Web Audio crinkle & riser
 * - Rarity supernova burst + 3-card 3D curved fan deal + individual 3D card flip
 * - Syncs unlocked cards directly with keepsake collection storage
 */
class AstravaBooster3D {
  #dialog;
  #pack;
  #seam;
  #fan;
  #flash;
  #hint;
  #ripBtn;
  #flipAllBtn;
  #againBtn;
  #pulls = [];
  #opened = false;
  #tear = 0;
  #drag = null;
  #ultra;
  #audio;

  constructor({ ultra, audio }) {
    this.#ultra = ultra;
    this.#audio = audio;
  }

  #storagePrefix() {
    return (typeof LS_KEY === 'string' ? LS_KEY : 'anime-tierlist-v2') + ':keepsake:';
  }

  #pool() {
    const scope = typeof readOnly !== 'undefined' && readOnly ? 'published' : 'personal';
    const prefix = this.#storagePrefix() + scope + ':';
    const entries = [];
    if (typeof state === 'object' && Array.isArray(state?.tiers)) {
      for (const tier of state.tiers) {
        for (const item of tier.items || []) {
          const watched = typeof watchedAnime === 'function' ? watchedAnime(item) : true;
          const rxKey = typeof personalReactionKey === 'function'
            ? personalReactionKey(item)
            : JSON.stringify([item.uid, item.name]);
          const storageKey = prefix + rxKey;
          let collected = false;
          try { collected = localStorage.getItem(storageKey) === '1'; } catch {}
          entries.push({
            uid: item.uid,
            title: item.name,
            tierId: tier.id,
            src: typeof itemCover === 'function' ? itemCover(item) : (item.cover || ''),
            watched,
            collected,
            storageKey
          });
        }
      }
    }
    return entries;
  }

  #drawThree() {
    const all = this.#pool();
    const uncollected = all.filter(c => c.watched && !c.collected);
    const source = uncollected.length >= 3
      ? [...uncollected]
      : all.length >= 3
        ? [...uncollected, ...all.filter(c => !uncollected.includes(c))]
        : [...all];
    const picked = [];
    const pool = [...source];
    while (pool.length && picked.length < 3) {
      const idx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
  }

  #ensure() {
    if (this.#dialog) return this.#dialog;
    const dialog = document.createElement('dialog');
    dialog.className = 'anext-dialog anext-booster-dialog';
    dialog.setAttribute('aria-labelledby', 'anextBoosterTitle');
    dialog.setAttribute('data-html2canvas-ignore', '');
    dialog.innerHTML = `
      <div class="anext-booster-shell">
        <header class="anext-helix-head">
          <div>
            <span class="anext-kicker">ASTRAVA · COLLECTOR RITUAL</span>
            <h2 class="anext-title" id="anextBoosterTitle">3D-Бустер воспоминаний</h2>
          </div>
          <button type="button" class="anext-close" data-booster-close aria-label="Закрыть 3D-бустер">✕</button>
        </header>
        <div class="anext-booster-stage">
          <div class="anext-booster-flash" data-booster-flash aria-hidden="true"></div>
          <div class="anext-pack-3d" data-booster-pack>
            <div class="anext-pack-cap" aria-hidden="true"></div>
            <div class="anext-pack-seam" data-booster-seam role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Проведи вправо, чтобы сорвать пломбу бустера">
              <div class="anext-pack-seam-line"><div class="anext-pack-seam-plasma"></div></div>
              <div class="anext-pack-seam-knob">✂</div>
            </div>
            <div class="anext-pack-body">
              <div class="anext-pack-holo" aria-hidden="true"></div>
              <span class="anext-pack-sub">EXOVANCE FOIL EDITION</span>
              <div class="anext-pack-crest" aria-hidden="true">✦</div>
              <div class="anext-pack-brand">
                <span>THE ASTRAL CHAPTER</span>
                <strong>ASTRAVA</strong>
              </div>
              <span class="anext-pack-sub">3 КОЛЛЕКЦИОННЫЕ КАРТЫ</span>
            </div>
          </div>
          <div class="anext-booster-fan" data-booster-fan hidden></div>
        </div>
        <footer class="anext-booster-foot">
          <p class="anext-booster-hint" data-booster-hint role="status">Потяни золотую линию среза вправо или нажми «Вскрыть пакет».</p>
          <div class="anext-booster-actions">
            <button type="button" class="anext-btn-primary" data-booster-rip>⚡ Вскрыть пакет</button>
            <button type="button" class="anext-pill" data-booster-flipall hidden>↻ Перевернуть все</button>
            <button type="button" class="anext-pill" data-booster-again hidden>✦ Новый бустер</button>
          </div>
        </footer>
      </div>`;
    document.body.appendChild(dialog);

    this.#dialog = dialog;
    this.#pack = dialog.querySelector('[data-booster-pack]');
    this.#seam = dialog.querySelector('[data-booster-seam]');
    this.#fan = dialog.querySelector('[data-booster-fan]');
    this.#flash = dialog.querySelector('[data-booster-flash]');
    this.#hint = dialog.querySelector('[data-booster-hint]');
    this.#ripBtn = dialog.querySelector('[data-booster-rip]');
    this.#flipAllBtn = dialog.querySelector('[data-booster-flipall]');
    this.#againBtn = dialog.querySelector('[data-booster-again]');

    dialog.querySelector('[data-booster-close]').onclick = () => dialog.close();
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

    const stage = dialog.querySelector('.anext-booster-stage');
    stage.addEventListener('pointermove', e => {
      if (this.#opened || reducedEffects() || e.pointerType === 'touch') return;
      const r = this.#pack.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      this.#pack.style.setProperty('--pry', (nx * 16).toFixed(2) + 'deg');
      this.#pack.style.setProperty('--prx', (-ny * 13).toFixed(2) + 'deg');
      this.#pack.style.setProperty('--pgx', (50 + nx * 36).toFixed(1) + '%');
      this.#pack.style.setProperty('--pgy', (45 + ny * 36).toFixed(1) + '%');
    }, { passive: true });
    stage.addEventListener('pointerleave', () => {
      if (this.#opened) return;
      this.#pack.style.setProperty('--pry', '0deg');
      this.#pack.style.setProperty('--prx', '0deg');
    }, { passive: true });

    // Tactile Drag-to-Tear interaction
    this.#seam.addEventListener('pointerdown', e => {
      if (this.#opened || e.button !== 0) return;
      const rect = this.#seam.getBoundingClientRect();
      this.#drag = { id: e.pointerId, left: rect.left, width: Math.max(80, rect.width), lastTick: 0 };
      this.#seam.setPointerCapture(e.pointerId);
    });
    this.#seam.addEventListener('pointermove', e => {
      if (!this.#drag || this.#drag.id !== e.pointerId || this.#opened) return;
      const prog = Math.max(0, Math.min(1, (e.clientX - this.#drag.left) / this.#drag.width));
      this.#setTear(prog);
      if (prog - this.#drag.lastTick >= 0.14) {
        this.#drag.lastTick = prog;
        this.#audio?.playFoley?.('packTear', prog);
      }
      if (prog >= 0.88) {
        this.#drag = null;
        this.#completeRip();
      }
    });
    const cancelDrag = e => {
      if (!this.#drag || this.#drag.id !== e.pointerId) return;
      this.#drag = null;
      if (!this.#opened && this.#tear < 0.88) this.#setTear(0);
    };
    this.#seam.addEventListener('pointerup', cancelDrag);
    this.#seam.addEventListener('pointercancel', cancelDrag);
    this.#seam.addEventListener('keydown', e => {
      if (this.#opened) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.#completeRip();
      }
    });

    this.#ripBtn.onclick = () => this.#completeRip();
    this.#flipAllBtn.onclick = () => this.#revealAll();
    this.#againBtn.onclick = () => this.#resetPack();

    return dialog;
  }

  #setTear(val) {
    this.#tear = val;
    this.#pack.style.setProperty('--tear', val.toFixed(3));
    this.#seam.setAttribute('aria-valuenow', String(Math.round(val * 100)));
  }

  #resetPack() {
    this.#opened = false;
    this.#drag = null;
    this.#pulls = this.#drawThree();
    this.#pack.hidden = false;
    this.#pack.classList.remove('is-opened');
    this.#setTear(0);
    this.#fan.hidden = true;
    this.#fan.replaceChildren();
    this.#flash.classList.remove('is-firing');
    this.#ripBtn.hidden = false;
    this.#flipAllBtn.hidden = true;
    this.#againBtn.hidden = true;
    this.#hint.textContent = this.#pulls.length
      ? 'Потяни золотую линию среза вправо или нажми «Вскрыть пакет».'
      : 'В коллекции пока нет тайтлов для бустера.';
    this.#ripBtn.disabled = !this.#pulls.length;
  }

  #completeRip() {
    if (this.#opened || !this.#pulls.length) return;
    this.#opened = true;
    this.#setTear(1);
    this.#pack.classList.add('is-opened');
    this.#ripBtn.hidden = true;

    // Persist unlocked cards into keepsake storage
    for (const card of this.#pulls) {
      if (card.watched && card.storageKey) {
        try { localStorage.setItem(card.storageKey, '1'); } catch {}
      }
    }

    const bestTier = this.#pulls.some(c => c.tierId === 'S') ? 'S'
      : this.#pulls.some(c => c.tierId === 'A') ? 'A'
      : this.#pulls[0]?.tierId || 'B';
    const burstPalette = TIER_PALETTE[bestTier] || TIER_PALETTE.S;
    this.#flash.style.setProperty('--burst-color', burstPalette.color);
    if (!reducedEffects()) {
      this.#flash.classList.remove('is-firing');
      void this.#flash.offsetWidth;
      this.#flash.classList.add('is-firing');
    }
    this.#audio?.playFoley?.('packBurst', bestTier === 'S' ? 1 : 0.65);

    const angles = [-7, 0, 7];
    const arcs = [10, -6, 10];
    this.#fan.replaceChildren(...this.#pulls.map((card, i) => {
      const pal = TIER_PALETTE[card.tierId] || TIER_PALETTE.A;
      const slot = document.createElement('div');
      slot.className = 'anext-pull-slot';
      slot.style.setProperty('--pull-i', String(i));
      slot.style.setProperty('--pull-rot', String(angles[i] || 0));
      slot.style.setProperty('--pull-arc', String(arcs[i] || 0));
      slot.style.setProperty('--pull-color', pal.color);
      slot.innerHTML = `
        <div class="anext-pull-inner" role="button" tabindex="0" aria-label="Перевернуть карту ${card.title}">
          <div class="anext-pull-face anext-pull-back">
            <div class="anext-pull-back-seal"><b>✦</b><span>ASTRAVA · ${card.tierId}</span></div>
          </div>
          <div class="anext-pull-face anext-pull-front">
            ${card.src ? `<img src="${card.src}" alt="" decoding="async">` : ''}
            <div class="anext-pull-meta">
              <span class="anext-pull-tier">${pal.rarity}</span>
              <div class="anext-pull-title"></div>
            </div>
          </div>
        </div>`;
      slot.querySelector('.anext-pull-title').textContent = card.title;
      const inner = slot.querySelector('.anext-pull-inner');
      const interact = () => {
        if (!slot.classList.contains('is-revealed')) {
          slot.classList.add('is-revealed');
          this.#audio?.playFoley?.('cardFlip', card.tierId === 'S' ? 1 : 0.5);
          this.#syncRevealState();
        } else {
          this.#dialog.close();
          this.#ultra.openGachaShowcase('collection', card.uid);
        }
      };
      inner.addEventListener('click', interact);
      inner.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); interact(); }
      });
      return slot;
    }));

    setTimeout(() => {
      if (!this.#opened) return;
      this.#pack.hidden = true;
      this.#fan.hidden = false;
      this.#flipAllBtn.hidden = false;
      this.#againBtn.hidden = false;
      this.#hint.textContent = 'Нажми на каждую карту, чтобы перевернуть, и ещё раз — чтобы рассмотреть на 3D-подиуме!';
      if (reducedEffects()) this.#revealAll();
    }, reducedEffects() ? 40 : 340);
  }

  #revealAll() {
    this.#fan.querySelectorAll('.anext-pull-slot:not(.is-revealed)').forEach((slot, idx) => {
      setTimeout(() => {
        slot.classList.add('is-revealed');
        this.#audio?.playFoley?.('cardFlip', 0.6);
        this.#syncRevealState();
      }, reducedEffects() ? 0 : idx * 110);
    });
  }

  #syncRevealState() {
    const remaining = this.#fan.querySelectorAll('.anext-pull-slot:not(.is-revealed)').length;
    this.#flipAllBtn.hidden = remaining === 0;
    if (remaining === 0) {
      this.#hint.textContent = 'Все карты открыты! Нажми на любую карту, чтобы открыть её в полном 3D-подиуме.';
    }
  }

  open() {
    const dialog = this.#ensure();
    this.#resetPack();
    nextShowDialog(dialog, dialog.querySelector('[data-booster-close]'));
  }
}
