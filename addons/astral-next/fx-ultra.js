const TIER_PALETTE = {
  S: { color: '#ffbe4d', glow: '#ff6a2b', rarity: 'АБСОЛЮТНАЯ · S', grade: 'GEM MINT 10', pips: '✦✦✦✦✦✦✦✦', kanji: '神話・極上' },
  A: { color: '#4ef2ea', glow: '#5e9bff', rarity: 'МИФИЧЕСКАЯ · A', grade: 'PRISTINE 9.5', pips: '✦✦✦✦✦✦✧✧', kanji: '伝説・蒼穹' },
  B: { color: '#c49bff', glow: '#8e5bff', rarity: 'ЭПИЧЕСКАЯ · B', grade: 'MINT 9', pips: '✦✦✦✦✧✧✧✧', kanji: '紫電・星屑' },
  C: { color: '#7ee6ab', glow: '#34b875', rarity: 'РЕДКАЯ · C', grade: 'ARCHIVE 8.5', pips: '✦✦✦✧✧✧✧✧', kanji: '翠玉・記憶' }
};

const COLLECTOR_RIM = `
  <div class="anext-gacha-bezel" aria-hidden="true">
    <span class="anext-gacha-flame"></span><span class="anext-gacha-wave"></span>
  </div>
  <div class="anext-gacha-gems" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
`;

const COLLECTOR_EDGE = `
  <div class="anext-gacha-edge" aria-hidden="true">
    <i style="--ez:-1.5px"></i><i style="--ez:-0.9px"></i><i style="--ez:-0.3px"></i>
    <i style="--ez:0.3px"></i><i style="--ez:0.9px"></i><i style="--ez:1.5px"></i>
  </div>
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
            <button type="button" class="anext-pill anext-Booster-chip" data-gacha-booster>✦ 3D-Бустер</button>
            <button type="button" class="anext-pill anext-gacha-settings-pill" data-gacha-settings>⚙ Настройки</button>
          </div>
          <p class="anext-gacha-status" data-gacha-status role="status"></p>
          <svg class="anext-gacha-filters" width="0" height="0" aria-hidden="true" focusable="false">
            <filter id="anext-flame-filter" x="-5%" y="-8%" width="110%" height="116%" color-interpolation-filters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency=".035 .10" numOctaves="2" seed="8" result="grain"/>
              <feOffset dy="0" in="grain" result="drift"/>
              <feDisplacementMap in="SourceGraphic" in2="drift" scale="8" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </svg>
          <div class="anext-gacha-stage">
            <div class="anext-gacha-godray" aria-hidden="true"></div>
            <button type="button" class="anext-gacha-wing is-prev" data-wing-prev aria-label="Предыдущая карта" hidden></button>
            <button type="button" class="anext-gacha-wing is-next" data-wing-next aria-label="Следующая карта" hidden></button>
            <div class="anext-gacha-reflection" data-gacha-reflection aria-hidden="true"></div>
            <div class="anext-gacha-floor"></div>
            <div class="anext-gacha-motion">
              <div class="anext-gacha-card" data-gacha-card data-rarity="diamond">
                ${COLLECTOR_EDGE}
                <div class="anext-gacha-face anext-gacha-front">
                  <div class="anext-gacha-window">
                    <div class="anext-gacha-backdrop" data-gacha-backdrop aria-hidden="true"></div>
                    <div class="anext-gacha-art" data-gacha-art></div>
                    <div class="anext-gacha-prism" aria-hidden="true"></div>
                  </div>
                  <div class="anext-gacha-ink" aria-hidden="true">
                    <span class="anext-gacha-kanji" lang="ja" data-gacha-kanji></span>
                  </div>
                  <canvas class="anext-gacha-sparks" aria-hidden="true"></canvas>
                  ${COLLECTOR_RIM}
                  <div class="anext-gacha-frame" aria-hidden="true"></div>
                  <div class="anext-slab" aria-hidden="true">
                    <div class="anext-slab-header">
                      <div class="anext-slab-label">
                        <span class="anext-slab-cert">ASTRAVA GRADING · ARCHIVE</span>
                        <strong class="anext-slab-grade" data-slab-grade>GEM MINT 10</strong>
                        <span class="anext-slab-meta" data-slab-meta>EDITION 001 / 077</span>
                      </div>
                      <div class="anext-slab-seal l3d" data-slab-letter></div>
                    </div>
                    <div class="anext-slab-well"></div>
                    <span class="anext-slab-weld w1"></span><span class="anext-slab-weld w2"></span>
                    <span class="anext-slab-weld w3"></span><span class="anext-slab-weld w4"></span>
                    <div class="anext-slab-stamp"><span>ASTRAVA<br>AUTH</span></div>
                  </div>
                  <div class="anext-gacha-top">
                    <div class="anext-gacha-serial">
                      <span data-gacha-serial></span>
                      <span class="anext-gacha-collection">КОЛЛЕКЦИЯ · ASTRAVA</span>
                    </div>
                    <span class="anext-gacha-rarity" data-gacha-rarity></span>
                  </div>
                  <div class="anext-gacha-bottom">
                    <h3 class="anext-gacha-title" data-gacha-title></h3>
                  </div>
                  <div class="anext-gacha-footer">
                    <span class="anext-gacha-credit" translate="no">made in Exovance</span>
                    <span class="anext-gacha-pips">
                      <span data-gacha-pips aria-hidden="true"></span>
                      <span data-gacha-footer-rarity></span>
                    </span>
                  </div>
                </div>
                <div class="anext-gacha-face anext-gacha-back">
                  ${COLLECTOR_RIM}
                  <span class="anext-gacha-edition" data-gacha-back-serial></span>
                  <div class="anext-gacha-back-inner">
                    <div class="anext-gacha-orbit" aria-hidden="true">
                      <i></i><i></i><i></i><b></b>
                    </div>
                    <p class="anext-gacha-back-brand" translate="no">ASTRAVA</p>
                    <p class="anext-gacha-back-made" translate="no">Made in <strong>Exovance</strong></p>
                    <p class="anext-gacha-back-passport" data-gacha-passport></p>
                  </div>
                  <span class="anext-gacha-back-tier" data-gacha-seal></span>
                </div>
              </div>
            </div>
          </div>
          <div class="anext-gacha-rarities" data-gacha-rarities role="group" aria-label="Отделка канта">
            <span class="anext-gacha-group-label">Отделка канта:</span>
            <button type="button" class="anext-pill is-active" data-set-rarity="diamond">Алмаз</button>
            <button type="button" class="anext-pill" data-set-rarity="raden">Радэн</button>
            <button type="button" class="anext-pill" data-set-rarity="mythic">Мифик</button>
            <button type="button" class="anext-pill" data-set-rarity="crystal">Хрусталь</button>
            <button type="button" class="anext-pill" data-set-rarity="epic">Эпик</button>
            <button type="button" class="anext-pill" data-set-rarity="sunburst">Призма</button>
            <button type="button" class="anext-pill" data-set-rarity="aurora">Сияние</button>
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
      letter.style.setProperty('--ci', index++);
      letter.textContent = value;
      group.append(letter);
    }
    content.append(group);
  }
  target.replaceChildren(content);
}

/* Procedural SVG glitter texture without external PNG files (mulberry32 + feTurbulence). */
function buildCollectorGlitterDataUri(seed = 0x9e3779b9) {
  let a = seed >>> 0;
  const rng = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const discrete = (keep, steps = 24) => {
    const ones = Math.min(steps, Math.max(1, Math.round(steps * keep)));
    return Array.from({ length: steps }, (_, i) => (i < steps - ones ? '0' : '1')).join(' ');
  };
  const layers = [
    { freq: 0.82, keep: 0.40, color: '#8f8f8f', opacity: 0.82 },
    { freq: 0.68, keep: 0.20, color: '#dcdcdc', opacity: 0.95 },
    { freq: 0.56, keep: 0.08, color: '#ffffff', opacity: 1.0 }
  ];
  let defs = `<filter id='g' x='-200%' y='-200%' width='500%' height='500%'><feGaussianBlur stdDeviation='1.4'/></filter>`;
  let body = `<rect width='100%' height='100%' fill='#050505'/>`;
  layers.forEach((l, i) => {
    defs += `<filter id='l${i}' x='0%' y='0%' width='100%' height='100%'>` +
      `<feTurbulence type='fractalNoise' baseFrequency='${l.freq}' numOctaves='1' seed='${(seed + i * 37) % 9973}' stitchTiles='stitch' result='n'/>` +
      `<feColorMatrix in='n' type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0' result='a'/>` +
      `<feComponentTransfer in='a' result='m'><feFuncA type='discrete' tableValues='${discrete(l.keep)}'/></feComponentTransfer>` +
      `<feComposite in='SourceGraphic' in2='m' operator='in'/></filter>`;
    body += `<rect width='100%' height='100%' fill='${l.color}' filter='url(#l${i})' opacity='${l.opacity}'/>`;
  });
  for (let i = 0; i < 14; i++) {
    const x = (rng() * 220).toFixed(1), y = (rng() * 220).toFixed(1), r = (1 + rng() * 1.4).toFixed(2);
    body += `<circle cx='${x}' cy='${y}' r='${(r * 2.5).toFixed(1)}' fill='#fff' opacity='0.16' filter='url(#g)'/>`;
    body += `<circle cx='${x}' cy='${y}' r='${r}' fill='#fff' opacity='${(0.75 + rng() * 0.25).toFixed(2)}'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'><defs>${defs}</defs>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function buildPosterFeatureMap(img) {
  const w = 128, h = 192;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const src = ctx.getImageData(0, 0, w, h);
  const d = src.data;
  const out = ctx.createImageData(w, h);
  const o = out.data;

  // Estimate border background chroma so foreground subject separates cleanly without lens bulge
  let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
  for (let x = 0; x < w; x += 2) {
    for (const y of [2, 10, h - 4]) {
      const bi = (y * w + x) * 4;
      bgR += d[bi]; bgG += d[bi + 1]; bgB += d[bi + 2]; bgN++;
    }
  }
  bgR /= Math.max(1, bgN) * 255;
  bgG /= Math.max(1, bgN) * 255;
  bgB /= Math.max(1, bgN) * 255;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const i = (y * w + x) * 4;
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const cx = (nx - 0.5) * 1.72, cy = (ny - 0.46) * 1.36;
      const centerWeight = Math.max(0, 1 - (cx * cx + cy * cy));
      const ir = (y * w + Math.min(w - 1, x + 1)) * 4;
      const id = (Math.min(h - 1, y + 1) * w + x) * 4;
      const edge = Math.min(1, (Math.abs(d[i] - d[ir]) + Math.abs(d[i] - d[id])) / 95);
      const fgDiff = Math.min(1, Math.hypot(r - bgR, g - bgG, b - bgB) * 1.65);

      const subject = Math.min(1, centerWeight * (0.48 + fgDiff * 0.52) + edge * 0.26);
      const depth = Math.min(1, subject * 0.84 + (1 - ny) * 0.08 + (1 - luma) * 0.08);
      const windZone = Math.min(1, (1 - Math.abs(nx - 0.5) * 0.4) * (1 - ny * 0.62));
      const wind = Math.min(1, windZone * (0.32 + edge * 0.95) * centerWeight * 1.6);
      const isSkinOrFace = (r > b + 0.06 && luma > 0.48 && ny > 0.14 && ny < 0.62 && Math.abs(nx - 0.5) < 0.30) ? 1 : 0;
      const holoAllow = Math.max(0.14, 1.0 - isSkinOrFace * 0.80 - Math.max(0, luma - 0.80) * 1.2);

      o[i] = Math.round(depth * 255);
      o[i + 1] = Math.round(wind * 255);
      o[i + 2] = Math.round(holoAllow * 255);
      o[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

async function resolveLenticularSecondFrame(title, posterImg, targetW = 512, targetH = 768) {
  const albumFrames = Array.from(document.querySelectorAll('.s-album-grid .album-frame'));
  const normalizedTitle = (title || '').trim().toLowerCase();
  const match = albumFrames.find(f => f.querySelector('.album-title')?.textContent.trim().toLowerCase() === normalizedTitle);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');

  if (match) {
    const imgEl = match.querySelector('.album-photo img');
    const photoBox = match.querySelector('.album-photo');
    const src = imgEl?.currentSrc || imgEl?.src;
    if (src) {
      const albumImg = await new Promise((res, rej) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = src;
      }).catch(() => null);

      if (albumImg && albumImg.naturalWidth && albumImg.naturalHeight) {
        const isDirect = photoBox.classList.contains('album-photo-direct');
        const topPct = parseFloat(match.style.getPropertyValue('--album-top')) || 0;
        const sizePct = parseFloat(match.style.getPropertyValue('--album-size')) || 300;
        const sliceRatio = isDirect ? 1 : (100 / sizePct);
        const sy = isDirect ? 0 : (-topPct / sizePct) * albumImg.naturalHeight;
        const sh = albumImg.naturalHeight * sliceRatio;
        const sw = albumImg.naturalWidth;
        const srcAspect = sw / sh, dstAspect = targetW / targetH;
        let cropW = sw, cropH = sh, sx = 0, cy = sy;
        if (srcAspect > dstAspect) {
          cropW = sh * dstAspect;
          sx = (sw - cropW) * 0.5;
        } else {
          cropH = sw / dstAspect;
          cy = sy + (sh - cropH) * 0.5;
        }
        ctx.drawImage(albumImg, sx, cy, cropW, cropH, 0, 0, targetW, targetH);
        return canvas;
      }
    }
  }

  // Fallback: Sobel gold-indigo engraving of the poster itself.
  ctx.drawImage(posterImg, 0, 0, targetW, targetH);
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const s = imgData.data;
  const copy = new Uint8ClampedArray(s);
  for (let y = 1; y < targetH - 1; y++) {
    for (let x = 1; x < targetW - 1; x++) {
      const idx = (y * targetW + x) * 4;
      const lum = (ox, oy) => {
        const k = ((y + oy) * targetW + (x + ox)) * 4;
        return 0.3 * copy[k] + 0.59 * copy[k + 1] + 0.11 * copy[k + 2];
      };
      const gx = -lum(-1, -1) + lum(1, -1) - 2 * lum(-1, 0) + 2 * lum(1, 0) - lum(-1, 1) + lum(1, 1);
      const gy = -lum(-1, -1) - 2 * lum(0, -1) - lum(1, -1) + lum(-1, 1) + 2 * lum(0, 1) + lum(1, 1);
      const ink = Math.min(255, Math.hypot(gx, gy) * 1.15);
      s[idx] = Math.min(255, 16 + ink * 0.96);
      s[idx + 1] = Math.min(255, 22 + ink * 0.80);
      s[idx + 2] = Math.min(255, 38 + ink * 0.48);
      s[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

class CollectorArtGL {
  #canvas;
  #gl;
  #program;
  #vao;
  #loc = {};
  #texArt;
  #texFeat;
  #texLenti;
  #ready = false;
  #active = false;
  #flags = { livingArt: false, lenticular: false, kintsugi: false, uv: false };
  #loadToken = 0;

  constructor(canvas) {
    this.#canvas = canvas;
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
      if (gl) {
        this.#gl = gl;
        this.#init();
      }
    } catch { /* fallback to regular img */ }
  }

  get supported() {
    return Boolean(this.#gl && this.#program);
  }

  #init() {
    const gl = this.#gl;
    const vs = `#version 300 es
      layout(location=0) in vec2 aPos;
      layout(location=1) in vec2 aUv;
      out vec2 vUv;
      void main() {
        vUv = aUv;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }`;
    const fs = `#version 300 es
      precision highp float;
      uniform sampler2D uArtTex;
      uniform sampler2D uFeatTex;
      uniform sampler2D uLentiTex;
      uniform vec2 uTilt;
      uniform float uTiltDeg;
      uniform float uTime;
      uniform float uLivingOn;
      uniform float uLentiOn;
      uniform float uKintsugiOn;
      uniform float uUvOn;
      uniform float uWindStrength;
      uniform float uAudio;
      in vec2 vUv;
      out vec4 fragColor;

      vec3 sunpillar(float t) {
        return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
      }
      vec2 hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }
      float voronoiEdge(vec2 uv) {
        vec2 n = floor(uv), f = fract(uv);
        float d1 = 8.0, d2 = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = fract(sin(vec2(dot(n+g, vec2(127.1,311.7)), dot(n+g, vec2(269.5,183.3)))) * 43758.5453);
            vec2 r = g + (0.5 + 0.4 * sin(o * 6.2831)) - f;
            float d = dot(r, r);
            if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
          }
        }
        return sqrt(d2) - sqrt(d1);
      }
      void main() {
        float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float anchor = smoothstep(0.0, 0.045, edgeDist);
        vec2 baseUv = uLivingOn > 0.5 ? (vUv - 0.5) / 1.04 + 0.5 : vUv;
        vec3 feat = texture(uFeatTex, baseUv).rgb;
        float depth = feat.r * anchor, windMask = feat.g * anchor, holoAllow = feat.b;

        vec2 p = baseUv;
        if (uLivingOn > 0.5) {
          float chest = exp(-pow((vUv.y - 0.60) / 0.22, 2.0)) * depth;
          float breath = sin(uTime * 1.65) * 0.5 + 0.5;
          vec2 breathShift = (baseUv - vec2(0.5, 0.62)) * (-breath * 0.012 * chest);
          float wave = sin(vUv.y * 9.0 - uTime * 2.4 + vUv.x * 4.0) + 0.45 * cos(vUv.y * 17.0 - uTime * 3.7);
          vec2 windShift = vec2(wave * 0.0055, wave * 0.002) * windMask * uWindStrength;
          vec2 parVec = uTilt * 0.022;
          p = baseUv + breathShift + windShift;
          for (int i = 0; i < 8; i++) {
            float d = texture(uFeatTex, clamp(p, 0.002, 0.998)).r * anchor;
            p = mix(p, baseUv + breathShift + windShift - parVec * (d - 0.45), 0.55);
          }
          p = clamp(p, 0.002, 0.998);
        }

        vec4 art = texture(uArtTex, p);
        vec3 col = art.rgb;

        if (uLentiOn > 0.5) {
          float rib = fract(vUv.x * 56.0);
          vec2 ruv = clamp(p + vec2((rib - 0.5) * 0.0044, 0.0), 0.001, 0.999);
          vec3 colA = texture(uArtTex, ruv).rgb;
          vec3 colB = texture(uLentiTex, ruv).rgb;
          float tiltNorm = clamp((abs(uTiltDeg) - 5.5) / 9.5, 0.0, 1.0);
          float ribMask = smoothstep(tiltNorm - 0.12, tiltNorm + 0.12, rib);
          float macro = smoothstep(8.5, 13.0, abs(uTiltDeg));
          float t = mix(1.0 - ribMask, 1.0, macro);
          float ridge = exp(-pow(rib - 0.5, 2.0) * 30.0) * smoothstep(2.0, 11.5, abs(uTiltDeg)) * (1.0 - macro) * 0.24;
          col = mix(colA, colB, t) + vec3(0.95, 0.98, 1.0) * ridge;
        }

        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        if (uLivingOn > 0.5) {
          float eyeZone = smoothstep(0.18, 0.30, vUv.y) * (1.0 - smoothstep(0.42, 0.55, vUv.y));
          float specSeed = smoothstep(0.76, 0.96, luma) * eyeZone;
          float glint = pow(max(0.0, 1.0 - length(vUv - (0.5 + uTilt * 0.35)) * 1.4), 3.0);
          vec3 rainbow = sunpillar(vUv.x * 1.3 + vUv.y * 0.9 + uTilt.x * 0.6 + depth * 0.5);
          col += rainbow * (0.24 * holoAllow * (0.2 + 0.8 * length(uTilt)) * (1.0 + uAudio * 0.6)) * (1.0 - luma * 0.35);
          col += vec3(1.0, 0.96, 0.88) * specSeed * (0.35 + 1.35 * glint);
          // 3D normal-randomized crystal flakes
          vec2 g = p * vec2(140.0, 196.0);
          vec2 rnd = hash12(floor(g));
          vec3 fn = normalize(vec3((rnd.x - 0.5) * 1.8, (rnd.y - 0.5) * 1.8, 0.65));
          float flash = smoothstep(0.965, 0.998, dot(fn, normalize(vec3(uTilt, 1.0)))) * (1.0 - smoothstep(0.18, 0.45, length(fract(g) - 0.5)));
          col += vec3(1.0, 0.94, 0.78) * flash * holoAllow * 0.55;
        }

        vec2 ptrUv = vec2(uTilt.x * 0.5 + 0.5, uTilt.y * 0.5 + 0.5);
        float dist = length(vUv - ptrUv);

        if (uKintsugiOn > 0.5) {
          vec2 warped = vUv * vec2(5.5, 8.0) + vec2(sin(vUv.y * 14.0), cos(vUv.x * 11.0)) * 0.16;
          float seam = 1.0 - smoothstep(0.015, 0.055, voronoiEdge(warped));
          float heat = smoothstep(0.46, 0.02, dist);
          vec3 gold = mix(vec3(0.85, 0.62, 0.18), vec3(1.0, 0.94, 0.68), heat + 0.2 * sin(uTime * 3.0 + vUv.y * 12.0));
          col = mix(col, gold * (1.1 + heat * 0.85 + uAudio * 0.5), seam * 0.92);
        }

        if (uUvOn > 0.5) {
          float beam = 1.0 - smoothstep(0.08, 0.34, dist);
          col = col * mix(0.30, 1.0, beam) + vec3(0.05, 0.02, 0.14) * beam;
          float ring = 1.0 - smoothstep(0.008, 0.018, abs(length(vUv - vec2(0.5)) - 0.32));
          float watermark = step(0.92, fract((vUv.x + vUv.y) * 18.0));
          float uvInk = clamp((ring + watermark * 0.5) * holoAllow, 0.0, 1.0);
          col += mix(vec3(0.22, 0.96, 1.0), vec3(1.0, 0.25, 0.82), vUv.y) * uvInk * beam * 1.35;
        }

        fragColor = vec4(clamp(col, 0.0, 1.0), art.a);
      }`;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vsh = compile(gl.VERTEX_SHADER, vs), fsh = compile(gl.FRAGMENT_SHADER, fs);
    if (!vsh || !fsh) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vsh);
    gl.attachShader(prog, fsh);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    this.#program = prog;

    for (const u of ['uArtTex', 'uFeatTex', 'uLentiTex', 'uTilt', 'uTiltDeg', 'uTime', 'uLivingOn', 'uLentiOn', 'uKintsugiOn', 'uUvOn', 'uWindStrength', 'uAudio']) {
      this.#loc[u] = gl.getUniformLocation(prog, u);
    }
    const quad = new Float32Array([-1, -1, 0, 1, 1, -1, 1, 1, -1, 1, 0, 0, 1, 1, 1, 0]);
    this.#vao = gl.createVertexArray();
    gl.bindVertexArray(this.#vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);

    const makeTex = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    this.#texArt = makeTex();
    this.#texFeat = makeTex();
    this.#texLenti = makeTex();
  }

  setFlags(flags) {
    Object.assign(this.#flags, flags);
    this.#syncVisibility();
  }

  setActive(active) {
    this.#active = active;
    this.#syncVisibility();
  }

  #anyOn() {
    return this.#flags.livingArt || this.#flags.lenticular || this.#flags.kintsugi || this.#flags.uv;
  }

  #syncVisibility() {
    const show = this.supported && this.#ready && this.#active && this.#anyOn();
    this.#canvas.hidden = !show;
  }

  async loadFromImage(source, title) {
    const token = ++this.#loadToken;
    this.#ready = false;
    this.#syncVisibility();
    const spec = typeof source === 'string' ? { src: source, direct: true } : source;
    if (!this.supported || !spec?.src) return;
    try {
      const img = await new Promise((res, rej) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = spec.src;
      });
      if (token !== this.#loadToken) return;
      const gl = this.#gl;
      // Fit image inside 2:3 or 16:9 canvas with blurred backdrop + optional 3-in-1 album spritesheet crop
      // The canvas is hidden while loading. Measure the visible art layer,
      // otherwise a landscape photo is prepared for a portrait texture.
      const layer = this.#canvas.parentElement;
      const layerWidth = layer.clientWidth || 320;
      const layerHeight = layer.clientHeight || (typeof source === 'string' ? 480 : 180);
      const cw = 512, ch = Math.round(cw * layerHeight / layerWidth);
      const off = document.createElement('canvas');
      off.width = cw;
      off.height = Math.max(256, Math.min(768, ch));
      const octx = off.getContext('2d');
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (!spec.direct && spec.cropSize) {
        const topPct = parseFloat(spec.cropTop) || 0;
        const sizePct = parseFloat(spec.cropSize) || 300;
        const sliceRatio = 100 / sizePct;
        sy = (-topPct / sizePct) * img.naturalHeight;
        sh = img.naturalHeight * sliceRatio;
      }
      const sAspect = sw / Math.max(1, sh);
      const dAspect = off.width / off.height;
      let dw = off.width, dh = off.height, dx = 0, dy = 0;
      if (sAspect > dAspect) { dh = off.width / sAspect; dy = (off.height - dh) * 0.5; }
      else { dw = off.height * sAspect; dx = (off.width - dw) * 0.5; }
      octx.fillStyle = '#0b101d';
      octx.fillRect(0, 0, off.width, off.height);
      octx.filter = 'blur(22px) saturate(1.4)';
      octx.globalAlpha = 0.55;
      octx.drawImage(img, sx, sy, sw, sh, -20, -20, off.width + 40, off.height + 40);
      octx.filter = 'none';
      octx.globalAlpha = 1;
      octx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

      const feat = buildPosterFeatureMap(off);
      const lenti = await resolveLenticularSecondFrame(title, off, off.width, off.height);
      if (token !== this.#loadToken) return;

      gl.bindTexture(gl.TEXTURE_2D, this.#texArt);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
      gl.bindTexture(gl.TEXTURE_2D, this.#texFeat);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, feat);
      gl.bindTexture(gl.TEXTURE_2D, this.#texLenti);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lenti);

      const dpr = Math.min(devicePixelRatio || 1, 2);
      const rw = Math.round(layerWidth * dpr);
      const rh = Math.round(layerHeight * dpr);
      if (rw > 0 && rh > 0) {
        this.#canvas.width = rw;
        this.#canvas.height = rh;
      }
      this.#ready = true;
      this.#syncVisibility();
      this.render({ px: 0, py: 0, tiltY: 0, time: 0, audio: 0 });
    } catch {
      this.#ready = false;
      this.#syncVisibility();
    }
  }

  render({ px, py, tiltY, time, audio }) {
    if (!this.supported || !this.#ready || !this.#active || !this.#anyOn()) return;
    const gl = this.#gl;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round((this.#canvas.clientWidth || 320) * dpr);
    const h = Math.round((this.#canvas.clientHeight || 480) * dpr);
    if (w > 0 && h > 0 && (this.#canvas.width !== w || this.#canvas.height !== h)) {
      this.#canvas.width = w;
      this.#canvas.height = h;
    }
    gl.viewport(0, 0, this.#canvas.width, this.#canvas.height);
    gl.useProgram(this.#program);
    gl.bindVertexArray(this.#vao);

    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.#texArt); gl.uniform1i(this.#loc.uArtTex, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.#texFeat); gl.uniform1i(this.#loc.uFeatTex, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.#texLenti); gl.uniform1i(this.#loc.uLentiTex, 2);

    const atm = window.AstralStudio?.effective?.().atmosphere || 'midnight';
    const wind = ['sakura', 'storm', 'shibuya', 'snow'].includes(atm) ? 1.0 : 0.55;

    gl.uniform2f(this.#loc.uTilt, px, py);
    gl.uniform1f(this.#loc.uTiltDeg, tiltY);
    gl.uniform1f(this.#loc.uTime, time);
    gl.uniform1f(this.#loc.uLivingOn, this.#flags.livingArt ? 1.0 : 0.0);
    gl.uniform1f(this.#loc.uLentiOn, this.#flags.lenticular ? 1.0 : 0.0);
    gl.uniform1f(this.#loc.uKintsugiOn, this.#flags.kintsugi ? 1.0 : 0.0);
    gl.uniform1f(this.#loc.uUvOn, this.#flags.uv ? 1.0 : 0.0);
    gl.uniform1f(this.#loc.uWindStrength, wind);
    gl.uniform1f(this.#loc.uAudio, audio || 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

const ULTRA_STORAGE_KEY = 'astrava.next.ultra.v1';
const CARD_MOTION_STORAGE_KEY = 'astrava.next.card-motion';
const CARD_FX_STORAGE_KEY = 'astrava.next.cardfx.v1';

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
  #cardMotion = 'auto';
  #cardScene;
  #artGL;
  #rarity = 'diamond';
  #fxFlags = { livingArt: true, lenticular: false, slab: false, kintsugi: false, uv: false };

  init() {
    try {
      this.enabled = localStorage.getItem(ULTRA_STORAGE_KEY) === '1';
      const saved = localStorage.getItem(CARD_MOTION_STORAGE_KEY);
      if (saved === 'on' || saved === 'off') this.#cardMotion = saved;
      const savedFx = JSON.parse(localStorage.getItem(CARD_FX_STORAGE_KEY) || '{}');
      for (const k of Object.keys(this.#fxFlags)) {
        if (typeof savedFx[k] === 'boolean') this.#fxFlags[k] = savedFx[k];
      }
      if (typeof savedFx.rarity === 'string' && savedFx.rarity) this.#rarity = savedFx.rarity;
    } catch {}
    this.#ensureGlobalFilters();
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

  #ensureGlobalFilters() {
    if (document.getElementById('anext-sticker-diecut')) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;pointer-events:none;';
    svg.innerHTML = `
      <filter id="anext-sticker-diecut" x="-25%" y="-25%" width="150%" height="150%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="dilated"/>
        <feGaussianBlur in="dilated" stdDeviation="1.8" result="soft"/>
        <feComponentTransfer in="soft" result="rounded"><feFuncA type="linear" slope="8" intercept="-2.5"/></feComponentTransfer>
        <feFlood flood-color="#ffffff" result="white"/>
        <feComposite in="white" in2="rounded" operator="in" result="outline"/>
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#050814" flood-opacity="0.55" result="shadow"/>
        <feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="anext-crisp-unsharp">
        <feConvolveMatrix order="3" preserveAlpha="true" kernelMatrix="0 -0.28 0 -0.28 2.12 -0.28 0 -0.28 0"/>
      </filter>
    `;
    document.body.append(svg);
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
    dialog.style.setProperty('--anext-glitter', buildCollectorGlitterDataUri());
    const brand = dialog.querySelector('.anext-gacha-back-made strong');
    renderCollectorLettering(brand, brand.textContent);
    document.body.append(dialog);
    this.#dialog = dialog;
    const card = dialog.querySelector('[data-gacha-card]');
    this.#cardScene = new CollectorCardMotion(dialog, card);
    const syncMotion = () => this.#syncCardMotion();
    for (const event of ['motion-change', 'quality-change']) addEventListener(event, syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    motionPreference.addEventListener('change', syncMotion);
    dialog.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-gacha-close')) dialog.close();
      else if (btn.hasAttribute('data-gacha-booster')) {
        dialog.close();
        dispatchEvent(new CustomEvent('astrava-open-booster'));
      }
      else if (btn.hasAttribute('data-gacha-settings')) {
        dispatchEvent(new CustomEvent('astrava-open-settings', { detail: { tab: 'card3d', returnTo: dialog } }));
      }
      else if (btn.dataset.mode) this.#selectMode(btn.dataset.mode);
      else if (btn.dataset.setRarity) this.#setRarity(btn.dataset.setRarity);
      else if (btn.dataset.fxToggle) this.#toggleFx(btn.dataset.fxToggle);
      else if (btn.hasAttribute('data-gacha-flip')) {
        this.#cardScene.releasePointer();
        this.#setAngle(this.#angle + 180, true);
        window.AstravaNext?.audio?.playFoley?.('cardFlip', 0.7);
      } else if (btn.hasAttribute('data-gacha-motion')) {
        const enable = btn.getAttribute('aria-pressed') !== 'true';
        this.#cardMotion = enable === !reduceMotion ? 'auto' : enable ? 'on' : 'off';
        try { localStorage.setItem(CARD_MOTION_STORAGE_KEY, this.#cardMotion); } catch {}
        syncMotion();
      } else if (btn.hasAttribute('data-gacha-prev') || btn.hasAttribute('data-wing-prev')) {
        this.#move(this.#index - 1);
      }
      else if (btn.hasAttribute('data-gacha-next') || btn.hasAttribute('data-wing-next')) {
        this.#move(this.#index + 1);
      }
      else if (btn.hasAttribute('data-gacha-rand') && this.#cards.length > 1) {
        this.#move(this.#index + 1 + Math.floor(Math.random() * (this.#cards.length - 1)));
      }
    });
    let lastWheel = 0;
    dialog.querySelector('.anext-gacha-stage').addEventListener('wheel', event => {
      const delta = event.deltaY || event.deltaX;
      if (!delta || event.ctrlKey || this.#cards.length < 2) return;
      const now = performance.now();
      if (now - lastWheel < 220) return;
      lastWheel = now;
      event.preventDefault();
      this.#move(this.#index + Math.sign(delta));
    }, { passive: false });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.#move(this.#index + (event.key === 'ArrowLeft' ? -1 : 1));
      } else if (event.code === 'KeyU' && !event.ctrlKey && !event.metaKey) {
        this.#toggleFx('uv');
      } else if (event.code === 'KeyK' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        this.#toggleFx('kintsugi');
      }
    });
    card.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.#drag) return;
      this.#drag = {id:event.pointerId, x:event.clientX, start:this.#angle, moved:false};
      card.classList.add('is-dragging');
      this.#cardScene.releasePointer();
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
      this.#cardScene.releasePointer();
      syncMotion();
    });
    this.#setRarity(this.#rarity, false);
    this.#syncFxUI();
    return dialog;
  }

  #saveFxPrefs() {
    try {
      localStorage.setItem(CARD_FX_STORAGE_KEY, JSON.stringify({ ...this.#fxFlags, rarity: this.#rarity }));
    } catch {}
  }

  getFxFlags() {
    return { ...this.#fxFlags };
  }

  setFxFlag(key, value) {
    if (!Object.hasOwn(this.#fxFlags, key)) return;
    this.#fxFlags[key] = Boolean(value);
    this.#saveFxPrefs();
    this.#syncFxUI();
    this.#cardScene?.pulseSparks?.(0.9);
    dispatchEvent(new Event('astrava-next-cardfx'));
  }

  getRarity() {
    return this.#rarity;
  }

  setRarity(rarity, animate = true) {
    this.#rarity = rarity || 'diamond';
    this.#saveFxPrefs();
    if (this.#dialog) this.#setRarity(this.#rarity, animate);
    dispatchEvent(new Event('astrava-next-cardfx'));
  }

  #toggleFx(key) {
    if (!Object.hasOwn(this.#fxFlags, key)) return;
    this.setFxFlag(key, !this.#fxFlags[key]);
  }

  #syncFxUI() {
    if (!this.#dialog) return;
    const card = this.#dialog.querySelector('[data-gacha-card]');
    card.classList.toggle('is-slab', this.#fxFlags.slab);
    card.classList.toggle('is-uv-torch', this.#fxFlags.uv);
    card.classList.toggle('is-kintsugi', this.#fxFlags.kintsugi);
    card.classList.toggle('is-lenticular', this.#fxFlags.lenticular);
    this.#dialog.querySelectorAll('[data-fx-toggle]').forEach(btn => {
      const active = Boolean(this.#fxFlags[btn.dataset.fxToggle]);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    this.#artGL?.setFlags({
      livingArt: this.#fxFlags.livingArt,
      lenticular: this.#fxFlags.lenticular,
      kintsugi: this.#fxFlags.kintsugi,
      uv: this.#fxFlags.uv
    });
  }

  #syncCardMotion() {
    const dialog = this.#dialog;
    const lite = document.body.dataset.quality === 'lite';
    const siteDisabled = motionChoice === 'off';
    const requested = this.#cardMotion === 'auto' ? !reduceMotion : this.#cardMotion === 'on';
    const available = this.#cards.length > 0 && !lite && !siteDisabled;
    const active = dialog.open && available && requested && !document.hidden &&
      !document.body.classList.contains('exporting');
    dialog.classList.toggle('is-living', active);
    this.#cardScene.setActive(active);
    this.#artGL?.setActive(active);
    const control = dialog.querySelector('[data-gacha-motion]');
    control.disabled = !available;
    control.setAttribute('aria-pressed', String(active));
    const note = dialog.querySelector('#nextCardMotionNote');
    let reason = '';
    if (siteDisabled) {
      reason = 'В панели «Эффекты» выбран режим «Без движения».';
    } else if (lite) {
      reason = 'Для анимации выбери «Авто» или «Детали» в настройках качества.';
    } else if (reduceMotion && !requested) {
      reason = 'Учтена системная настройка уменьшения движения. Нажми «Движение», чтобы включить анимацию карты.';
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
    this.#rarity = rarity || 'diamond';
    this.#saveFxPrefs();
    const dialog = this.#dialog;
    if (!dialog) return;
    dialog.querySelectorAll('[data-set-rarity]').forEach(button => {
      const selected = button.dataset.setRarity === rarity;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const card = dialog.querySelector('[data-gacha-card]');
    card.dataset.rarity = rarity;
    if (!animate || !dialog.classList.contains('is-living')) return;
    this.#cardScene?.pulseSparks?.(1.1);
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

  #buildPassport(item) {
    if (!item?.uid || typeof findItem !== 'function') return item?.photo ? 'Альбом шедевров · S' : '';
    const found = findItem(item.uid);
    const entry = found?.item;
    if (!entry) return '';
    const parts = [];
    const watched = typeof normWatched === 'function' ? normWatched(entry.watched) : [];
    const latest = watched.length && typeof watchedLatest === 'function' ? watchedLatest(watched) : null;
    if (latest?.date) parts.push(latest.date + ' г.');
    if (watched.length > 1) parts.push(`${watched.length} запис.`);
    const rxKey = typeof displayReactionKey === 'function' ? displayReactionKey(entry) : '';
    const rxLabel = rxKey && typeof REACTIONS === 'object' ? REACTIONS[rxKey]?.label : '';
    if (rxLabel) parts.push(rxLabel.split(' · ')[0]);
    return parts.join(' · ');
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
    const accentColor = theme?.color || '#e1cba9';
    card.style.setProperty('--card-metal', accentColor);
    dialog.style.setProperty('--stage-accent', accentColor);
    card.dataset.tier = item.tierId;
    card.classList.toggle('is-album', Boolean(item.photo));
    const art = dialog.querySelector('[data-gacha-art]');
    const backdrop = dialog.querySelector('[data-gacha-backdrop]');
    const reflection = dialog.querySelector('[data-gacha-reflection]');
    const wingPrev = dialog.querySelector('[data-wing-prev]');
    const wingNext = dialog.querySelector('[data-wing-next]');
    art.replaceChildren();
    if (backdrop) backdrop.style.backgroundImage = 'none';
    if (reflection) reflection.style.backgroundImage = 'none';
    if (wingPrev && wingNext) {
      if (count >= 3 && !item.photo) {
        const prevItem = this.#cards[(this.#index - 1 + count) % count];
        const nextItem = this.#cards[(this.#index + 1) % count];
        wingPrev.hidden = false;
        wingNext.hidden = false;
        wingPrev.style.backgroundImage = prevItem?.src ? `url("${prevItem.src}")` : 'none';
        wingNext.style.backgroundImage = nextItem?.src ? `url("${nextItem.src}")` : 'none';
        wingPrev.setAttribute('data-wing-title', prevItem?.title || '');
        wingNext.setAttribute('data-wing-title', nextItem?.title || '');
      } else {
        wingPrev.hidden = true;
        wingNext.hidden = true;
      }
    }

    const glCanvas = document.createElement('canvas');
    glCanvas.className = 'anext-gacha-gl';
    glCanvas.setAttribute('aria-hidden', 'true');
    glCanvas.hidden = true;
    this.#artGL = new CollectorArtGL(glCanvas);
    this.#cardScene.setArtRenderer(this.#artGL);
    this.#syncFxUI();

    if (item.photo) {
      const image = item.photo.cloneNode(true);
      image.removeAttribute('role');
      image.removeAttribute('aria-label');
      image.style.setProperty('--album-top', item.cropTop);
      image.style.setProperty('--album-size', item.cropSize);
      image.querySelector('img').loading = 'eager';
      art.append(image, glCanvas);
      const albumImgSrc = image.querySelector('img')?.currentSrc || image.querySelector('img')?.src;
      const isDirect = image.classList.contains('album-photo-direct');
      if (albumImgSrc && backdrop && isDirect) backdrop.style.backgroundImage = `url("${albumImgSrc}")`;
      if (albumImgSrc && reflection && isDirect) reflection.style.backgroundImage = `url("${albumImgSrc}")`;
      if (albumImgSrc) this.#artGL.loadFromImage({ src: albumImgSrc, direct: isDirect, cropTop: item.cropTop, cropSize: item.cropSize }, item.title);
    } else if (item.src) {
      const image = new Image(200,300);
      image.alt = '';
      image.draggable = false;
      image.decoding = 'async';
      image.src = item.src;
      image.addEventListener('error', () => image.remove(), {once:true});
      art.append(image, glCanvas);
      if (backdrop) backdrop.style.backgroundImage = `url("${item.src}")`;
      if (reflection) reflection.style.backgroundImage = `url("${item.src}")`;
      this.#artGL.loadFromImage(item.src, item.title);
    }
    const label = theme?.rarity || ('Тир '+item.tierId);
    const title = dialog.querySelector('[data-gacha-title]');
    title.setAttribute('aria-label', item.title);
    renderCollectorLettering(title, item.title);
    const serial = `${String(this.#index + 1).padStart(3, '0')} / ${String(count).padStart(3, '0')}`;
    dialog.querySelector('[data-gacha-serial]').textContent = serial;
    dialog.querySelector('[data-gacha-back-serial]').textContent = serial;
    dialog.querySelector('[data-gacha-rarity]').textContent = label;
    dialog.querySelector('[data-gacha-kanji]').textContent = theme?.kanji || '';
    dialog.querySelector('[data-gacha-pips]').textContent = theme?.pips || '';
    dialog.querySelector('[data-gacha-footer-rarity]').textContent = label.split(' · ')[0];
    dialog.querySelector('[data-gacha-seal]').textContent = label;
    dialog.querySelector('[data-gacha-passport]').textContent = this.#buildPassport(item);

    // Update Graded Slab header & 3D cast tier letter
    dialog.querySelector('[data-slab-grade]').textContent = theme?.grade || 'ARCHIVE 10';
    dialog.querySelector('[data-slab-meta]').textContent = `EDITION ${serial} · ${item.tierId}-TIER`;
    const slabLetter = dialog.querySelector('[data-slab-letter]');
    if (slabLetter && typeof build3DLetter === 'function') {
      const tierObj = (typeof state === 'object' && state?.tiers?.find(t => t.id === item.tierId)) || { id: item.tierId, accent: 'gold' };
      build3DLetter(slabLetter, tierObj, 0);
    }
    this.#syncCardMotion();
  }

  openGachaShowcase(mode = 'collection', uid) {
    const dialog = this.#ensureDialog();
    this.#selectMode(mode, uid);
    nextShowDialog(dialog, dialog.querySelector('[data-gacha-close]'));
    this.#syncCardMotion();
  }
}
