/**
 * ASTRAVA · Premium 3D Tier Letters & Orbital Crests (S / A / B / C)
 * Non-destructive layer: preserves all original Studio emblems & classic letters.
 * Styles: 'imperial' (default), 'hologram', 'neon', 'classic'.
 */
const LETTER_STYLE_KEY = 'astrava.next.letter-style.v1';
const LETTER_STYLES = {
  imperial: '✦ Королевский 3D',
  hologram: '◈ Голограмма',
  neon: '✧ Неон-хрусталь',
  classic: 'Оригинал'
};

class AstravaTierCrests {
  style = 'imperial';

  init() {
    try {
      const saved = localStorage.getItem(LETTER_STYLE_KEY);
      if (saved && Object.hasOwn(LETTER_STYLES, saved)) this.style = saved;
    } catch {}
    this.setStyle(this.style, false);
    this.#mountAll();
    addEventListener('collection-rendered', () => this.#mountAll());
  }

  getStyles() {
    return Object.entries(LETTER_STYLES);
  }

  setStyle(nextStyle, persist = true) {
    const valid = Object.hasOwn(LETTER_STYLES, nextStyle) ? nextStyle : 'imperial';
    this.style = valid;
    document.body.dataset.letterStyle = valid;
    if (persist) {
      try { localStorage.setItem(LETTER_STYLE_KEY, valid); } catch {}
    }
    this.#mountAll();
    dispatchEvent(new CustomEvent('astrava-letter-style-change', { detail: { style: valid } }));
    return valid;
  }

  #crestSvg(rank) {
    const idx = ((Number(rank) || 1) - 1) % 4;
    if (idx === 0) {
      // S · Imperial Sun Astrolabe & Crown Star
      return `<svg viewBox="0 0 180 180" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor">
          <circle cx="90" cy="90" r="76" stroke-width="1.2" stroke-opacity=".55" stroke-dasharray="6 4 2 4"/>
          <circle cx="90" cy="90" r="62" stroke-width="1" stroke-opacity=".35"/>
          <path d="M90 6 95 22 90 30 85 22Z M90 174 95 158 90 150 85 158Z M6 90 22 95 30 90 22 85Z M174 90 158 95 150 90 158 85Z" fill="currentColor" fill-opacity=".85" stroke="none"/>
          <path d="M64 26 74 16 90 24 106 16 116 26" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9"/>
        </g>
      </svg>`;
    }
    if (idx === 1) {
      // A · Celestial Faceted Prism
      return `<svg viewBox="0 0 180 180" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor">
          <polygon points="90,12 162,90 90,168 18,90" stroke-width="1.35" stroke-opacity=".6"/>
          <polygon points="90,26 148,90 90,154 32,90" stroke-width=".9" stroke-opacity=".34" stroke-dasharray="5 5"/>
          <path d="M90 8 94 18 90 24 86 18Z M172 90 162 94 156 90 162 86Z M90 172 94 162 90 156 86 162Z M8 90 18 94 24 90 18 86Z" fill="currentColor" fill-opacity=".8" stroke="none"/>
        </g>
      </svg>`;
    }
    if (idx === 2) {
      // B · Amethyst Eclipse Ring
      return `<svg viewBox="0 0 180 180" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor">
          <circle cx="90" cy="90" r="72" stroke-width="1.2" stroke-opacity=".5" stroke-dasharray="26 8 4 8"/>
          <path d="M126 24A68 68 0 0 0 46 146 58 58 0 0 1 126 24Z" fill="currentColor" fill-opacity=".18" stroke-opacity=".75"/>
          <circle cx="144" cy="48" r="3.2" fill="currentColor" stroke="none"/>
          <circle cx="36" cy="132" r="2.6" fill="currentColor" stroke="none"/>
        </g>
      </svg>`;
    }
    // C · Emerald Botanical Halo
    return `<svg viewBox="0 0 180 180" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor">
        <circle cx="90" cy="90" r="70" stroke-width="1.15" stroke-opacity=".48" stroke-dasharray="14 6"/>
        <path d="M36 128Q24 72 68 34M144 52Q156 108 112 146" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".72"/>
        <circle cx="68" cy="34" r="3" fill="currentColor" stroke="none"/>
        <circle cx="112" cy="146" r="3" fill="currentColor" stroke="none"/>
      </g>
    </svg>`;
  }

  #mountAll() {
    document.querySelectorAll('#board .tier .badge .lstage').forEach((stage, i) => {
      const tier = stage.closest('.tier');
      const rank = Number(tier?.dataset.rank) || i + 1;
      let crest = stage.querySelector('.anext-tier-crest');
      if (this.style === 'classic') {
        crest?.remove();
        return;
      }
      if (!crest) {
        crest = document.createElement('div');
        crest.className = 'anext-tier-crest';
        crest.setAttribute('aria-hidden', 'true');
        crest.setAttribute('data-html2canvas-ignore', '');
        crest.innerHTML = `<span class="anext-crest-ring r1"></span><span class="anext-crest-ring r2"></span><span class="anext-crest-art">${this.#crestSvg(rank)}</span>`;
        stage.prepend(crest);
      }
      crest.dataset.rank = String(rank);
    });
  }
}
