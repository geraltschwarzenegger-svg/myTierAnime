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

  init() {
    this.#initPreviewChoreography();
    this.#initOverviewReveal();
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

      // Sync clicked poster's dominant RGB glow into #preview
      const active = document.querySelector('#board .card[aria-expanded="true"]');
      const rgb = active?.style.getPropertyValue('--card-bleed-rgb')?.trim();
      if (rgb) preview.style.setProperty('--pv-bleed-rgb', rgb);
      else preview.style.removeProperty('--pv-bleed-rgb');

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

    // Subtle luxury 3D parallax on the preview poster while hovering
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
        });
      }, { passive: true });
      imgWrap.addEventListener('pointerleave', () => {
        imgWrap.style.setProperty('--pv-px', '0px');
        imgWrap.style.setProperty('--pv-py', '0px');
      }, { passive: true });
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
}
