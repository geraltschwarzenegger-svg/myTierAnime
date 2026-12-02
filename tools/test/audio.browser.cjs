/* Regression checks for the Settings music switch with the browser's autoplay policy enabled. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '../..');
const base = 'https://geraltschwarzenegger-svg.github.io/myTierAnime/';
const live = process.argv.includes('--live');
const types = {
  '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.css': 'text/css', '.svg': 'image/svg+xml', '.js': 'text/javascript'
};

async function serve(route) {
  const url = route.request().url();
  if (!url.startsWith(base)) return route.abort();
  const file = path.resolve(root, decodeURIComponent(new URL(url).pathname.slice('/myTierAnime/'.length)) || 'index.html');
  if (!file.startsWith(root + path.sep)) return route.abort();
  try {
    return await route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body: await fs.readFile(file) });
  } catch {
    return route.fulfill({ status: 404, body: '' });
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || '/usr/bin/chromium',
    args: ['--no-sandbox', '--autoplay-policy=user-gesture-required']
  });
  try {
    for (const mobile of [false, true]) {
      const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
      const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      if (!live) await page.route('**/*', serve);
      await page.addInitScript(() => {
        const NativeAudioContext = window.AudioContext;
        window.AudioContext = class extends NativeAudioContext {
          get state() { return window.blockTestAudio ? 'suspended' : super.state; }
          resume() { return window.blockTestAudio ? new Promise(() => {}) : super.resume(); }
        };
      });
      const press = locator => mobile ? locator.tap() : locator.click();
      const navigate = async () => {
        await page.goto(base + '?audio-toggle=' + (process.argv[3] || 'check'), { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.AstravaNext && document.querySelectorAll('#board .card').length === 77);
      };
      const settings = page.locator('#astravaSettingsDialog');
      const toggle = settings.getByRole('switch', { name: 'Фоновая музыка' });
      const openSettings = async () => {
        await press(page.locator('#asOpen'));
        await press(page.locator('[data-anext-open-settings]'));
        await settings.waitFor();
      };
      const expectAudio = async expected => {
        await page.waitForFunction(enabled => {
          const audio = AstravaNext.audio;
          const control = document.querySelector('[data-set-audio-toggle]');
          return audio.enabled === enabled && !audio.pending &&
            control.getAttribute('aria-checked') === String(enabled) &&
            (!enabled || (audio.ctx.state === 'running' && audio.seqTimer !== 0));
        }, expected);
      };
      await navigate();
      await openSettings();
      await expectAudio(false);
      if (mobile) {
        await press(toggle);
      } else {
        const bounds = await toggle.boundingBox();
        await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
        await page.mouse.down();
        // Keep the pointer held long enough for an erroneous pointerdown autoplay to finish.
        await page.waitForTimeout(300);
        assert.equal(await toggle.getAttribute('aria-checked'), 'false');
        await page.mouse.up();
      }
      await expectAudio(true);
      await press(settings.locator('[data-set-track]').last());
      await expectAudio(true);
      assert.equal(await settings.locator('[data-set-track]').last().getAttribute('aria-pressed'), 'true');
      await press(toggle);
      await expectAudio(false);
      assert.equal(await page.locator('#navMusicPill').getAttribute('aria-pressed'), 'false');
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.AstravaNext && document.querySelectorAll('#board .card').length === 77);
      await openSettings();
      await expectAudio(false);
      assert.equal(await page.evaluate(() => AstravaNext.audio.autoPlay), false);
      assert.equal(await settings.locator('[data-set-track]').last().getAttribute('aria-pressed'), 'true');

      await page.evaluate(() => { window.blockTestAudio = true; });
      await press(toggle);
      await page.waitForFunction(() => AstravaNext.audio.pending);
      await expectAudio(false);
      await page.getByText('Не удалось запустить звук. Попробуй нажать ещё раз.', { exact: true }).waitFor();
      await page.evaluate(() => { window.blockTestAudio = false; });
      await press(toggle);
      await expectAudio(true);

      await navigate();
      await press(page.locator('#historyBtn'));
      await page.waitForFunction(() => AstravaNext.audio.enabled && AstravaNext.audio.ctx?.state === 'running');
      assert.deepEqual(errors, []);
      console.log(`PASS ${mobile ? 'mobile' : 'desktop'} · first click, play/pause, track, reload, blocked audio retry`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
