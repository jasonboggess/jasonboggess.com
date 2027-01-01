// Run with Node. Pass --browser for the Playwright motion checks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name));
const scripts = Array.from(
  read('index.html')
    .toString()
    .matchAll(/<script[^>]+src="([^"?]+)/g),
  (m) => m[1],
);
const gzip = (names) => names.reduce((n, name) => n + gzipSync(read(name)).length, 0);
const sizes = [
  ['Homepage JavaScript', scripts, 28],
  ['WebGL model and renderer', ['geometry.js', 'render.js', 'journey.js'], 14],
  ['Optics and wearable illustrations', ['lab.js', 'experiments.js'], 8],
  ['Personal projects', ['motion.js', 'demos.js'], 3],
];
for (const [label, files, budget] of sizes) {
  const bytes = gzip(files);
  console.log(label, bytes, 'gzip bytes');
  assert.ok(bytes <= budget * 1024, label + ' exceeded ' + budget + ' KiB');
}

async function checkMotion() {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 700 },
      reducedMotion: 'no-preference',
    });
    const origin = 'http://portfolio.test/';
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin + '/' !== origin) return route.abort();
      const file = path.resolve(
        root,
        url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : ''),
      );
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file))
        return route.fulfill({ status: 404 });
      return route.fulfill({ path: file });
    });
    await page.addInitScript(() => {
      window.metrics = { frames: 0, webgl: 0 };
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) =>
        raf((time) => {
          window.metrics.frames++;
          callback(time);
        });
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...opts) {
        if (type.startsWith('webgl')) window.metrics.webgl++;
        return original.call(this, type, ...opts);
      };
    });
    async function idle(label) {
      await page.waitForTimeout(250);
      await page.evaluate(() => {
        window.metrics.frames = 0;
      });
      await page.waitForTimeout(1000);
      const n = await page.evaluate(() => window.metrics.frames);
      console.log(label, n, 'animation callbacks in one idle second');
      assert.equal(n, 0, label);
    }
    const select = (mode) => page.selectOption('#motion-mode', mode);
    await page.goto(origin);
    await page.waitForFunction(() => window.metrics.frames >= 3, null, { timeout: 6000 });
    await page.click('#pause');
    await idle('Paused');
    await page.click('#pause');
    await page.waitForFunction(() => window.metrics.frames > 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
    await idle('System reduced motion');
    await select('static');
    await page.reload();
    assert.equal(await page.inputValue('#motion-mode'), 'static');
    assert.equal(await page.evaluate(() => window.metrics.webgl), 0);
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.querySelector('.stage')).position),
      'relative',
    );
    await idle('Static');
    await page.click('header [data-pillar=leadership]');
    await page.waitForFunction(
      () => document.querySelector('#leadership').getBoundingClientRect().top < 1,
    );
    await select('cinematic');
    await page.waitForFunction(() => window.metrics.frames >= 3);
    await select('reduced');
    await page.reload();
    assert.equal(await page.inputValue('#motion-mode'), 'reduced');
    await idle('Reduced');
    await page.goto(origin + 'projects/wearables/');
    await page.click('#connection');
    await page.click('#reply');
    assert.equal(await page.locator('.lab output').textContent(), 'Reply queued');
    await page.click('#connection');
    assert.equal(await page.locator('.lab output').textContent(), 'Delivered');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
if (process.argv.includes('--browser'))
  checkMotion().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
