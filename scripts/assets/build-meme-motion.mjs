import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

async function makeExpression(index, argument) {
  const functions = [async (asset) => {
        const load = (source) => new Promise((resolveImage, reject) => {
          const image = new Image();
          image.onload = () => resolveImage(image);
          image.onerror = reject;
          image.src = source;
        });
        const image = await load(asset.source);
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0);
        const width = canvas.width;
        const height = canvas.height;
        const pixels = context.getImageData(0, 0, width, height);
        const nearWhite = (red, green, blue) => red > 215 && green > 215 && blue > 215;
        const nearBlack = (red, green, blue) => Math.max(red, green, blue) < 42;
        const lowSpread = () => true;
        const flood = (predicate, colorDistance = (red, green, blue) => Math.max(red, green, blue) - Math.min(red, green, blue) < 28) => {
          const visited = new Uint8Array(width * height);
          const queue = [];
          const add = (x, y) => {
            const position = y * width + x;
            const offset = position * 4;
            const red = pixels.data[offset], green = pixels.data[offset + 1], blue = pixels.data[offset + 2];
            if (visited[position] || pixels.data[offset + 3] < 12 || !predicate(red, green, blue) || !colorDistance(red, green, blue)) return;
            visited[position] = 1;
            queue.push(position);
          };
          for (let x = 0; x < width; x++) { add(x, 0); add(x, height - 1); }
          for (let y = 0; y < height; y++) { add(0, y); add(width - 1, y); }
          for (let cursor = 0; cursor < queue.length; cursor++) {
            const position = queue[cursor];
            pixels.data[position * 4 + 3] = 0;
            const x = position % width;
            const y = Math.floor(position / width);
            if (x) add(x - 1, y);
            if (x + 1 < width) add(x + 1, y);
            if (y) add(x, y - 1);
            if (y + 1 < height) add(x, y + 1);
          }
        };
        if (asset.background === 'white') flood(nearWhite, lowSpread);
        if (asset.background === 'black') flood(nearBlack, lowSpread);
        if (asset.background === 'black-if-needed' && pixels.data[3] > 0 && nearBlack(pixels.data[0], pixels.data[1], pixels.data[2])) flood(nearBlack, lowSpread);
        if (asset.key === 'penguin') flood((red, green, blue) => blue >= red - 4 && green >= red - 5, lowSpread);
        context.putImageData(pixels, 0, 0);
        if (asset.key === 'penguin') {
          const backgroundSamples = [];
          for (let y = 120; y < 286; y += 4) {
            for (const x of [34, 42, 282, 290]) {
              if (x >= width || y >= height) continue;
              const offset = (y * width + x) * 4;
              backgroundSamples.push([pixels.data[offset], pixels.data[offset + 1], pixels.data[offset + 2]]);
            }
          }
          const subjectLeft = 82, subjectTop = 37, subjectRight = 240, subjectBottom = 294;
          const insideSubject = (x, y) => x >= subjectLeft && x <= subjectRight && y >= subjectTop && y <= subjectBottom;
          for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            if (!insideSubject(x, y) && pixels.data[offset + 3] > 0) pixels.data[offset + 3] = 0;
          }
          for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            const snow = y < 115
              ? Math.abs(pixels.data[offset] - 174) < 42 && Math.abs(pixels.data[offset + 1] - 199) < 40 && Math.abs(pixels.data[offset + 2] - 205) < 42
              : Math.abs(pixels.data[offset] - 171) < 23 && Math.abs(pixels.data[offset + 1] - 187) < 23 && Math.abs(pixels.data[offset + 2] - 186) < 23;
            if (x > 20 && x < width - 20 && y > 10 && y < height - 10 && snow && (y < 57 || y > 84 || x < 100 || x > 222)) pixels.data[offset + 3] = 0;
          }
        }
        context.putImageData(pixels, 0, 0);
        if (asset.key === 'penguin') {
          const subjectLeft = 82, subjectTop = 37, subjectRight = 240, subjectBottom = 294;
          const insideSubject = (x, y) => x >= subjectLeft && x <= subjectRight && y >= subjectTop && y <= subjectBottom;
          const selected = context.getImageData(subjectLeft, subjectTop, subjectRight - subjectLeft + 1, subjectBottom - subjectTop + 1);
          const selectedCanvas = document.createElement('canvas');
          selectedCanvas.width = selected.width;
          selectedCanvas.height = selected.height;
          selectedCanvas.getContext('2d').putImageData(selected, 0, 0);
          context.clearRect(0, 0, width, height);
          context.drawImage(selectedCanvas, subjectLeft, subjectTop);
        }
        if (asset.polygon) {
          for (let index = 0; index < pixels.data.length; index += 4) {
            const red = pixels.data[index], green = pixels.data[index + 1], blue = pixels.data[index + 2];
            if (red > 172 && green > 172 && blue > 172 && pixels.data[index + 3] < 24
              && Math.abs(red - green) < 42 && Math.abs(green - blue) < 42) pixels.data[index + 3] = 0;
          }
          const mask = document.createElement('canvas');
          mask.width = width;
          mask.height = height;
          const maskContext = mask.getContext('2d');
          const path = (points) => {
            maskContext.beginPath();
            points.forEach(([x, y], index) => index ? maskContext.lineTo(x * width, y * height) : maskContext.moveTo(x * width, y * height));
            maskContext.closePath();
            maskContext.fill();
          };
          maskContext.fillStyle = '#fff';
          path(asset.polygon);
          maskContext.globalCompositeOperation = 'destination-out';
          for (const hole of asset.holes ?? []) path(hole);
          const masked = context.getImageData(0, 0, width, height);
          const alpha = maskContext.getImageData(0, 0, width, height).data;
          for (let index = 0; index < masked.data.length; index += 4) {
            masked.data[index + 3] = Math.min(masked.data[index + 3], alpha[index + 3]);
            if (asset.chroma === 'grass') {
              const [red, green, blue] = [masked.data[index], masked.data[index + 1], masked.data[index + 2]];
              if (green > 65 && green > red * 1.1 && green > blue * 1.12) masked.data[index + 3] = 0;
            }
          }
          context.putImageData(masked, 0, 0);
        }
        const trimmed = document.createElement('canvas');
        const trimmedContext = trimmed.getContext('2d');
        const sourceData = context.getImageData(0, 0, width, height).data;
        let left = width, top = height, right = 0, bottom = 0;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
          if (sourceData[(y * width + x) * 4 + 3] < 12) continue;
          left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
        }
        if (right <= left || bottom <= top) throw Error('No visible subject in ' + asset.key);
        trimmed.width = right - left;
        trimmed.height = bottom - top;
        trimmedContext.drawImage(canvas, left, top, trimmed.width, trimmed.height, 0, 0, trimmed.width, trimmed.height);
        const maxDimension = 520;
        if (Math.max(trimmed.width, trimmed.height) > maxDimension) {
          const scale = maxDimension / Math.max(trimmed.width, trimmed.height);
          const reduced = document.createElement('canvas');
          reduced.width = Math.round(trimmed.width * scale);
          reduced.height = Math.round(trimmed.height * scale);
          reduced.getContext('2d').drawImage(trimmed, 0, 0, reduced.width, reduced.height);
          return { static: reduced.toDataURL('image/webp', .94), width: reduced.width, height: reduced.height };
        }
        return { static: trimmed.toDataURL('image/webp', .94), width: trimmed.width, height: trimmed.height };
      },

    async (asset) => {
        const image = await new Promise((resolveImage, reject) => {
          const value = new Image();
          value.onload = () => resolveImage(value);
          value.onerror = reject;
          value.src = asset.source;
        });
        const sheet = document.createElement('canvas');
        sheet.width = 1008;
        sheet.height = 224;
        const context = sheet.getContext('2d');
        const scale = Math.min(302 / image.naturalWidth, 198 / image.naturalHeight);
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        const offset = (frame, x, y) => {
          const sign = frame === 1 ? 1 : frame === 2 ? -1 : 0;
          let dx = 0, dy = frame === 1 ? -2 : frame === 2 ? 1 : 0;
          if (asset.key === 'cow') {
            if (y < .55) { dx += sign * 2 * (1 - y / .55); dy += sign * 1.5; }
            if (y > .7) dx += sign * (x < .5 ? -2 : 2);
          } else if (asset.key === 'penguin') {
            if (y > .28 && y < .78 && (x < .28 || x > .72)) {
              const left = x < .28;
              dy += sign * (left ? -4 : 4);
              dx += sign * (left ? -2 : 2);
            }
            if (y > .84) dy += sign * (x < .5 ? -2 : 2);
          } else if (asset.key === 'duck') {
            if (y > .32 && y < .8 && (x < .3 || x > .7)) {
              const left = x < .3;
              dy += sign * (left ? -5 : 5);
              dx += sign * (left ? -2 : 2);
            }
          } else if (asset.key === 'dog') {
            if (x < .27 && y < .58) { dx -= sign * 2; dy -= sign * 2; }
            if (x > .72 && y > .18 && y < .78) dy += sign * 2;
          } else if (asset.key === 'cat' && y < .7) {
            dx += sign * 2 * (1 - y / .7);
            dy += sign;
          }
          return { dx, dy };
        };
        for (let frame = 0; frame < 3; frame++) {
          const originX = frame * 336 + (336 - width) / 2;
          const originY = 214 - height;
          const strips = 48;
          for (let strip = 0; strip < strips; strip++) {
            const sx = strip * image.naturalWidth / strips;
            const sw = image.naturalWidth / strips + .35;
            const dx = originX + strip * width / strips;
            const x = (strip + .5) / strips;
            const { dx: shiftX, dy: shiftY } = offset(frame, x, .5);
            context.drawImage(image, sx, 0, sw, image.naturalHeight, dx + shiftX, originY + shiftY, width / strips + .5, height);
          }
        }
        return sheet.toDataURL('image/webp', .94);
      },
    ];
  return `(${functions[index].toString()})( ${JSON.stringify(argument)} )`;
}

const root = resolve(import.meta.dirname, '../..');
const output = join(root, 'assets/processed/memes/runtime/creatures');
const chrome = process.env.CHROME_PATH ?? [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium', '/usr/bin/google-chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);
if (!chrome) throw Error('Set CHROME_PATH to a Chromium executable');

const specs = [
  {
    key: 'cow', file: 'assets/source/memes/mem-06-caodiniu-user-reference.jpg', type: 'image/jpeg',
    polygon: [[.27,.25],[.33,.18],[.39,.14],[.46,.11],[.52,.14],[.59,.12],[.65,.18],[.72,.22],[.77,.34],[.78,.49],[.74,.67],[.78,.81],[.73,.91],[.65,.96],[.58,.9],[.54,.77],[.47,.76],[.43,.9],[.36,.96],[.29,.9],[.31,.77],[.34,.65],[.28,.49]],
    chroma: 'grass',
  },
  {
    key: 'penguin', file: 'assets/source/memes/mem-07-gugugaga-user-reference.jpg', type: 'image/jpeg',
    polygon: [[.39,.13],[.46,.09],[.55,.1],[.62,.15],[.66,.25],[.64,.32],[.72,.39],[.83,.5],[.86,.59],[.8,.61],[.71,.55],[.67,.6],[.66,.76],[.71,.85],[.65,.92],[.54,.93],[.49,.88],[.42,.93],[.31,.91],[.35,.83],[.39,.76],[.38,.6],[.32,.56],[.24,.57],[.17,.52],[.2,.45],[.28,.44],[.33,.38],[.36,.3],[.34,.22]],
    holes: [[[.33,.46],[.39,.5],[.39,.61],[.34,.56],[.27,.55],[.23,.5]], [[.65,.44],[.72,.5],[.7,.55],[.66,.52]]],
  },
  {
    key: 'dog', file: 'assets/source/memes/mem-04-daodun-user-reference.png', type: 'image/png', background: 'white',
  },
  {
    key: 'duck', file: 'assets/source/memes/mem-03-jiangbanya-doubao-prototype.webp', type: 'image/webp', background: 'black-if-needed',
  },
  {
    key: 'cat', file: 'assets/source/memes/mem-05-miaocuijiao-user-reference.jpg', type: 'image/jpeg', background: 'black',
    polygon: [[.24,.03],[.34,.02],[.4,.21],[.59,.2],[.68,.02],[.78,.04],[.83,.25],[.79,.36],[.84,.51],[.82,.7],[.78,.87],[.74,.97],[.62,.98],[.54,.93],[.46,.98],[.33,.97],[.29,.89],[.25,.72],[.21,.56],[.25,.42],[.2,.34],[.27,.24]],
  },
];

async function waitFor(check, description) {
  const deadline = performance.now() + 15_000;
  while (performance.now() < deadline) {
    const result = await check();
    if (result) return result;
    await pause(50);
  }
  throw Error(`Timed out waiting for ${description}`);
}

const profile = await mkdtemp(join(tmpdir(), 'wu-meme-process-'));
const chromeProcess = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let socket;
try {
  const port = await waitFor(async () => {
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; }
    catch (error) { if (error.code !== 'ENOENT' && error.code !== 'EBUSY') throw error; }
  }, 'Chrome DevTools');
  const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
  socket = new WebSocket(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolveOpen, reject) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    if (message.error) call.reject(Error(message.error.message + ' ' + JSON.stringify(message.error.data)));
    else call.resolve(message.result);
  });
  const cdp = (method, params = {}) => new Promise((resolveCall, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolveCall, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  await cdp('Page.enable');
  await cdp('Runtime.enable');

  for (const spec of specs) {
    const source = await readFile(join(root, spec.file));
    const input = { ...spec, source: `data:${spec.type};base64,${source.toString('base64')}` };
    const evaluation = await cdp('Runtime.evaluate', {
      expression: await makeExpression(0, input),
      returnByValue: true,
      awaitPromise: true,
    });
    if (evaluation.exceptionDetails) throw Error(evaluation.exceptionDetails.exception?.description ?? evaluation.exceptionDetails.text);
    if (!evaluation.result) throw Error(JSON.stringify(evaluation));
    const portrait = evaluation.result.value;
    await writeFile(join(output, `meme-preview-${spec.key}.webp`), Buffer.from(portrait.static.split(',')[1], 'base64'));

    const sheetEvaluation = await cdp('Runtime.evaluate', {
      expression: await makeExpression(1, { key: spec.key, source: portrait.static }),
      returnByValue: true,
      awaitPromise: true,
    });
    if (sheetEvaluation.exceptionDetails) throw Error(sheetEvaluation.exceptionDetails.exception?.description ?? sheetEvaluation.exceptionDetails.text);
    await writeFile(join(output, `meme-preview-${spec.key}-frames.webp`), Buffer.from(sheetEvaluation.result.value.split(',')[1], 'base64'));
    console.log(`${spec.key}: ${portrait.width}x${portrait.height} -> transparent portrait and 1008x224 motion sheet`);
  }
} finally {
  socket?.close();
  if (chromeProcess.exitCode === null && chromeProcess.signalCode === null) {
    const closed = new Promise((resolveClose) => chromeProcess.once('close', resolveClose));
    chromeProcess.kill();
    await closed;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 4 });
}
