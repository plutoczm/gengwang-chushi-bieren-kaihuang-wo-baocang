import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { test } from 'node:test';

const url = process.env.GAME_PREVIEW_URL ?? 'http://127.0.0.1:4184/';
const chrome = process.env.CHROME_PATH ?? [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);
const screenshots = process.env.GAME_SCREENSHOTS;
const memePreview = process.env.GAME_MEME_PREVIEW === '1';
const realFirstCrop = process.env.GAME_REAL_FIRST_CROP === '1';

async function waitFor(check, description, timeout = url.startsWith('https:') ? 16_000 : 7000) {
  const deadline = performance.now() + timeout;
  while (performance.now() < deadline) {
    const result = await check();
    if (result) return result;
    await pause(65);
  }
  throw Error(`Timed out waiting for ${description}`);
}

async function startBrowser(pageUrl = url) {
  assert(chrome, 'Set CHROME_PATH to a Chromium executable');
  const profile = await mkdtemp(join(tmpdir(), 'wu-village-browser-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'];
  const process = spawn(chrome, args, { stdio: 'ignore' });
  const cleanup = async () => {
    if (process.exitCode === null && process.signalCode === null) {
      const closed = new Promise((resolve) => process.once('close', resolve));
      process.kill();
      await closed;
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 4 });
  };
  try {
    let error;
    process.on('error', (reason) => { error = reason; });
    const port = await waitFor(async () => {
      if (error) throw error;
      try {
        const port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0].trim();
        return /^\d+$/.test(port) ? port : undefined;
      } catch (error) {
        if (error.code !== 'ENOENT' && error.code !== 'EBUSY') throw error;
      }
    }, 'Chrome DevTools');
    const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
    const socket = new WebSocket(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    let nextId = 0;
    const pending = new Map();
    const errors = [];
    socket.addEventListener('message', ({ data }) => {
      const { id, method, params, result, error } = JSON.parse(data);
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(`${params.entry.url ?? ''} ${params.entry.text}`.trim());
      const call = pending.get(id);
      if (!call) return;
      pending.delete(id);
      if (error) call.reject(Error(error.message));
      else call.resolve(result);
    });
    socket.addEventListener('close', () => {
      for (const call of pending.values()) call.reject(Error('Chrome DevTools connection closed'));
      pending.clear();
    });
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (fn, ...args) => {
      const { result, exceptionDetails } = await cdp('Runtime.evaluate', {
        expression: `(${fn})(${args.map((arg) => JSON.stringify(arg)).join(',')})`, returnByValue: true, awaitPromise: true,
      });
      if (exceptionDetails) throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    const viewport = (width, height) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    const key = async (key, code, modifiers = 0, hold = 0, keyCode = 0) => {
      await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, modifiers, windowsVirtualKeyCode: keyCode });
      if (hold) await pause(hold);
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, modifiers, windowsVirtualKeyCode: keyCode });
    };
    const mouse = (type, x, y, pressed = false) => cdp('Input.dispatchMouseEvent', {
      type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: pressed ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1,
    });
    await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable'].map((method) => cdp(method)));
    await viewport(1440, 900);
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${function () {
      const wallTime = Date.now.bind(Date);
      Date.now = () => wallTime() + Number(sessionStorage.getItem('test-clock') ?? 0);
      window.advance = (ms) => sessionStorage.setItem('test-clock', String(ms + Number(sessionStorage.getItem('test-clock') ?? 0)));
      window.save = () => JSON.parse(localStorage.getItem('wu-village.save'));
      window.clickGame = (selector, random) => {
        const control = document.querySelector(selector);
        if (!control || control.hidden || control.disabled) throw Error(`Cannot click ${selector}`);
        const original = Math.random;
        if (random !== undefined) Math.random = () => random;
        try { control.click(); } finally { Math.random = original; }
      };
    }})();` });
    await cdp('Page.navigate', { url: pageUrl });
    return { cdp, evaluate, viewport, key, mouse, errors, cleanup };
  } catch (error) {
    await cleanup();
    throw error;
  }
}

async function selectDestination(click, area) {
  await click('#map-toggle');
  await click(`[data-atlas="${area}"]`);
}

async function travelByMap(click, area) {
  await selectDestination(click, area);
  await click('#teleport');
}

async function toggleMotion(click) {
  await click('#settings-toggle');
  await click('#panel[data-panel-name="settings"][open] #motion-toggle');
  await click('#panel[data-panel-name="settings"][open] .close-button');
}

test('the loading illustration is visible before Phaser starts', async (t) => {
  const { cdp, evaluate, cleanup } = await startBrowser();
  t.after(cleanup);
  await cdp('Network.enable');
  await cdp('Network.setBlockedURLs', { urls: ['*/assets/index-*.js'] });
  await cdp('Page.reload', { ignoreCache: true });
  await waitFor(() => evaluate(() => {
    const image = document.querySelector('#loading-screen:not([hidden]) img');
    return image?.naturalWidth > 0 && !document.querySelector('#game-view canvas');
  }), 'loading illustration with the game script delayed');
  if (screenshots) {
    await mkdir(screenshots, { recursive: true });
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, '00-loading.png'), Buffer.from(data, 'base64'));
  }
  await cdp('Network.setBlockedURLs', { urls: [] });
  await cdp('Page.reload', { ignoreCache: true });
  await waitFor(() => evaluate(() => document.querySelector('#loading-screen')?.hidden && !document.querySelector('#opening')?.hidden), 'transition from loading to opening');
});

test('desktop production opening, independent management, travel, and the rebuilt sect', { timeout: realFirstCrop ? 290_000 : 110_000 }, async (t) => {
  const { cdp, evaluate, viewport, key, mouse, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const capture = async (name) => {
    if (!screenshots) return;
    await evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, `${name}.png`), Buffer.from(image.data, 'base64'));
  };
  const click = (selector, random) => evaluate((selector, random = undefined) => clickGame(selector, random ?? undefined), selector, random ?? null);
  const shown = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const text = (selector) => evaluate((selector) => document.querySelector(selector)?.textContent, selector);
  const state = () => evaluate(() => save());
  const until = (selector) => waitFor(() => shown(selector), selector);
  const close = async () => { await key('Escape', 'Escape', 0, 0, 27); };
  const playArea = '#area-action';
  const dismiss = '#guide-dismiss';
  const clock = (ms) => evaluate((ms) => advance(ms), ms);
  const reload = async () => {
    await cdp('Page.reload');
    await waitFor(() => shown('#world-hud'), 'world after reload');
  };
  const captureArrival = async (area) => {
    if (!screenshots) return;
    await waitFor(async () => (await state()).area === area, `current area ${area}`);
    await evaluate(async () => {
      const arrivalAnimations = document.querySelector('.game-view').getAnimations().filter((animation) =>
        Number.isFinite(animation.effect?.getComputedTiming().endTime));
      await Promise.allSettled(arrivalAnimations.map((animation) => animation.finished));
    });
    await capture(`area-${area}`);
  };
  const enterArea = async (area, evidence = false) => {
    await travelByMap(click, area);
    await until('#travel-dialog[open]');
    const { travel } = await state();
    assert(travel.arrivesAt - travel.startedAt >= 2000 && travel.arrivesAt - travel.startedAt <= 5000);
    await waitFor(async () => (await state()).area === area, `arrival in ${area}`);
    if (evidence) await captureArrival(area);
  };
  const reset = async (confirm) => {
    await click('#map-markers [data-panel="house"]');
    await until('#panel[data-panel-name="house"][open]');
    await click('#panel-body [data-panel="save"]');
    await click('[data-restart]');
    const before = await state();
    await click(`#restart-dialog button[value="${confirm ? 'restart' : 'cancel'}"]`);
    return before;
  };

  const allMemeFrames = (name, count = 3) => waitFor(() => evaluate(({ name, count }) => window.memeDraws?.[`${name}-frames`]?.size >= count, { name, count }), `${name} displayed ${count} frames`);
  const mountNames = ['cow', 'penguin', 'duck', 'dog', 'cat'];
  {
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${function () {
      window.memeDraws = {};
      const names = new WeakMap();
      const blobs = new Map();
      const descriptor = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'response');
      Object.defineProperty(XMLHttpRequest.prototype, 'response', { ...descriptor, get() {
        const value = descriptor.get.call(this);
        const opening = this.responseURL.match(/(possum-lookaround|kungfu-sequence)-[\w-]{8}\.webp$/)?.[1];
        const name = opening === 'possum-lookaround' ? 'possum-frames'
          : opening === 'kungfu-sequence' ? 'kungfu-frames'
            : this.responseURL.match(/meme-((?:cow|penguin|duck|dog|cat)(?:-frames)?)-[\w-]{8}\.webp$/)?.[1];
        if (name && value instanceof Blob) names.set(value, name);
        return value;
      } });
      const createUrl = URL.createObjectURL;
      URL.createObjectURL = (value) => {
        const url = createUrl(value);
        if (names.has(value)) blobs.set(url, names.get(value));
        return url;
      };
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
        const name = blobs.get(image.src);
        if (name?.endsWith('-frames') && args.length === 8 && args[2] === 336) {
          (window.memeDraws[name] ??= new Set()).add(args[0] / 336);
        }
        return draw.call(this, image, ...args);
      };
    }.toString()})();` });
    await cdp('Page.reload');
    await allMemeFrames('possum', 4);
  }
  await until('#opening');
  assert.equal(await evaluate(() => performance.getEntriesByType('resource').some(({ name }) =>
    /\/(?:farm-low-bloom-day|hero-frames|market-street-day|ranch-low-bloom-day|build-low-bloom-day|sect-gate|meme-cow|market-stall-vignette|seed-delivery-bag)-/.test(new URL(name).pathname))), false);
  assert.match(await text('#opening-line'), /五百块下品灵石/);
  await capture('01-window');
  await click('#enter-village');
  assert.equal(await text('#opening-title'), '记忆封存');
  await click('#enter-village');
  assert.match(await text('#opening-line'), /oi，小子，你总算醒了！/);
  await pause(650);
  await capture('02-opening-leap');
  await allMemeFrames('kungfu', 6);
  await capture('02-opening-landing');
  await click('#enter-village');
  await until('#world-hud');
  const opening = await state();
  assert.equal(opening.spiritStones, 500);
  assert.equal(opening.inventory.gearFruit, 1);
  await click(dismiss);
  const beforeCancel = await reset(false);
  await until('#panel[open]');
  assert.deepEqual(await state(), beforeCancel);
  await close();
  await reset(true);
  await until('#opening');
  await click('#skip-opening');
  await until('#world-hud');
  const skipped = await state();
  assert.deepEqual({ ...skipped, worldStartedAt: null }, { ...opening, worldStartedAt: null });
  if (await shown(dismiss)) await click(dismiss);
  assert.equal(await evaluate(() => document.querySelector('.game-view canvas').width), 1440);
  assert.equal(await evaluate(() => document.querySelector('.map').getBoundingClientRect().width), 1440);
  await capture('08-unified-village');
  const start = skipped.player.x;
  await key('d', 'KeyD', 0, 220, 68);
  await waitFor(async () => (await state()).player.x > start, 'WASD movement and save');
  await mouse('mouseMoved', 590, 664);
  await mouse('mousePressed', 590, 664, true);
  await mouse('mouseReleased', 590, 664);
  await waitFor(async () => (await state()).player.x < start, 'click-to-walk');

  await click(playArea);
  assert.match(await text('[data-first-sale-hint]'), /播一批蒜苔/);
  await click('[data-plant="0"]', 0);
  assert.match(await text('[data-first-sale-hint]'), /正在生长/);
  const planted = await state();
  assert.equal(planted.spiritStones, 495);
  assert.equal(planted.business.plots[0].readyAt - planted.business.plots[0].plantedAt, 180_000);
  assert.equal(planted.business.plots[0].trouble, null);
  assert.match(await text('[data-crop-status]'), /已播种/);
  await click('[data-panel="almanac"]');
  assert.equal(await evaluate(() => document.querySelectorAll('.crop-index li img[src^="data:image/png"]').length), 30);
  assert.match(await text('.crop-index li'), /蒜苔.*已种植.*种子 5.*参考价 3.*成熟 3 分钟 · 产 3 件/);
  await capture('03-almanac');
  await close();
  await reload();
  await until('#world-hud');
  await click(playArea);
  assert.equal(await evaluate(() => document.querySelector('[data-harvest="0"]').disabled), true);
  if (!realFirstCrop) await clock(80_000);
  await waitFor(async () => (await text('[data-crop-status]')).includes('生长中'), 'growing crop', realFirstCrop ? 50_000 : 7000);
  await close();
  await capture('04-field-growing');
  if (!realFirstCrop) await clock(102_000);
  await reload();
  await until('#world-hud');
  await click(playArea);
  await waitFor(async () => (await text('[data-crop-status]')).includes('已成熟'), 'mature crop', realFirstCrop ? 158_000 : 7000);
  assert.match(await text('[data-first-sale-hint]'), /成熟了/);
  assert.equal(await evaluate(() => document.querySelector('[data-plot="0"] .crop-growth').value), 100);
  await click('[data-harvest="0"]');
  assert.match(await text('[data-first-sale-hint]'), /已入囊.*参考价/);
  assert(await shown('[data-first-sale-hint] + [data-panel="stall"][data-walk]'));
  assert.equal((await state()).inventory.goods['crop-0'], 3);
  assert.equal((await state()).inventory.fertilizer, 1);
  assert.match(await text('[data-receipt="harvest"]'), /蒜苔.*\+3 入囊/);
  await capture('harvest-receipt');
  await close();

  await key('m', 'KeyM', 0, 0, 77);
  await until('#world-map[open]');
  assert.equal(await text('#map-title'), '吴家村大地图');
  assert(await evaluate(() => {
    const rect = document.querySelector('#world-map').getBoundingClientRect();
    return rect.width === innerWidth && rect.height === innerHeight && !document.querySelector('#expand-map');
  }));
  await waitFor(() => evaluate(() => document.querySelector('#atlas-art').naturalWidth > 0), 'four-region atlas painted');
  await click('[data-atlas="ranch"]');
  assert.equal(await evaluate(() => document.querySelector('#teleport').disabled), true);
  await click('[data-atlas="market"]');
  await until('.chosen-route');
  await capture('05-map');
  await click('#teleport');
  await until('#travel-dialog[open]');
  assert.equal((await state()).area, 'farm');
  await reload();
  await waitFor(() => evaluate(() => save()?.area === 'market' || !!document.querySelector('#travel-dialog[open]')), 'resumed travel state');
  if (await shown('#travel-dialog[open]')) await waitFor(async () => (await state()).area === 'market', 'resumed travel arrival');
  await captureArrival('market');
  await waitFor(() => evaluate(() => performance.getEntriesByType('resource').some(({ name }) =>
    /\/market-street-day-/.test(new URL(name).pathname))), 'market background loaded during travel');
  await click(playArea);
  await waitFor(() => evaluate(() => document.querySelector('.stall-vignette-art')?.naturalWidth === 1080), 'stall illustration decoded');
  await capture('stall-before');
  await click('[data-pricing] button[value="sell"]', .95);
  assert.equal(await evaluate(() => save().business.sales), 1);
  if (screenshots) {
    const tradeVisual = '.trade-visual[data-trade]';
    await until(tradeVisual);
    await capture('stall-trade');
    await waitFor(() => evaluate((selector) => {
      const visual = document.querySelector(selector);
      return !visual?.getAnimations({ subtree: true }).some((animation) =>
        animation.playState === 'running' && Number.isFinite(animation.effect?.getComputedTiming().endTime));
    }, tradeVisual), 'trade animation to finish');
  }
  assert.equal((await state()).spiritStones, 504);
  assert.equal((await state()).business.lastSale.revenue, 9);
  assert.match(await text('.trade-receipt'), /蒜苔\s*×3.*入账\s*9/);
  await capture('stall-trade-result');
  if (realFirstCrop) {
    const elapsed = await evaluate((plantTime) => Date.now() - plantTime, planted.business.plots[0].plantedAt);
    assert(elapsed >= 180_000 && elapsed < 300_000);
    t.diagnostic(`First crop to sale using wall time: ${(elapsed / 1000).toFixed(1)} s`);
  }
  assert.equal((await state()).story.step, 'fruit');
  await close();
  await key('M', 'KeyM', 8, 0, 77);
  await until('#world-map[open]');
  await close();
  await enterArea('build');
  await click(playArea);
  await click('[data-build-fence]');
  assert.equal((await state()).town.farmFence, true);
  await close();
  await enterArea('farm');
  await click(playArea);
  assert.equal(await shown('[data-first-sale-hint]'), false);
  await click('[data-plant="0"]', .01);
  await click('[data-plant="1"]', .07);
  await click('[data-plot="0"] [data-tend="water"]');
  await click('[data-plot="0"] [data-tend="fertilizer"]');
  const cared = await state();
  assert(cared.business.plots[0].watered && cared.business.plots[0].fertilized);
  assert.equal(cared.inventory.fertilizer, 0);
  await capture('06-farm-care');
  await reload();
  assert.deepEqual((await state()).business.plots, cared.business.plots);
  await click(playArea);
  const troubleDelta = await evaluate(() => {
    const plots = save().business.plots.slice(0, 2);
    return Math.max(...plots.map((plot) => plot.trouble ? plot.trouble.at - Date.now() + 1_000 : 0));
  });
  await clock(troubleDelta);
  await until('[data-plot="0"] [data-tend="weed"]');
  await until('[data-plot="1"] [data-tend="pest"]');
  await click('[data-plot="0"] [data-tend="weed"]');
  await click('[data-plot="1"] [data-tend="pest"]');
  assert((await state()).business.plots.slice(0, 2).every((crop) => crop.trouble.cleared));
  await clock(121_000);
  await until('[data-plot="0"][data-stage="mature"]');
  await close();
  await capture('07-field-harvest');
  await click(playArea);
  await click('[data-harvest="0"]');
  await click('[data-harvest="1"]');
  await click('[data-plant="0"]', .9);
  await clock(182_000);
  await until('[data-plot="0"][data-stage="mature"]');
  await click('[data-harvest="0"]');
  assert.equal((await state()).town.blueprints, 1);
  assert.equal((await state()).inventory.gearFruit, 1);
  await close();

  await enterArea('build');
  await click(playArea);
  await click('[data-build-tea]');
  assert.equal((await state()).story.step, 'fruit');
  assert.match(await text('[data-receipt="building"]'), /已落成/);
  await capture('build-completed');
  await close();
  assert.equal(await text('#home-shortcut'), '回主屋');
  await click('#home-shortcut');
  await until('#travel-dialog[open]');
  await until('#panel[data-panel-name="house"][open]');
  assert.equal((await state()).area, 'farm');
  assert((await state()).player.x >= 945, 'cross-area return brings the avatar to the courtyard');
  await capture('inventory');
  if (screenshots) {
    await click('.fruit-index summary');
    await until('.fruit-index[open] li:last-child');
    await evaluate(() => document.querySelector('.fruit-index summary').scrollIntoView({ block: 'start', behavior: 'instant' }));
    await capture('fruit-almanac');
    await click('.fruit-index summary');
  }
  await click('#panel-body [data-panel="journal"]');
  await click('[data-use-gear]');
  await click('#panel-body [data-panel="construction"]');
  await until('#panel[data-panel-name="construction"][open]');
  await click('#panel-body [data-panel="tea"]');
  await click('[data-tea-clue]');
  await click('#panel-body [data-panel="clue"]');
  await click('[data-investigate]');
  assert.equal((await state()).story.step, 'enemy');
  assert.equal((await state()).story.step, 'enemy');
  await click('[data-find-enemy]');
  assert.equal((await state()).story.step, 'ranch');
  await close();
  await enterArea('ranch', true);
  await click(playArea);
  assert.equal(await evaluate(() => [...document.querySelectorAll('#panel-body [data-mount]')].every((button) => button.disabled)), true);
  if (memePreview) {
    await waitFor(() => evaluate(() => {
      const portraits = [...document.querySelectorAll('.mount-choice img')];
      return portraits.length === 5 && portraits.every((image) => {
        const portrait = image.getBoundingClientRect();
        const frame = image.parentElement.getBoundingClientRect();
        return image.naturalWidth > 0 && portrait.width > 0 && portrait.height > 0 && portrait.bottom <= frame.bottom;
      });
    }), 'all five spirit portraits, including locked mounts');
    await capture('ranch-portraits');
  }
  await evaluate(() => {
    const fixture = save();
    fixture.business.xp = 49;
    fixture.ranch.mount = null;
    localStorage.setItem('wu-village.save', JSON.stringify(fixture));
  });
  await reload();
  await until('#world-hud');
  await click(playArea);
  await until('#panel[data-panel-name="ranch"][open]');
  await click('[data-mount="duck"]');
  if (!await shown('[data-mount="dog"]')) await click(playArea);
  await click('[data-mount="dog"]');
  assert.equal((await state()).ranch.mount, 'dog');
  await until('#mount-status:not([hidden])');
  await capture('ranch-ridden');
  if (!await shown('[data-party="dog"]')) await click(playArea);
  await click('[data-party="dog"]');
  await click('[data-begin-battle]');
  if (memePreview) {
    await waitFor(() => evaluate(() => document.querySelector('.battle-row [data-mount-art="dog"] img')?.naturalWidth > 0), 'battle portrait');
    await capture('battle-portrait');
  }
  await click('[data-attack="dog"]');
  assert.equal((await state()).ranch.battle.turn, 1);
  await reload();
  await click(playArea);
  await click('[data-begin-battle]');
  for (let turn = 0; turn < 3; turn++) await click('[data-attack="dog"]');
  const won = await state();
  assert.equal(won.story.step, 'revenge');
  assert.equal(won.effects.cultivation, 5);
  await waitFor(() => evaluate(() => document.querySelector('.story-illustration')?.naturalWidth > 0), 'revenge illustration decoded');
  await capture('story-revenge');
  await click('[data-panel="pact"]');
  await click('[data-sect-action="trace"]');
  await click('[data-sect-action="command"]');
  assert.equal((await state()).story.step, 'trial');
  assert.equal((await state()).effects.cultivation, 5);
  await reload();
  await click(playArea);
  await click('[data-panel="pact"]');
  await waitFor(() => evaluate(() => document.querySelector('.story-illustration')?.naturalWidth > 0), 'pact illustration decoded');
  await capture('story-pact');
  await click('[data-sect-action="listen"]');
  assert.equal((await state()).effects.cultivation, 8);
  await close();
  await click('#settings-toggle');
  await until('#panel[data-panel-name="settings"][open]');
  await capture('settings');
  const soundBefore = await evaluate(() => document.querySelector('#sound-toggle').getAttribute('aria-pressed'));
  await click('#sound-toggle');
  await click('#motion-toggle');
  assert.equal(await evaluate(() => document.querySelector('.game-shell').classList.contains('reduced-motion')), true);
  await close();
  await reload();
  assert.equal(await evaluate(() => document.querySelector('#motion-toggle').getAttribute('aria-pressed')), 'true');
  assert.notEqual(await evaluate(() => document.querySelector('#sound-toggle').getAttribute('aria-pressed')), soundBefore);
  assert.equal(await shown('#sound-toggle'), false);
  await capture('reduced-motion');
  await viewport(1024, 600);
  await waitFor(() => evaluate(() => document.querySelector('canvas').width === 1024), 'full-width canvas resize');
  await click(playArea);
  assert.equal(await evaluate(() => document.querySelector('#panel').contains(document.activeElement)), true);
  await close();
  await viewport(1440, 900);
  await waitFor(() => evaluate(() => document.querySelector('canvas').width === 1440), 'desktop viewport restored');
  await viewport(1366, 768);
  await waitFor(() => evaluate(() => document.querySelector('canvas').width === 1366), 'shop viewport resized');
  const beforeShop = await state();
  await click('#shop-toggle');
  await until('#panel[data-panel-name="shop"][open]');
  assert.equal((await state()).area, beforeShop.area);
  assert.deepEqual((await state()).player, beforeShop.player);
  assert.equal(await shown('#travel-dialog[open]'), false);
  await click('[data-shop-group="fruit"]');
  await until('[data-shop-category="fruit"]');
  await click('[data-shop-group="stall"]');
  await until('[data-shop-category="stall"] .shop-product');
  await waitFor(() => evaluate(() => document.querySelector('.shop-vignette')?.naturalWidth > 0), 'shop vignette decoded');
  await capture('shop-cards');
  await click('[data-shop-group="tool"]');
  await click('[data-shop-select="fertilizer"]');
  assert.match(await text('.shop-detail'), /缩短剩余成长时间/);
  const beforePurchase = await state();
  await click('[data-buy="fertilizer"]');
  assert.equal((await state()).spiritStones, beforePurchase.spiritStones - 2);
  assert.equal((await state()).inventory.fertilizer, beforePurchase.inventory.fertilizer + 1);
  assert.match(await text('[data-receipt="purchase"]'), /肥料.*已放入行囊.*−2 下品/);
  await capture('shop-purchase');
  await click('[data-shop-group="blueprint"]');
  await click('[data-buy="teahouse-plan"]');
  await close();
  await enterArea('build', true);
  await click(playArea);
  await click('[data-build-tea]');
  assert.equal((await state()).town.teahouses, 2);
  await click('[data-panel="sect"]');
  await click('[data-sect-action="raise"]');
  assert.equal((await state()).story.step, 'dedication');
  await reload();
  const sectGate = '#map-markers [data-panel="clue"][aria-label="御兽宗山门"]';
  await until(sectGate);
  assert(await evaluate(() => performance.getEntriesByType('resource').some(({ name }) => /\/sect-gate(?:-[\w-]+)?\.webp/.test(new URL(name).pathname))));
  await capture('story-gate');
  await click(sectGate);
  await until('[data-sect-action="welcome"]');
  await click('[data-sect-action="welcome"]');
  assert.equal((await state()).story.step, 'restored');
  assert.equal((await state()).effects.cultivation, 8);
  await capture('story-sect');
  await close();
  await toggleMotion(click);
  assert.equal(await evaluate(() => document.querySelector('#motion-toggle').getAttribute('aria-pressed')), 'false');
  if (memePreview) {
    await enterArea('ranch');
    await evaluate(() => {
      const fixture = save();
      fixture.business.xp = 49;
      fixture.ranch.mount = null;
      localStorage.setItem('wu-village.save', JSON.stringify(fixture));
    });
    await reload();
    for (const name of mountNames) await allMemeFrames(name);
    await capture('ranch-all-spirits');
    await click(playArea);
    assert.equal(await evaluate(() => [...document.querySelectorAll('#panel-body [data-mount]')].every((button) => !button.disabled)), true);
    assert.equal(await evaluate(() => document.querySelectorAll('#panel-body [data-party], #panel-body [data-begin-battle]').length), 0);
    await close();
    await toggleMotion(click);
    await reload();
    await until('#world-hud');
    await pause(4100);
    const staticFrames = await evaluate((names) => names.map((name) => [...window.memeDraws[`${name}-frames`]]), mountNames);
    assert.deepEqual(staticFrames, mountNames.map(() => [0]));
    await capture('ranch-reduced-motion');
  }
  assert.deepEqual(errors, []);
});


test('a guided stall trip survives clock rollback and reload, and quotes preview the submitted price', async (t) => {
  const { cdp, evaluate, key, cleanup } = await startBrowser();
  t.after(cleanup);
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const shown = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const until = (selector) => waitFor(() => shown(selector), selector);
  await until('#skip-opening');
  await click('#skip-opening');
  await until('#world-hud:not([hidden])');
  await click('#guide-dismiss');
  await click('#area-action');
  await click('[data-plant="0"]');
  await evaluate(() => advance(181_000));
  await until('[data-plot="0"][data-stage="mature"]');
  await click('[data-harvest="0"]');
  await click('[data-rumor-command="open"]');
  await until('[data-rumor-choice]');
  await evaluate(() => advance(15 * 60_000));
  await waitFor(async () => !await shown('[data-rumor-choice]'), 'expired rumor options removed');
  assert.match(await evaluate(() => document.querySelector('.panel-feedback').textContent), /过了时辰/);
  await key('Escape', 'Escape', 0, 0, 27);
  await waitFor(async () => !await shown('#panel[open]'), 'rumor panel closed');

  await click('#area-action');
  await click('.first-sale-guide [data-panel="stall"]');
  await until('#travel-dialog[open]');
  await evaluate(() => advance(-3600_000));
  await key('Escape', 'Escape', 0, 0, 27);
  assert(await shown('#travel-dialog[open]'));
  await cdp('Page.reload');
  await until('#panel[data-panel-name="stall"][open]');
  const editPrice = (value) => evaluate((value) => {
    const price = document.querySelector('#stall-price');
    price.value = value;
    price.dispatchEvent(new Event('input', { bubbles: true }));
    return document.querySelector('[data-stall-chance]').textContent;
  }, value);
  assert.equal(await editPrice('30'), '29%');
  assert.equal(await editPrice('0'), '—');
  assert.equal(await editPrice('3'), '100%');
  await click('[data-pricing] button[value="sell"]');
  assert.equal(await evaluate(() => save().business.lastSale.revenue), 9);
});



test('a cashless player delivers the seed bag, gets paid once and can sow', async (t) => {
  const { cdp, evaluate, key, cleanup } = await startBrowser();
  t.after(cleanup);
  const click = (selector, roll) => evaluate((selector, roll) => clickGame(selector, roll ?? undefined), selector, roll ?? null);
  const shown = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const until = (selector) => waitFor(() => shown(selector), selector);
  const arrived = (area) => waitFor(() => evaluate((area) => save().area === area && !document.querySelector('#travel-dialog').open, area), area);
  await until('#skip-opening');
  await click('#skip-opening');
  await until('#world-hud:not([hidden])');
  await click('#guide-dismiss');
  await travelByMap(click, 'market');
  await arrived('market');
  await click('#map-markers [data-panel="gamble"]');
  await until('[data-wager="500"]');
  await click('[data-wager="500"]');
  await until('[data-wager-guess="odd"]');
  await click('[data-wager-guess="odd"]', .8);
  await until('.wager-result');
  assert.equal(await evaluate(() => save().spiritStones), 0);
  await key('Escape', 'Escape', 0, 0, 27);
  await waitFor(async () => !await shown('#panel[open]'), 'wager panel closed');
  await travelByMap(click, 'farm');
  await arrived('farm');
  await click('#area-action');
  assert.match(await evaluate(() => document.querySelector('[data-first-sale-hint]').textContent), /送种袋的短工/);
  await click('.first-sale-guide [data-resident="keeper"]');
  await until('[data-start-seed-delivery]');
  await waitFor(() => evaluate(() => document.querySelector('.seed-work-offer img')?.naturalWidth === 192), 'seed bag illustration decoded');
  await click('[data-start-seed-delivery]');
  assert.equal(await evaluate(() => save().seedDelivery), true);
  assert.equal(await evaluate(() => save().spiritStones), 0);
  await cdp('Page.reload');
  await until('#world-hud:not([hidden])');
  await click('#map-markers [data-resident="keeper"]');
  await until('#panel[data-panel-name="resident"][open] [data-panel="farm"][data-walk]');
  await click('#panel[data-panel-name="resident"][open] [data-panel="farm"][data-walk]');
  await until('[data-deliver-seed-bag]');
  await click('[data-deliver-seed-bag]');
  assert.equal(await evaluate(() => save().seedDelivery), false);
  assert.equal(await evaluate(() => save().spiritStones), 5);
  assert.equal(await shown('[data-deliver-seed-bag]'), false);
  await click('[data-plant="0"]');
  assert.equal(await evaluate(() => save().business.plots[0].id), 0);
  assert.equal(await evaluate(() => save().spiritStones), 0);
});

test('another tab can take over the save without a false purchase receipt', async (t) => {
  const { cdp, evaluate, cleanup } = await startBrowser();
  t.after(cleanup);
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  await waitFor(() => evaluate(() => !document.querySelector('#opening').hidden), 'opening');
  await click('#skip-opening');
  await waitFor(() => evaluate(() => !document.querySelector('#world-hud').hidden), 'village');
  if (await evaluate(() => !document.querySelector('#first-guide').hidden)) await click('#guide-dismiss');
  await click('#shop-toggle');
  await click('[data-shop-select="accelerator"]');
  await cdp('Runtime.evaluate', {
    userGesture: true,
    expression: `(() => {
      const other = window.open('about:blank', 'newer-village-save');
      const next = save();
      next.spiritStones = 495;
      other.localStorage.setItem('wu-village.save', JSON.stringify(next));
      other.close();
      clickGame('[data-buy="accelerator"]');
    })()`,
  }).then(({ exceptionDetails }) => assert.equal(exceptionDetails, undefined));
  await waitFor(() => evaluate(() => document.querySelector('#save-conflict').open), 'save conflict');
  assert.deepEqual(await evaluate(() => ({
    stones: save().spiritStones,
    tools: save().inventory.accelerators,
    receipt: !!document.querySelector('[data-receipt="purchase"]'),
  })), { stones: 495, tools: 0, receipt: false });
  await click('#reload-save');
  await waitFor(() => evaluate(() => !document.querySelector('#world-hud').hidden
    && !document.querySelector('#save-conflict').open && document.querySelector('#balance').textContent === '495'), 'latest save reloaded');
  const { exceptionDetails } = await cdp('Runtime.evaluate', {
    userGesture: true,
    expression: `(() => {
      const other = window.open('about:blank', 'newer-village-save');
      const next = save();
      next.spiritStones = 490;
      other.localStorage.setItem('wu-village.save', JSON.stringify(next));
      other.close();
    })()`,
  });
  assert.equal(exceptionDetails, undefined);
  await waitFor(() => evaluate(() => document.querySelector('#save-conflict').open), 'save conflict from storage notification');
});

test('wager stages, fair dice, single settlement, refresh, and reopening', { timeout: 60_000 }, async (t) => {
  const { cdp, evaluate, viewport, key, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const capture = async (name) => {
    if (!screenshots) return;
    await evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, `${name}.png`), Buffer.from(image.data, 'base64'));
  };
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const text = (selector) => evaluate((selector) => document.querySelector(selector)?.textContent, selector);
  const until = (selector) => waitFor(() => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector), selector);
  const ledger = () => evaluate(() => {
    const { spiritStones, gamble } = save();
    return { spiritStones, ...gamble };
  });
  const dice = () => evaluate(() => [...document.querySelectorAll('.wager-die')].map((die) => Number(die.dataset.face)));
  const reloadTable = async () => {
    await cdp('Page.reload');
    await pause(850);
    await openTable();
  };
  const streetDoor = '#map-markers [data-panel="gamble"]';
  const openTable = async () => {
    await until(streetDoor);
    await click(streetDoor);
    await until('#panel[data-panel-name="gamble"][open]');
    assert.equal(await evaluate(() => save().area), 'market');
  };
  const closeTable = async () => {
    await key('Escape', 'Escape', 0, 0, 27);
    await waitFor(() => evaluate(() => !document.querySelector('#panel').open), 'wager dialog closed');
  };
  const stake = '[data-wager="5"]';
  const rules = '.wager-help summary';
  const phase = (name) => `.wager-table[data-phase="${name}"]`;

  await viewport(1280, 720);
  await until('#skip-opening');
  await click('#skip-opening');
  await until('#map-toggle');
  await travelByMap(click, 'market');
  await waitFor(() => evaluate(() => save().area === 'market' && !document.querySelector('#travel-dialog').open), 'market street arrival');
  await capture('market-street');
  await openTable();
  assert(await evaluate(() => save().player.x > 1080));
  assert.doesNotMatch(await text('.wager-table'), /50%|资金盘/);
  assert.deepEqual(await evaluate(() => [...document.querySelectorAll('[data-wager]')].map((chip) => [Number(chip.dataset.wager), chip.disabled])),
    [[5, false], [10, false], [20, false], [50, false], [100, false], [200, false], [500, false], [1000, true]]);
  const start = await ledger();
  await capture('wager-before');
  await click(stake);
  await until(phase('shaking'));
  assert.deepEqual(await ledger(), start);
  assert.deepEqual(await dice(), []);
  assert.equal(await evaluate(() => document.querySelector('.wager-cup').getAnimations().length), 1);
  await capture('wager-opening');
  await click('[data-wager-cancel]');
  await until(phase('selecting'));
  assert.deepEqual(await ledger(), start);
  await click(stake);
  await until(phase('guessing'));
  assert.equal(await evaluate(() => document.activeElement.dataset.wagerGuess), 'odd');
  assert.deepEqual(await ledger(), start);
  await closeTable();
  await openTable();
  await until(phase('selecting'));
  assert.deepEqual(await ledger(), start);

  await click(stake);
  await evaluate(() => document.querySelector('.wager-help summary').focus());
  await click(rules);
  await until(phase('guessing'));
  assert.deepEqual(await ledger(), start);
  assert.equal(await evaluate(() => document.querySelector('.wager-help').open && document.activeElement.matches('.wager-help summary')), true);
  assert.match(await text('.wager-help ul'), /游戏内的虚拟下品灵石.*50%.*5、10、20、50、100、200、500、1000.*目前有 5000 下品.*14 个实际日/s);
  await capture('wager-rules');
  await click(rules);
  await capture('wager-guess');
  await evaluate(() => {
    const odd = document.querySelector('[data-wager-guess="odd"]');
    const even = document.querySelector('[data-wager-guess="even"]');
    odd.focus();
    clickGame('[data-wager-guess="odd"]', .5);
    odd.click();
    even.click();
  });
  await until(phase('revealing'));
  assert.equal(await text('.wager-wallet strong'), String(start.spiritStones));
  assert.deepEqual(await dice(), [1, 1]);
  assert.deepEqual(await ledger(), { spiritStones: start.spiritStones - 5, bank: 5005, reopenAt: null, last: { stake: 5, won: false } });
  await capture('wager-reveal');
  await until(`${phase('settled')} .wager-result`);
  assert.match(await text('.wager-result'), /1 \+ 1 = 2（偶数） · 你猜奇数.*输掉 5 下品灵石.*−5/s);
  assert.match(await text('[data-dealer-mood="cheerful"]'), /这局归我/);
  assert.equal(await text('.wager-wallet strong'), String(start.spiritStones - 5));
  await capture('wager-result');
  await reloadTable();
  assert.match(await text('.wager-result'), /上一局输掉 5/);
  assert.equal((await ledger()).bank, 5005);

  await closeTable();
  await toggleMotion(click);
  await openTable();
  await click(stake);
  await until(phase('guessing'));
  await evaluate(() => clickGame('[data-wager-guess="even"]', .49));
  assert.deepEqual(await dice(), [6, 6]);
  assert.deepEqual(await ledger(), { spiritStones: start.spiritStones, bank: 5000, reopenAt: null, last: { stake: 5, won: true } });
  assert.match(await text('.wager-result'), /6 \+ 6 = 12（偶数） · 你猜偶数.*赢得 5 下品灵石.*\+5/s);
  assert.match(await text('[data-dealer-mood="surprised"]'), /真叫你猜中了/);
  assert.equal(await evaluate(() => document.querySelector('.wager-table').getAnimations({ subtree: true }).length), 0);
  await capture('wager-reduced-motion');

  await evaluate(() => {
    const fixture = save();
    fixture.gamble = { bank: 5, reopenAt: null, last: null };
    localStorage.setItem('wu-village.save', JSON.stringify(fixture));
  });
  await reloadTable();
  assert.deepEqual(await evaluate(() => [...document.querySelectorAll('[data-wager]:enabled')].map((chip) => chip.dataset.wager)), ['5']);
  await click(stake);
  await evaluate(() => clickGame('[data-wager-guess="odd"]', .499));
  assert.deepEqual(await dice(), [6, 5]);
  const closed = await ledger();
  assert.equal(closed.bank, 0);
  assert.equal(closed.spiritStones, start.spiritStones + 5);
  await until('[data-bank-closed]');
  await click(rules);
  assert.match(await text('.wager-help ul'), /目前有 0 下品.*北京时间.*重开/s);
  assert.equal(await evaluate(() => document.querySelectorAll('[data-wager]').length), 0);
  await capture('wager-closed');
  await evaluate(() => advance(14 * 86_400_000 - 60_000));
  assert.deepEqual(await ledger(), closed);
  await evaluate(() => advance(60_000));
  await until(phase('selecting'));
  assert.deepEqual(await ledger(), { spiritStones: closed.spiritStones, bank: 5000, reopenAt: null, last: null });
  assert.match(await text('.wager-help[open] ul'), /目前有 5000 下品/);
  assert.deepEqual(errors, []);
});

test('scene effects honor motion settings, and drag and paging skip the locked ranch', { timeout: 55_000 }, async (t) => {
  const { cdp, evaluate, viewport, key, mouse, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const visible = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const canvasPatch = () => evaluate(() => {
    const canvas = document.querySelector('canvas');
    const context = canvas.getContext('2d');
    return Array.from(context.getImageData(575, 277, 294, 150).data.filter((_, index) => index % 109 === 0));
  });
  await waitFor(() => visible('#opening'), 'opening');
  await click('#enter-village');
  await click('#enter-village');
  const initialFrame = await canvasPatch();
  await pause(440);
  assert.notDeepEqual(await canvasPatch(), initialFrame, 'Phaser redraws the leap in the window');
  await cdp('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  await cdp('Page.reload');
  await waitFor(() => evaluate(() => document.querySelector('.game-shell').classList.contains('reduced-motion') && !document.querySelector('#opening')?.hidden), 'system reduced motion on opening reload');
  await pause(120);
  const stillFrame = await canvasPatch();
  await pause(440);
  assert.deepEqual(await canvasPatch(), stillFrame, 'the same opening stays still in reduced-motion mode');
  await cdp('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await cdp('Page.reload');
  await waitFor(() => evaluate(() => document.querySelector('#opening-title')?.textContent === '约三个时辰后' && !document.querySelector('#opening')?.hidden), 'opening restored');
  await click('#skip-opening');
  await waitFor(() => visible('#world-hud'), 'village');
  if (await visible('#guide-dismiss')) await click('#guide-dismiss');
  const captionPixels = () => evaluate(() => {
    const canvas = document.querySelector('canvas');
    const context = canvas.getContext('2d');
    const pixels = context.getImageData(585, 453, 275, 44).data;
    let result = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] === 0x15 && pixels[index + 1] === 0x2e && pixels[index + 2] === 0x39) result++;
    }
    return result;
  });
  await waitFor(async () => (await captionPixels()) > 500, 'idle exercise caption rendered to canvas', 16_000);
  await toggleMotion(click);
  await waitFor(async () => (await captionPixels()) < 500, 'idle exercise caption hidden');
  assert.equal(await evaluate(() => document.querySelector('.game-shell').classList.contains('reduced-motion')), true);
  await toggleMotion(click);
  assert.equal(await evaluate(() => document.querySelector('.game-shell').classList.contains('reduced-motion')), false);
  const marker = '#map-markers [data-panel="house"]';
  await waitFor(() => visible(marker), 'house landmark');
  const house = await evaluate((selector) => {
    const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
    return { x: x + width / 2, door: y + height * .8, path: y + height + 35 };
  }, marker);
  await mouse('mousePressed', house.x, house.path, true);
  await mouse('mouseReleased', house.x, house.path);
  await waitFor(() => evaluate(() => document.querySelector('#interact-label').textContent === '进入主屋' && !document.querySelector('#interact').hidden), 'walk near the house');
  await key('e', 'KeyE', 0, 0, 69);
  await waitFor(() => visible('#panel[data-panel-name="house"][open]'), 'enter the house with E');
  await key('Escape', 'Escape', 0, 0, 27);
  await mouse('mousePressed', house.x, house.door, true);
  await mouse('mouseReleased', house.x, house.door);
  await waitFor(() => visible('#panel[data-panel-name="house"][open]'), 'enter the house by clicking it');
  await key('Escape', 'Escape', 0, 0, 27);
  const startedAt = await evaluate(() => save().worldStartedAt);
  await mouse('mouseMoved', 760, 438);
  await mouse('mousePressed', 760, 438, true);
  await mouse('mouseMoved', 640, 441, true);
  await mouse('mouseReleased', 640, 441);
  await waitFor(() => evaluate(() => save().area === 'market'), 'mouse drag skips locked ranch');
  await key('PageUp', 'PageUp', 0, 0, 33);
  await waitFor(() => evaluate(() => save().area === 'farm'), 'page key skips locked ranch');
  assert.equal(await evaluate(() => save().worldStartedAt), startedAt);
  await evaluate(() => advance(149_000));
  await waitFor(() => evaluate(() => document.querySelector('#world-clock').textContent.includes('夜间')), 'overnight village clock');
  assert.equal(await evaluate(() => Number(document.querySelector('#travel-dialog').style.getPropertyValue('--night'))), 1);
  await viewport(1920, 914);
  await waitFor(() => evaluate(() => document.querySelector('canvas').width === 1920), 'ultrawide canvas');
  if (screenshots) {
    await mkdir(screenshots, { recursive: true });
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, '09-unified-village-1920.png'), Buffer.from(image.data, 'base64'));
  }
  assert.deepEqual(errors, []);
});

test('rumor choices persist and independent HTTP packs load, reject and roll back', { timeout: 60_000 }, async (t) => {
  const starter = JSON.parse(await readFile(new URL('../../src/rumor-starter.json', import.meta.url)));
  const packagePath = process.env.GAME_RUMOR_TEST_PACK;
  const fixture = await readFile(new URL('../../rumor-workflow/rubber-duck-qoder.json', import.meta.url), 'utf8').then(JSON.parse);
  const updatedEvent = { ...fixture, id: 'rubber-duck-debugging', category: 'village', trigger: 'explore',
    cooldownMs: 1_800_000, window: null, origin: 'adapted', sourceId: 'rubber-duck-debugging' };
  const updated = packagePath ? JSON.parse(await readFile(packagePath, 'utf8')) : { ...starter, version: 2, events: [updatedEvent, ...starter.events] };
  const feedVersion = updated.version;
  const invalidVersion = feedVersion + 1;
  const adapted = updated.events.find((event) => event.origin === 'adapted');
  assert(adapted, 'the updated pack carries an adapted event');
  let served = { status: 200, pack: starter };
  const requests = [];
  const server = createServer(async (request, response) => {
    if (request.url === '/rumors/latest.json') {
      requests.push({ status: served.status, version: served.pack?.version ?? null });
      response.writeHead(served.status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(served.pack));
      return;
    }
    try {
      const upstream = await fetch(new URL(request.url, url));
      response.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') ?? 'application/octet-stream' })
        .end(Buffer.from(await upstream.arrayBuffer()));
    } catch {
      response.writeHead(502).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { cdp, evaluate, key, errors, cleanup } = await startBrowser(`http://127.0.0.1:${server.address().port}/?rumor-debug=1`);
  t.after(async () => { await cleanup(); server.closeAllConnections(); server.close(); });
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const capture = async (name) => {
    if (!screenshots) return;
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, `${name}.png`), Buffer.from(image.data, 'base64'));
  };
  const click = (selector, roll) => evaluate((selector, roll) => clickGame(selector, roll ?? undefined), selector, roll ?? null);
  const visible = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const until = (selector) => waitFor(() => visible(selector), selector);
  const text = (selector) => evaluate((selector) => document.querySelector(selector)?.textContent, selector);
  const state = () => evaluate(() => save());
  const clock = (ms) => evaluate((ms) => advance(ms), ms);
  const close = async () => {
    await key('Escape', 'Escape', 0, 0, 27);
    await waitFor(async () => !await visible('#panel[open]'), 'close rumor panel');
  };
  const visit = async (area) => {
    await travelByMap(click, area);
    await waitFor(async () => (await state()).area === area, `arrival in ${area}`);
  };
  const openRumors = (id) => click('[data-panel="rumors"]').then(() => until(`[data-rumor-event="${id}"]`));
  const choose = async (id, choice, reward) => {
    const coins = (await state()).spiritStones;
    await click(`[data-rumor-choice="${choice}"]`);
    await until('[data-rumor-action]');
    await capture(`rumor-${id}`);
    assert.equal((await state()).spiritStones, coins + reward);
    assert.equal((await state()).rumors.history[id].choiceId, choice);
    return coins + reward;
  };
  const feed = () => text('[data-rumor-version]');
  const feedAction = (command, match) => click(`[data-rumor-command="${command}"]`)
    .then(() => waitFor(async () => match.test(await feed()), `feed ${command} ${match}`));

  await until('#opening');
  await click('#skip-opening');
  await until('#world-hud');
  if (await visible('#guide-dismiss')) await click('#guide-dismiss');
  await click('#area-action');
  await click('[data-plant="0"]', 0);
  await clock(181_000);
  await until('[data-plot][data-stage="mature"]');
  await click('[data-harvest="0"]');
  await openRumors('soil-lineup');
  const credited = await choose('soil-lineup', 'lift', 2);
  await cdp('Page.reload');
  await until('#world-hud');
  await click('[data-panel="rumors"]');
  assert.equal(await visible('[data-rumor-choice="lift"]'), false);
  assert.equal((await state()).spiritStones, credited);
  assert.equal((await state()).rumors.history['soil-lineup'].reward, 2);
  await close();
  await clock(181_000);
  await visit('market');
  await click('#area-action');
  await click('[data-pricing] button[value="sell"]', .95);
  await openRumors('basket-stamp');
  await choose('basket-stamp', 'tap', 1);
  await close();
  await clock(181_000);
  await visit('farm');
  await click('#map-markers [data-resident="keeper"]');
  await until('#panel[data-panel-name="resident"][open]');
  await openRumors('well-road-sign');
  await choose('well-road-sign', 'tap', 0);

  served = { status: 200, pack: updated };
  await feedAction('refresh', new RegExp(`v${feedVersion}.*已加载新包`));
  await capture('rumor-feed-updated');
  served = { status: 200, pack: { ...updated, version: invalidVersion, events: [{ id: 'invalid' }] } };
  await feedAction('refresh', new RegExp(`v${feedVersion}.*更新无效`));
  await capture('rumor-feed-invalid');
  served = { status: 503, pack: null };
  await feedAction('refresh', new RegExp(`v${feedVersion}.*离线`));
  await capture('rumor-feed-offline');
  await feedAction('rollback', /v1.*已回退/);
  await cdp('Page.reload');
  await until('#world-hud');
  await click('[data-panel="rumors"]');
  assert.match(await feed(), /v1.*已回退/);
  await capture('rumor-feed-rollback');
  served = { status: 200, pack: updated };
  await feedAction('resume', new RegExp(`v${feedVersion}.*已是最新`));
  await close();
  await clock(181_000);
  if (adapted.trigger === 'harvest') {
    await click('#area-action');
    await click('[data-plant="0"]', .95);
    await clock(181_000);
    await until('[data-plot][data-stage="mature"]');
    await click('[data-harvest="0"]');
  } else {
    await click('#map-markers [data-resident="keeper"]');
    await until('#panel[data-panel-name="resident"][open]');
  }
  await openRumors(adapted.id);
  if (adapted.prop) await until(`[data-rumor-prop="${adapted.prop}"] img`);
  await choose(adapted.id, adapted.choices[0].id, adapted.choices[0].reward);
  assert(requests.some(({ version }) => version === feedVersion));
  assert(requests.some(({ version }) => version === invalidVersion));
  assert(requests.some(({ status }) => status === 503));
  if (screenshots) await writeFile(join(screenshots, 'rumor-http-requests.json'), JSON.stringify(requests, null, 2));
  assert.deepEqual(errors.filter((message) => !message.includes('/rumors/latest.json') || !message.includes('503')), []);
});

test('rumor panel hides update diagnostics from players', { timeout: 40_000 }, async (t) => {
  const { cdp, evaluate, key, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const visible = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const capture = async (name) => {
    if (!screenshots) return;
    await mkdir(screenshots, { recursive: true });
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, `${name}.png`), Buffer.from(image.data, 'base64'));
  };
  await waitFor(() => visible('#skip-opening'), 'opening ready');
  await click('#skip-opening');
  await waitFor(() => visible('#map-toggle'), 'world ready');
  if (await visible('#guide-dismiss')) await click('#guide-dismiss');
  await click('[data-panel="rumors"]');
  await waitFor(() => visible('#panel[data-panel-name="rumors"][open]'), 'rumor panel');
  assert.match(await evaluate(() => document.querySelector('#panel-body').textContent), /村里眼下安生/);
  assert.equal(await visible('[data-rumor-version]'), false);
  assert.equal(await visible('[data-rumor-command="refresh"]'), false);
  assert.equal(await visible('[data-rumor-command="rollback"]'), false);
  await capture('rumor-panel-idle');
  await key('Escape', 'Escape', 0, 0, 27);
  await waitFor(async () => !(await visible('#panel[open]')), 'idle panel closed');
  await click('#map-markers [data-resident="keeper"]');
  await waitFor(() => visible('#panel[data-panel-name="resident"][open]'), 'keeper conversation');
  await key('Escape', 'Escape', 0, 0, 27);
  await waitFor(async () => !(await visible('#panel[open]')), 'conversation closed');
  await click('[data-panel="rumors"]');
  await waitFor(() => visible('[data-rumor-event]'), 'active rumor');
  assert.equal(await visible('[data-rumor-version]'), false);
  assert.equal(await visible('[data-rumor-command="refresh"]'), false);
  assert.equal(await visible('[data-rumor-command="rollback"]'), false);
  await capture('rumor-panel-active');
  assert.deepEqual(errors, []);
});

test('square viewport follows the hero and all nine residents can hold a conversation', { timeout: 65_000 }, async (t) => {
  const { cdp, evaluate, viewport, key, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const capture = async (name) => {
    if (!screenshots) return;
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, `${name}.png`), Buffer.from(image.data, 'base64'));
  };
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const visible = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const arrived = (area) => waitFor(() => evaluate((area) => save().area === area && !document.querySelector('#travel-dialog').open, area), area);
  const talk = async (id, title) => {
    await click(`[data-resident="${id}"]`);
    await waitFor(() => visible('#panel[data-panel-name="resident"][open]'), title);
    assert.equal(await evaluate(() => document.querySelector('#panel-title').textContent), title);
    await click('[data-resident-topic="0"]');
    const first = await evaluate(() => document.querySelector('.resident-reply').textContent);
    await click('[data-resident-topic="1"]');
    assert.notEqual(await evaluate(() => document.querySelector('.resident-reply').textContent), first);
    if (id === 'dealer') await capture('resident-dealer');
    await key('Escape', 'Escape', 0, 0, 27);
    await waitFor(async () => !await visible('#panel[open]'), 'conversation closed');
  };

  await viewport(827, 784);
  await waitFor(() => visible('#skip-opening'), 'opening ready');
  await click('#skip-opening');
  await waitFor(() => visible('#map-toggle'), 'map present');
  if (await visible('#guide-dismiss')) await click('#guide-dismiss');
  const houseLeft = () => evaluate(() => document.querySelector('[data-panel="house"].marker').getBoundingClientRect().left);
  const before = await houseLeft();
  await capture('square-farm');
  await key('d', 'KeyD', 0, 575, 68);
  assert(await houseLeft() < before - 35, 'overlays travel with the camera');
  assert(await evaluate(() => {
    const rect = document.querySelector('#map-toggle').getBoundingClientRect();
    const canvas = document.querySelector('canvas');
    const alpha = canvas.getContext('2d').getImageData(0, 0, 1, 1).data[3];
    return rect.right > innerWidth * .85 && rect.bottom > innerHeight * .88 && alpha === 255 && !document.querySelector('#area-nav');
  }));
  await selectDestination(click, 'market');
  assert.deepEqual(await evaluate(() => [...document.querySelectorAll('[data-atlas]')].map(({ dataset }) => dataset.atlas)), ['farm', 'ranch', 'market', 'build']);
  assert.equal(await evaluate(() => document.querySelector('#teleport').disabled), false);
  await capture('square-map');
  await click('#map-close');
  await viewport(1280, 720);
  await talk('keeper', '吴伯');
  await travelByMap(click, 'market');
  await arrived('market');
  for (const [id, title] of [['baker', '阿穗'], ['buyer', '小满'], ['traveler', '行脚客阿桥'], ['vendor', '钱叔'], ['merchant', '货郎苏棠'], ['dealer', '庄家秦三']]) await talk(id, title);
  await travelByMap(click, 'build');
  await arrived('build');
  await viewport(827, 784);
  await waitFor(() => evaluate(() => document.querySelector('canvas').width === 827), 'workshop square viewport');
  await pause(300);
  await capture('square-build');
  await talk('carpenter', '木匠鲁青');
  await evaluate(() => {
    const state = save();
    state.story.step = 'ranch';
    localStorage.setItem('wu-village.save', JSON.stringify(state));
  });
  await cdp('Page.reload');
  await waitFor(() => visible('#map-toggle'), 'ranch unlocked after reload');
  await travelByMap(click, 'ranch');
  await arrived('ranch');
  await talk('herder', '牧人叶苓');
  assert.deepEqual(errors, []);
});

test('four-direction atlas renders continuous frames while world coordinates change', { timeout: 45_000 }, async (t) => {
  const { cdp, evaluate, key, mouse, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  await evaluate(() => {
    window.actorDraws = [];
    window.residentDraws = [];
    const residentIds = new WeakMap();
    let nextResidentId = 1;
    const original = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (this.canvas === document.querySelector('#game-view canvas') && source.height === 416) {
        const transform = this.getTransform();
        const sample = { col: args[0] / 88, row: args[1] / 104, x: transform.e, y: transform.f };
        if (source.width === 1056) window.actorDraws.push(sample);
        if (source.width === 880) {
          if (!residentIds.has(source)) residentIds.set(source, nextResidentId++);
          window.residentDraws.push({ ...sample, id: residentIds.get(source) });
        }
      }
      return original.call(this, source, ...args);
    };
  });
  const visible = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const pos = () => evaluate(() => save().player);
  await waitFor(() => visible('#opening'), 'opening display');
  await click('#skip-opening');
  await waitFor(() => visible('#world-hud'), 'world display');
  if (await visible('#guide-dismiss')) await click('#guide-dismiss');
  await evaluate(() => advance(28_000));
  await waitFor(() => evaluate(() => window.actorDraws.length > 0), 'actual Phaser canvas sprite draws');

  if (screenshots) {
    await mkdir(screenshots, { recursive: true });
    await evaluate(() => {
      const canvas = document.querySelector('#game-view canvas');
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
      const chunks = [];
      recorder.ondataavailable = ({ data }) => chunks.push(data);
      window.walkRecording = new Promise((resolve) => {
        recorder.onstop = () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks, { type: 'video/webm' }));
          stream.getTracks().forEach((track) => track.stop());
        };
      });
      recorder.start();
      setTimeout(() => recorder.stop(), 14_000);
    });
  }

  const evidence = [];
  for (const [value, code, keyCode, row, axis, sign, duration] of [
    ['d', 'KeyD', 68, 2, 'x', 1, 560],
    ['ArrowDown', 'ArrowDown', 40, 0, 'y', 1, 365],
    ['a', 'KeyA', 65, 1, 'x', -1, 510],
    ['ArrowUp', 'ArrowUp', 38, 3, 'y', -1, 310],
  ]) {
    const before = await pos();
    await evaluate(() => { window.actorDraws.length = 0; });
    await key(value, code, 0, duration, keyCode);
    await waitFor(async () => sign * ((await pos())[axis] - before[axis]) > 30, `${code} world displacement`);
    await waitFor(() => evaluate((row) => window.actorDraws.at(-1)?.row === row && window.actorDraws.at(-1)?.col === 0, row), `${code} directional idle`);
    const frames = await evaluate((row) => [...new Set(window.actorDraws.filter((draw) => draw.row === row && draw.col >= 4).map((draw) => draw.col - 4))], row);
    assert(frames.length >= 3, `${code} drew only ${frames.length} different frames`);
    evidence.push({ code, before, after: await pos(), frames });
    await pause(420);
  }
  const before = await pos();
  const ground = await evaluate(() => {
    const canvas = document.querySelector('#game-view canvas');
    const { left, top } = canvas.getBoundingClientRect();
    const zoom = Math.max(canvas.width / 1280, canvas.height / 720);
    const halfWidth = canvas.width / (2 * zoom);
    const focusX = Math.min(1280 - halfWidth, Math.max(halfWidth, save().player.x));
    return { x: left + canvas.width / 2 + (532 - focusX) * zoom, y: top + canvas.height / 2 + (500 - 360) * zoom };
  });
  await mouse('mousePressed', ground.x, ground.y, true);
  await mouse('mouseReleased', ground.x, ground.y);
  await waitFor(async () => (await pos()).x < before.x - 50, 'click moves to farm road');
  const house = await evaluate(() => {
    const { x, y, width, height } = document.querySelector('#map-markers [data-panel="house"]').getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
  await pause(650);
  const farm = await pos();
  await mouse('mousePressed', house.x, house.y, true);
  await mouse('mouseReleased', house.x, house.y);
  await waitFor(() => visible('#panel[data-panel-name="house"][open]'), 'route from the farm to the house');
  const door = await pos();
  assert(door.x >= 945);
  await key('Escape', 'Escape', 0, 0, 27);
  await waitFor(() => evaluate(() => document.activeElement.id === 'game-view'), 'focus restored to game');
  await key('ArrowDown', 'ArrowDown', 0, 380, 40);
  await waitFor(async () => (await pos()).y > door.y + 35, 'movement resumes after the panel closes');
  evidence.push({ click: 'field-to-house', before: farm, after: door, afterClosing: await pos() });
  if (screenshots) {
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, 'walk-after-house.png'), Buffer.from(image.data, 'base64'));
  }
  await waitFor(() => evaluate(() => window.residentDraws.some(({ col }) => col === 1)), 'farm NPC blink frame', 12_000);
  await evaluate(() => { window.residentDraws.length = 0; });
  await travelByMap(click, 'market');
  await waitFor(async () => (await evaluate(() => save().area)) === 'market', 'arrival at market');
  const buyer = await waitFor(() => evaluate(() => {
    const byId = Map.groupBy(window.residentDraws.filter(({ col }) => col >= 2), ({ id }) => id);
    for (const samples of byId.values()) {
      const frames = [...new Set(samples.map(({ col }) => col - 2))];
      const positions = samples.map(({ x }) => x);
      const displacement = Math.max(...positions) - Math.min(...positions);
      if (frames.length >= 3 && displacement > 12) return { frames, displacement };
    }
    return null;
  }), 'market NPC route and walk cycle', 12_000);
  evidence.push({ resident: 'farm keeper', action: 'blink' }, { resident: 'market buyer', action: 'walk', ...buyer });
  if (screenshots) {
    const video = await evaluate(() => window.walkRecording);
    await writeFile(join(screenshots, 'player-walk.webm'), Buffer.from(video, 'base64'));
    await writeFile(join(screenshots, 'player-walk-coordinates.json'), JSON.stringify(evidence, null, 2));
    const image = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshots, 'market-npc.png'), Buffer.from(image.data, 'base64'));
  }
  assert.deepEqual(errors, []);
});

test('farm scene at three desktop sizes, field targeting, road walk, and crop stages', { timeout: 75_000 }, async (t) => {
  const { cdp, evaluate, viewport, key, mouse, errors, cleanup } = await startBrowser();
  t.after(cleanup);
  if (screenshots) await mkdir(screenshots, { recursive: true });
  const capture = async (name, clip) => {
    if (!screenshots) return;
    const params = { format: 'png', ...(clip ? { clip, captureBeyondViewport: true } : {}) };
    const image = await cdp('Page.captureScreenshot', params);
    await writeFile(join(screenshots, `${name}.png`), Buffer.from(image.data, 'base64'));
  };
  const click = (selector) => evaluate((selector) => clickGame(selector), selector);
  const text = (selector) => evaluate((selector) => document.querySelector(selector)?.textContent, selector);
  const visible = (selector) => evaluate((selector) => !!document.querySelector(selector)?.getClientRects().length, selector);
  const waitPanel = (name) => waitFor(() => visible(`#panel[data-panel-name="${name}"][open]`), `${name} panel`);
  const close = () => key('Escape', 'Escape', 0, 0, 27);
  const clickPoint = async (x, y) => {
    await mouse('mouseMoved', x, y);
    await mouse('mousePressed', x, y, true);
    await mouse('mouseReleased', x, y);
  };
  const clickRendered = async (selector) => {
    const point = await evaluate((selector) => {
      const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    }, selector);
    await clickPoint(point.x, point.y);
  };
  await waitFor(() => visible('#opening'), 'opening display');
  await click('#skip-opening');
  await waitFor(() => visible('#world-hud'), 'world display');
  if (await visible('#guide-dismiss')) await click('#guide-dismiss');
  await evaluate(() => advance(28_000));
  await waitFor(async () => (await text('#world-clock')).startsWith('白昼'), 'daylight');

  for (const [width, height] of [[1920, 1080], [1366, 768], [1280, 720]]) {
    await viewport(width, height);
    await waitFor(() => evaluate((expected) => {
      const canvas = document.querySelector('canvas');
      return canvas.width === expected[0] && canvas.height === expected[1] && document.querySelector('.map').clientWidth === expected[0];
    }, [width, height]), `${width}×${height} unbroken map`);
    assert.equal(await evaluate(() => [...document.querySelectorAll('[data-plot-target]')].filter((button) => button.getClientRects().length).length), 6);
    assert.equal(await visible('#home-shortcut'), false);
    await capture(`village-${width}x${height}`);
  }

  const house = '#map-markers [data-panel="house"]';
  const plot = (index) => `[data-plot-target="${index}"]`;
  assert.equal(await text('#area-action'), '农场总览');
  assert.equal(await visible('#area-action'), true);
  assert.equal(await visible('#map-markers [data-panel="farm"]'), false);
  await clickRendered(plot(0));
  await waitPanel('farm');
  assert.equal(await text('#panel-title'), '1 号田');
  assert.equal(await evaluate(() => document.querySelectorAll('#panel-body [data-plot]').length), 1);
  assert.equal(await visible('[data-plant="0"]'), true);
  await capture('interaction-plot');
  await close();
  await clickRendered(plot(1));
  await waitPanel('farm');
  assert.match(await text('#panel-body'), /2 级时开放开垦/);
  await close();

  await clickPoint(516, 475);
  await waitFor(async () => (await text('#interact-label')) === '农场总览' && await visible('#interact'), 'single near-farm E prompt');
  assert.equal(await visible('#area-action'), false);
  await capture('interaction-farm-e');
  await key('e', 'KeyE', 0, 0, 69);
  await waitPanel('farm');
  assert.equal(await text('#panel-title'), '农场总览');
  await close();
  await clickRendered(house);
  await pause(1170);
  assert.equal(await visible('#panel[open]'), false);
  await capture('walk-field-to-house');
  await waitPanel('house');
  assert((await evaluate(() => save().player.x)) >= 945);
  await close();
  await clickRendered('#map-markers [data-resident="keeper"]');
  await waitPanel('resident');
  assert.match(await text('#panel-body'), /点哪一垄就管哪一垄/);
  await close();
  await clickRendered('#map-markers [data-panel="gate"]');
  await waitPanel('gate');
  assert.equal(await evaluate(() => document.querySelector('#panel-body [data-area="ranch"]').disabled), true);
  await click('#panel-body [data-area="market"]');
  await waitFor(() => visible('#travel-dialog[open]'), 'road exit starts existing travel');
  await waitFor(() => evaluate(() => save().area === 'market'), 'arrive at the stall via road');
  assert.equal(await visible('#home-shortcut'), true);
  await click('#home-shortcut');
  await waitPanel('house');
  await close();

  const closeup = { x: 82, y: 282, width: 466, height: 272, scale: 1.5 };
  const groundPixels = () => evaluate(() => {
    const context = document.querySelector('canvas').getContext('2d');
    return Array.from(context.getImageData(110, 328, 393, 198).data.filter((_, index) => index % 73 === 0));
  });
  let previous;
  for (const stage of ['sown', 'growing', 'mature']) {
    await evaluate((stage) => {
      const now = Date.now();
      const fixture = save();
      fixture.worldStartedAt = now - 24_000;
      fixture.business.clockAt = now - 1;
      fixture.business.xp = 19;
      fixture.business.harvests = 19;
      fixture.business.plots = Array.from({ length: 6 }, (_, id) => {
        if (id === 5) return null;
        const duration = (3 + Math.floor(id / 2)) * 60_000;
        const elapsed = stage === 'sown' ? 8000 : stage === 'growing' ? 72_000 : duration + 8000;
        const plantedAt = now - elapsed;
        return {
          id, plantedAt, readyAt: plantedAt + duration - (id === 1 ? 15_000 : 0),
          watered: id === 1, fertilized: id === 4, accelerated: false, careReduction: id === 1 ? 15_000 : 0,
          trouble: id === 2 || id === 3 ? { kind: id === 2 ? 'weed' : 'pest', at: plantedAt + 65_000, cleared: false } : null,
        };
      });
      localStorage.setItem('wu-village.save', JSON.stringify(fixture));
    }, stage);
    await cdp('Page.reload');
    const status = { sown: '已播种', growing: '生长中', mature: '已成熟' }[stage];
    await waitFor(() => evaluate((status) => [...document.querySelectorAll('[data-plot-target]')].slice(0, 5)
      .every((button) => button.getAttribute('aria-label')?.includes(status)) && document.querySelectorAll('[data-plot-target]').length === 6, status), `${stage} textures and labels`);
    if (stage === 'mature') {
      await waitFor(() => visible('#field-feedback'), 'mature crop notice');
      await waitFor(async () => !await visible('#field-feedback'), 'crop notice clears before capturing');
    }
    const pixels = await groundPixels();
    if (previous) assert.notDeepEqual(pixels, previous, `natural beds update their visual state to ${stage}`);
    previous = pixels;
    await capture(`farm-${stage}`, closeup);
  }
  await capture('village-mature-1280x720');
  await pause(480);
  assert.notDeepEqual(await groundPixels(), previous, 'mature plants animate within the canvas');
  await toggleMotion(click);
  await pause(100);
  const staticPlants = await groundPixels();
  await pause(460);
  assert.deepEqual(await groundPixels(), staticPlants, 'reduced motion freezes farm effects');
  await clickRendered(plot(0));
  await waitPanel('farm');
  await click('[data-harvest="0"]');
  assert.equal(await evaluate(() => save().business.plots[0]), null);
  assert.equal(await evaluate(() => save().inventory.goods['crop-0']), 3);
  await close();
  assert.match(await evaluate(() => document.querySelector('[data-plot-target="0"]').getAttribute('aria-label')), /空地/);
  await capture('farm-after-harvest', closeup);
  assert.deepEqual(errors, []);
});