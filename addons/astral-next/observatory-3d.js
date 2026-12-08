/**
 * ASTRAVA · Living WebGL2 2.5D Observatory Diorama
 * Renders multi-plane depth parallax, volumetric lunar/dome god-rays,
 * breathing lantern bloom, twinkling starlight & shooting comets over #heroAlbumImage.
 * Zero external assets; respects prefers-reduced-motion, lite mode & visibility.
 */
class ObservatoryDiorama3D {
  #img;
  #host;
  #canvas;
  #gl;
  #program;
  #vao;
  #texColor;
  #texMask;
  #loc = {};
  #ready = false;
  #visible = false;
  #frame = 0;
  #startTime = 0;
  #lastDraw = 0;
  #hovering = false;
  #target = { x: 0, y: 0 };
  #current = { x: 0, y: 0 };
  #cachedWorld = '';
  #cachedTint = [0.55, 0.68, 1.0];
  #observer;

  init() {
    this.#img = document.getElementById('heroAlbumImage');
    this.#host = this.#img?.closest('.hero-art-photo');
    if (!this.#img || !this.#host) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'anext-observatory-gl';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-html2canvas-ignore', '');
    this.#host.appendChild(canvas);
    this.#canvas = canvas;

    try {
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'default' });
      if (!gl) return;
      this.#gl = gl;
      if (!this.#compile()) return;
    } catch {
      return;
    }

    const load = () => {
      if (this.#img.complete && this.#img.naturalWidth > 64) this.#uploadTextures();
    };
    this.#img.addEventListener('load', load);
    load();

    const hero = document.querySelector('.masthead') || this.#host;
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || reducedEffects()) return;
      this.#hovering = true;
      const r = this.#host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      this.#target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      this.#target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      this.#hovering = false;
      this.#target.x = 0;
      this.#target.y = 0;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      this.#observer = new IntersectionObserver(entries => {
        this.#visible = Boolean(entries[0]?.isIntersecting);
        this.#sync();
      }, { threshold: 0.05 });
      this.#observer.observe(this.#host);
    } else {
      this.#visible = true;
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => this.#resize()).observe(this.#host);
    }
    addEventListener('resize', () => this.#resize(), { passive: true });
    document.addEventListener('visibilitychange', () => this.#sync());
    motionPreference.addEventListener('change', () => this.#sync());
    for (const ev of ['motion-change', 'quality-change', 'capture-start', 'astral-atmosphere-change']) {
      addEventListener(ev, () => this.#sync());
    }
    const dialogObserver = new MutationObserver(() => this.#sync());
    dialogObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-quality'] });
    const previewEl = document.getElementById('preview');
    if (previewEl) {
      new MutationObserver(() => this.#sync()).observe(previewEl, { attributes: true, attributeFilter: ['class'] });
    }
  }

  #compile() {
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
      uniform sampler2D uColor;
      uniform sampler2D uMask;
      uniform vec2 uMouse;
      uniform float uTime;
      uniform float uAudio;
      uniform vec3 uWorldTint;
      in vec2 vUv;
      out vec4 fragColor;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      void main() {
        float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float safe = smoothstep(0.0, 0.035, edge);
        // Slight overscan (1.028) so 2.5D parallax never exposes clamped edges
        vec2 baseUv = (vUv - 0.5) / 1.028 + 0.5;
        vec3 mask = texture(uMask, baseUv).rgb;
        float depth = mask.r;
        float lantern = mask.g;
        float sky = mask.b;

        // Subtle organic camera drift + heavy luxury mouse inertia
        vec2 drift = vec2(sin(uTime * 0.42) * 0.16, cos(uTime * 0.31) * 0.12);
        vec2 cam = (uMouse + drift) * safe;
        vec2 parallax = cam * vec2(0.014, 0.009);

        // 6-step parallax occlusion refinement separating foreground cast from sky
        vec2 p = baseUv;
        for (int i = 0; i < 6; i++) {
          float d = texture(uMask, clamp(p, 0.002, 0.998)).r;
          p = mix(p, baseUv - parallax * (d - 0.38), 0.52);
        }
        p = clamp(p, 0.002, 0.998);

        vec3 col = texture(uColor, p).rgb;
        vec3 mSample = texture(uMask, p).rgb;
        lantern = mSample.g;
        sky = mSample.b;

        // 1. Twinkling celestial starlight in the night sky quadrant
        if (sky > 0.08) {
          vec2 starGrid = floor(p * vec2(260.0, 130.0));
          float rnd = hash21(starGrid);
          if (rnd > 0.992) {
            vec2 cellUv = fract(p * vec2(260.0, 130.0)) - 0.5;
            float dStar = length(cellUv);
            float twinkle = 0.45 + 0.55 * sin(uTime * (2.2 + rnd * 4.0) + rnd * 40.0);
            float starGlow = smoothstep(0.32, 0.02, dStar) * twinkle * sky;
            col += vec3(0.92, 0.96, 1.0) * starGlow * 0.65;
          }
        }

        // 2. Graceful shooting comet across the upper-left sky every ~6.5s
        float cycle = mod(uTime * 0.155, 1.0);
        if (cycle < 0.24 && sky > 0.05) {
          float prog = cycle / 0.24;
          vec2 head = vec2(0.08 + prog * 0.28, 0.10 + prog * 0.22);
          vec2 dir = normalize(vec2(0.28, 0.22));
          vec2 rel = p - head;
          float along = dot(rel, -dir);
          float perp = length(rel + dir * along);
          float tail = smoothstep(0.11, 0.0, along) * step(0.0, along) * smoothstep(0.0045, 0.0, perp);
          float fade = sin(prog * 3.14159);
          col += vec3(0.95, 0.97, 1.0) * tail * fade * sky * 1.15;
        }

        // 3. Volumetric Lunar & Observatory Dome God-Rays
        vec2 moonPos = vec2(0.125 - cam.x * 0.004, 0.18 - cam.y * 0.003);
        vec2 toMoon = p - moonPos;
        float moonDist = length(toMoon * vec2(1.6, 1.0));
        float rayAngle = atan(toMoon.y, toMoon.x);
        float shafts = 0.5 + 0.5 * sin(rayAngle * 7.0 + uTime * 0.25) * cos(rayAngle * 11.0 - uTime * 0.18);
        float lunarRay = exp(-moonDist * 3.1) * (0.55 + 0.45 * shafts) * (0.35 + 0.65 * sky);
        col += mix(vec3(0.72, 0.84, 1.0), uWorldTint, 0.35) * lunarRay * 0.14;

        // 4. Warm Breathing Lantern & Golden Dome Illumination
        float pulse = 0.78 + 0.22 * sin(uTime * 2.1 + p.x * 8.0) + uAudio * 0.35;
        col += vec3(1.0, 0.82, 0.48) * lantern * pulse * 0.19;

        fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`;

    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return false;
    const prog = gl.createProgram();
    gl.attachShader(prog, v);
    gl.attachShader(prog, f);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    this.#program = prog;

    for (const name of ['uColor', 'uMask', 'uMouse', 'uTime', 'uAudio', 'uWorldTint']) {
      this.#loc[name] = gl.getUniformLocation(prog, name);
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
    this.#texColor = makeTex();
    this.#texMask = makeTex();
    return true;
  }

  #buildObservatoryMask(img) {
    const w = 256, h = 128;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h);
    const d = data.data;
    const out = ctx.createImageData(w, h);
    const o = out.data;

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        const i = (y * w + x) * 4;
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;

        // Foreground cast sits on the sofa & terrace table (right-center & lower foreground)
        const sofaZone = Math.max(0, 1 - Math.hypot((nx - 0.62) * 1.45, (ny - 0.72) * 1.85));
        const tableCast = Math.max(0, 1 - Math.hypot((nx - 0.74) * 1.8, (ny - 0.36) * 2.1));
        const depth = Math.min(1, 0.12 + ny * 0.42 + sofaZone * 0.46 + tableCast * 0.28);

        // Warm golden lanterns, chandelier dome & teacup highlights
        const warm = Math.max(0, (r - b * 0.85)) * smoothstepJS(0.56, 0.92, luma);
        const lantern = Math.min(1, warm * 1.65);

        // Deep celestial night sky (upper-left quadrant behind balcony)
        const skyRegion = (1 - smoothstepJS(0.36, 0.54, nx)) * (1 - smoothstepJS(0.42, 0.68, ny));
        const isBlueDark = b > r * 1.08 && luma < 0.52 ? 1 : 0.25;
        const sky = Math.min(1, skyRegion * isBlueDark);

        o[i] = Math.round(depth * 255);
        o[i + 1] = Math.round(lantern * 255);
        o[i + 2] = Math.round(sky * 255);
        o[i + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
    return c;
  }

  #uploadTextures() {
    const gl = this.#gl;
    if (!gl || !this.#program) return;
    try {
      const mask = this.#buildObservatoryMask(this.#img);
      gl.bindTexture(gl.TEXTURE_2D, this.#texColor);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.#img);
      gl.bindTexture(gl.TEXTURE_2D, this.#texMask);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      this.#ready = true;
      this.#resize();
      this.#canvas.classList.add('is-ready');
      this.#sync();
    } catch {
      this.#ready = false;
    }
  }

  #resize() {
    if (!this.#canvas || !this.#host) return;
    const w = this.#host.clientWidth, h = this.#host.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.25);
    const rw = Math.round(w * dpr), rh = Math.round(h * dpr);
    if (this.#canvas.width !== rw || this.#canvas.height !== rh) {
      this.#canvas.width = rw;
      this.#canvas.height = rh;
    }
  }

  #worldRgb() {
    const world = window.AstralStudio?.effective?.().atmosphere || 'midnight';
    if (this.#cachedWorld === world) return this.#cachedTint;
    this.#cachedWorld = world;
    const map = {
      midnight: [0.55, 0.68, 1.0],
      ember: [1.0, 0.62, 0.36],
      abyss: [0.32, 0.78, 0.98],
      sakura: [1.0, 0.68, 0.86],
      shibuya: [0.58, 0.78, 0.96],
      midori: [0.56, 0.92, 0.68],
      hinode: [1.0, 0.78, 0.46],
      storm: [0.76, 0.62, 1.0],
      snow: [0.82, 0.94, 1.0]
    };
    this.#cachedTint = map[world] || map.midnight;
    return this.#cachedTint;
  }

  #canAnimate() {
    return this.#ready && this.#visible && !reducedEffects() &&
      !document.querySelector('dialog[open], .overlay.show, #preview.show');
  }

  #sync() {
    if (this.#canAnimate()) {
      if (!this.#startTime) this.#startTime = performance.now();
      if (!this.#frame) this.#frame = requestAnimationFrame(this.#tick);
    } else if (this.#frame) {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
    }
  }

  #tick = now => {
    this.#frame = 0;
    if (!this.#canAnimate()) return;
    this.#frame = requestAnimationFrame(this.#tick);
    // 60 FPS while hovering the Observatory, 30 FPS during ambient idle drift to preserve GPU headroom
    const minInterval = this.#hovering ? 16 : 33;
    if (this.#lastDraw && now - this.#lastDraw < minInterval) return;
    this.#lastDraw = now;

    const gl = this.#gl;
    if (!this.#canvas.width || !this.#canvas.height) this.#resize();
    if (!this.#canvas.width || !this.#canvas.height) return;

    this.#current.x += (this.#target.x - this.#current.x) * (this.#hovering ? 0.08 : 0.06);
    this.#current.y += (this.#target.y - this.#current.y) * (this.#hovering ? 0.08 : 0.06);

    const t = (now - this.#startTime) * 0.001;
    const bands = window.AstravaNext?.audio?.getBands?.() || { bass: 0, mid: 0 };
    const audio = bands.bass * 0.5 + bands.mid * 0.5;
    const [wr, wg, wb] = this.#worldRgb();

    gl.viewport(0, 0, this.#canvas.width, this.#canvas.height);
    gl.useProgram(this.#program);
    gl.bindVertexArray(this.#vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.#texColor);
    gl.uniform1i(this.#loc.uColor, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.#texMask);
    gl.uniform1i(this.#loc.uMask, 1);

    gl.uniform2f(this.#loc.uMouse, this.#current.x, this.#current.y);
    gl.uniform1f(this.#loc.uTime, t);
    gl.uniform1f(this.#loc.uAudio, audio);
    gl.uniform3f(this.#loc.uWorldTint, wr, wg, wb);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function smoothstepJS(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
