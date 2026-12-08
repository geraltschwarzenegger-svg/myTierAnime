/**
 * ASTRAVA · Editorial Overview Choreography & Cinematic Card Preview Motion
 * - Smooth, silky spring-stagger reveal when clicking any anime card (#preview)
 * - Dynamic ambient color-bleed glow transferred from the clicked poster to #preview
 * - Subtle pointer parallax on the preview cover artwork
 * - Staggered scroll-reveal choreography for Overview bento sections (strictly motion-safe)
 */
class AstravaPreviewCinema {
  #lastTitle = '';
  #lastShow = false;
  #lastClosedAt = 0;
  #imgFrame = 0;
  #animFrame = 0;
  #stageEl = null;
  #stageTier = 'S';
  #stageIndex = 0;
  #stageItems = [];

  init() {
    this.#initPreviewChoreography();
    this.#initOverviewReveal();
    this.#initSpecularSurfaces();
    this.#initCoverflowStage();
    addEventListener('collection-rendered', () => this.#refreshCoverflowItems());
  }

  #initPreviewChoreography() {
    const preview = document.getElementById('preview');
    if (!preview) return;
    const card = preview.querySelector('.preview-card');
    const titleEl = document.getElementById('previewTitle');
    const imgWrap = preview.querySelector('.preview-imgwrap');

    const syncPreview = () => {
      const showing = preview.classList.contains('show');
      const title = titleEl?.textContent || '';
      if (!showing) {
        if (this.#lastShow) this.#lastClosedAt = performance.now();
        this.#lastShow = false;
        this.#lastTitle = '';
        if (this.#animFrame) {
          cancelAnimationFrame(this.#animFrame);
          this.#animFrame = 0;
        }
        card?.removeAttribute('data-pv-anim');
        return;
      }
      const wasOpen = this.#lastShow || (performance.now() - this.#lastClosedAt < 180);
      const changed = !this.#lastShow || title !== this.#lastTitle;
      this.#lastShow = true;
      this.#lastTitle = title;
      if (!changed) return;

      // Sync clicked poster's dominant RGB glow + live blurred Apple-glass artwork backdrop into #preview
      const active = document.querySelector('#board .card[aria-expanded="true"]');
      const rgb = active?.style.getPropertyValue('--card-bleed-rgb')?.trim();
      if (rgb) preview.style.setProperty('--pv-bleed-rgb', rgb);
      else preview.style.removeProperty('--pv-bleed-rgb');
      const activeImg = active?.querySelector('img')?.currentSrc || preview.querySelector('.preview-imgwrap img')?.currentSrc || '';
      if (activeImg && !activeImg.startsWith('javascript:')) {
        preview.style.setProperty('--pv-art-url', `url("${activeImg.replace(/"/g, '%22')}")`);
      } else {
        preview.style.removeProperty('--pv-art-url');
      }

      // Use data-pv-anim on .preview-card (not #preview class) + rAF so zero sync reflow & zero MutationObserver loops
      if (!reducedEffects() && card) {
        const mode = wasOpen ? 'switch' : 'open';
        card.removeAttribute('data-pv-anim');
        if (this.#animFrame) cancelAnimationFrame(this.#animFrame);
        this.#animFrame = requestAnimationFrame(() => {
          this.#animFrame = 0;
          if (preview.classList.contains('show')) {
            card.setAttribute('data-pv-anim', mode);
          }
        });
      } else {
        card?.removeAttribute('data-pv-anim');
      }
    };

    const obs = new MutationObserver(syncPreview);
    obs.observe(preview, { attributes: true, attributeFilter: ['class'] });
    if (titleEl) obs.observe(titleEl, { childList: true });

    // Subtle luxury 3D parallax + live specular glare on the preview poster while hovering
    if (imgWrap) {
      imgWrap.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || reducedEffects() || preview.classList.contains('wide-cover')) return;
        const r = imgWrap.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        if (this.#imgFrame) return;
        this.#imgFrame = requestAnimationFrame(() => {
          this.#imgFrame = 0;
          imgWrap.style.setProperty('--pv-px', (nx * -7).toFixed(2) + 'px');
          imgWrap.style.setProperty('--pv-py', (ny * -6).toFixed(2) + 'px');
          imgWrap.style.setProperty('--pv-gx', (((nx + 1) * 50)).toFixed(1) + '%');
          imgWrap.style.setProperty('--pv-gy', (((ny + 1) * 50)).toFixed(1) + '%');
          imgWrap.classList.add('is-pv-lit');
        });
      }, { passive: true });
      imgWrap.addEventListener('pointerleave', () => {
        imgWrap.style.setProperty('--pv-px', '0px');
        imgWrap.style.setProperty('--pv-py', '0px');
        imgWrap.classList.remove('is-pv-lit');
      }, { passive: true });
    }
  }

  /* ── Interactive 3D Coverflow Stage ("✦ 3D-Витрина шедевров", Codrops/Apple/Awwwards style) ── */
  #initCoverflowStage() {
    const board = document.getElementById('board');
    if (!board || document.getElementById('anextStage3D')) return;

    const section = document.createElement('section');
    section.id = 'anextStage3D';
    section.className = 'anext-cf-stage';
    section.setAttribute('data-html2canvas-ignore', '');
    section.setAttribute('aria-label', '3D-Витрина коллекции');
    section.innerHTML = `
      <div class="anext-cf-backdrop" data-cf-bg aria-hidden="true"></div>
      <div class="anext-cf-gridline" aria-hidden="true"></div>
      <header class="anext-cf-head">
        <div class="anext-cf-brand">
          <span class="anext-cf-kicker">✦ 3D-ВИТРИНА КОЛЛЕКЦИИ · HALL OF FAME</span>
          <h3 class="anext-cf-heading" data-cf-title>Загрузка витрины…</h3>
        </div>
        <div class="anext-cf-tabs" role="tablist" aria-label="Выбор тира на 3D-сцене">
          <button type="button" class="anext-cf-tab" data-cf-tier="S" aria-pressed="true">S · Шедевры</button>
          <button type="button" class="anext-cf-tab" data-cf-tier="A" aria-pressed="false">A · Идеал</button>
          <button type="button" class="anext-cf-tab" data-cf-tier="B" aria-pressed="false">B · Основа</button>
          <button type="button" class="anext-cf-tab" data-cf-tier="C" aria-pressed="false">C · Достойные</button>
        </div>
      </header>
      <div class="anext-cf-viewport" data-cf-viewport>
        <button type="button" class="anext-cf-arrow is-prev" data-cf-prev aria-label="Предыдущее аниме">‹</button>
        <div class="anext-cf-track" data-cf-track></div>
        <button type="button" class="anext-cf-arrow is-next" data-cf-next aria-label="Следующее аниме">›</button>
      </div>
      <footer class="anext-cf-foot">
        <div class="anext-cf-meta">
          <span class="anext-cf-badge" data-cf-badge>S-TIER · #1</span>
          <span class="anext-cf-date" data-cf-date></span>
          <span class="anext-cf-counter" data-cf-counter>1 / 18</span>
        </div>
        <div class="anext-cf-actions">
          <button type="button" class="anext-cf-cta is-primary" data-cf-open3d>◈ Крутить в 3D</button>
          <button type="button" class="anext-cf-cta" data-cf-openpreview>Подробнее ↗</button>
        </div>
      </footer>
    `;

    board.parentNode.insertBefore(section, board);
    this.#stageEl = section;

    section.querySelectorAll('[data-cf-tier]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.#stageTier = btn.dataset.cfTier || 'S';
        this.#stageIndex = 0;
        this.#refreshCoverflowItems();
      });
    });
    section.querySelector('[data-cf-prev]').addEventListener('click', () => this.#stepCoverflow(-1));
    section.querySelector('[data-cf-next]').addEventListener('click', () => this.#stepCoverflow(1));
    section.querySelector('[data-cf-open3d]').addEventListener('click', () => {
      const item = this.#stageItems[this.#stageIndex];
      if (!item) return;
      window.AstravaNext?.ultra?.openGachaShowcase?.('collection', Number(item.uid));
    });
    section.querySelector('[data-cf-openpreview]').addEventListener('click', () => {
      const item = this.#stageItems[this.#stageIndex];
      if (!item) return;
      const card = document.querySelector(`#board .card[data-uid="${item.uid}"]`);
      card?.click();
    });

    // Touch swipe & horizontal wheel glide inside 3D viewport
    let swipeX = 0;
    const vp = section.querySelector('[data-cf-viewport]');
    vp.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') swipeX = e.clientX;
    }, { passive: true });
    vp.addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch' || !swipeX) return;
      const dx = e.clientX - swipeX;
      swipeX = 0;
      if (Math.abs(dx) > 36) this.#stepCoverflow(dx < 0 ? 1 : -1);
    }, { passive: true });

    this.#refreshCoverflowItems();
  }

  #stepCoverflow(delta) {
    if (!this.#stageItems.length) return;
    this.#stageIndex = (this.#stageIndex + delta + this.#stageItems.length) % this.#stageItems.length;
    this.#renderCoverflow();
  }

  #refreshCoverflowItems() {
    if (!this.#stageEl) return;
    const tierEl = document.querySelector(`#board .tier[data-tier="${this.#stageTier}"]`);
    const cards = [...(tierEl ? tierEl.querySelectorAll('.card[data-uid]') : document.querySelectorAll('#board .card[data-uid]'))];
    this.#stageItems = cards.map((card, i) => {
      const img = card.querySelector('img');
      return {
        uid: card.dataset.uid,
        rank: i + 1,
        tier: card.closest('.tier')?.dataset.tier || this.#stageTier,
        title: card.querySelector('.nm b, .nm')?.childNodes?.[0]?.textContent?.trim() || card.getAttribute('aria-label') || 'Аниме',
        date: card.querySelector('.nm .date')?.textContent?.trim() || '',
        src: img?.currentSrc || img?.getAttribute('src') || '',
        rgb: card.style.getPropertyValue('--card-bleed-rgb')?.trim() || ''
      };
    });
    if (this.#stageIndex >= this.#stageItems.length) this.#stageIndex = 0;
    this.#stageEl.querySelectorAll('[data-cf-tier]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cfTier === this.#stageTier));
    });
    this.#stageEl.dataset.cfTier = this.#stageTier;
    this.#renderCoverflow();
  }

  #renderCoverflow() {
    if (!this.#stageEl) return;
    const track = this.#stageEl.querySelector('[data-cf-track]');
    const total = this.#stageItems.length;
    if (!total) {
      this.#stageEl.hidden = true;
      return;
    }
    this.#stageEl.hidden = false;
    const active = this.#stageItems[this.#stageIndex];

    // Update ambient blurred backdrop & metadata bar
    const bgEl = this.#stageEl.querySelector('[data-cf-bg]');
    if (active.src && !active.src.startsWith('javascript:')) {
      bgEl.style.backgroundImage = `url("${active.src.replace(/"/g, '%22')}")`;
    }
    if (active.rgb) this.#stageEl.style.setProperty('--cf-rgb', active.rgb);
    else this.#stageEl.style.removeProperty('--cf-rgb');

    this.#stageEl.querySelector('[data-cf-title]').textContent = active.title;
    this.#stageEl.querySelector('[data-cf-badge]').textContent = `${active.tier}-TIER · № ${active.rank}`;
    this.#stageEl.querySelector('[data-cf-date]').textContent = active.date || 'В коллекции';
    this.#stageEl.querySelector('[data-cf-counter]').textContent = `${this.#stageIndex + 1} / ${total}`;

    // Render 5 visible 3D slots (-2, -1, 0, +1, +2) with smooth wrap-around
    const slots = [];
    const span = Math.min(2, Math.floor((total - 1) / 2));
    for (let offset = -span; offset <= span; offset++) {
      const idx = (this.#stageIndex + offset + total) % total;
      slots.push({ offset, idx, item: this.#stageItems[idx] });
    }

    track.replaceChildren();
    for (const { offset, idx, item } of slots) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anext-cf-card' + (offset === 0 ? ' is-center' : '');
      btn.dataset.offset = String(offset);
      btn.setAttribute('aria-label', `${item.title} (${item.tier}-тир, место ${item.rank})`);

      const media = document.createElement('div');
      media.className = 'anext-cf-media';
      const img = document.createElement('img');
      if (item.src && !item.src.startsWith('javascript:')) img.src = item.src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      const holo = document.createElement('span');
      holo.className = 'anext-cf-holo';
      holo.setAttribute('aria-hidden', 'true');
      const rank = document.createElement('span');
      rank.className = 'anext-cf-rank';
      rank.textContent = `#${item.rank}`;
      const cap = document.createElement('span');
      cap.className = 'anext-cf-cap';
      cap.textContent = item.title;
      media.append(img, holo, rank, cap);

      const reflect = document.createElement('span');
      reflect.className = 'anext-cf-reflect';
      reflect.setAttribute('aria-hidden', 'true');
      if (item.src && !item.src.startsWith('javascript:')) {
        reflect.style.backgroundImage = `url("${item.src.replace(/"/g, '%22')}")`;
      }
      btn.append(media, reflect);

      btn.addEventListener('click', () => {
        if (offset === 0) {
          document.querySelector(`#board .card[data-uid="${item.uid}"]`)?.click();
        } else {
          this.#stageIndex = idx;
          this.#renderCoverflow();
        }
      });
      track.appendChild(btn);
    }
  }

  #initOverviewReveal() {
    const targets = document.querySelectorAll(
      '.as-overview-stats .stat, .as-dashboard .watchtime-summary, .as-dashboard .recent-section, .visit-journal, .impressions'
    );
    if (!targets.length) return;
    if (reducedEffects() || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('anext-inview'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('anext-inview');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    targets.forEach((el, idx) => {
      el.classList.add('anext-reveal-ready');
      el.style.setProperty('--reveal-delay', `${Math.min(idx * 55, 220)}ms`);
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.96) el.classList.add('anext-inview');
      else io.observe(el);
    });
  }

  /* Codrops / Linear / Raycast dynamic pointer-tracked specular surface lighting (0% CPU at rest) */
  #initSpecularSurfaces() {
    let activeEl = null;
    let spotFrame = 0;
    let lastEv = null;
    const selector = '.as-overview-stats .stat, .as-dashboard .watchtime-summary, .as-dashboard .recent-section, .tier .badge';
    document.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !finePointer.matches || reducedEffects()) return;
      const el = e.target.closest?.(selector);
      if (activeEl && activeEl !== el) {
        activeEl.classList.remove('is-spot-lit');
        activeEl = null;
      }
      if (!el) return;
      activeEl = el;
      lastEv = e;
      if (spotFrame) return;
      spotFrame = requestAnimationFrame(() => {
        spotFrame = 0;
        if (!activeEl?.isConnected || !lastEv || reducedEffects()) return;
        const r = activeEl.getBoundingClientRect();
        if (!r.width || !r.height) return;
        activeEl.style.setProperty('--spot-x', (lastEv.clientX - r.left).toFixed(1) + 'px');
        activeEl.style.setProperty('--spot-y', (lastEv.clientY - r.top).toFixed(1) + 'px');
        activeEl.classList.add('is-spot-lit');
      });
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      if (activeEl && !(e.relatedTarget instanceof Node && activeEl.contains(e.relatedTarget))) {
        activeEl.classList.remove('is-spot-lit');
        activeEl = null;
      }
    }, { passive: true });
  }
}
