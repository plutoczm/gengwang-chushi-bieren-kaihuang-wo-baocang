import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const catalogPath = join(root, 'assets/catalog.json');
const command = process.argv[2] ?? 'check';

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function filesUnder(directory) {
  const result = [];
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); }
  catch (error) { if (error.code === 'ENOENT') return result; throw error; }
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await filesUnder(path));
    else if (entry.isFile()) result.push(path);
  }
  return result;
}

function classify(path) {
  const normalized = path.split(sep).join('/');
  const name = normalized.split('/').at(-1);
  const extension = extname(name).toLowerCase();
  let zone = 'other';
  let release = 'never';
  let status = 'prototype-only';
  let category = 'other';

  if (normalized.startsWith('assets/game/')) {
    zone = 'game'; release = 'default'; status = 'cleared';
  } else if (normalized.startsWith('assets/source/generated/')) {
    zone = 'source-generated'; status = 'cleared';
  } else if (normalized.startsWith('assets/source/memes/')) {
    zone = 'source-memes';
  } else if (normalized.startsWith('assets/processed/memes/runtime/')) {
    zone = 'processed-runtime'; release = 'meme-preview';
  } else if (normalized.startsWith('assets/processed/memes/studies/')) {
    zone = 'processed-studies';
  } else if (normalized.startsWith('assets/prototype/')) {
    zone = 'prototype';
  } else if (normalized.startsWith('assets/archive/duplicates/')) {
    zone = 'archive-duplicate';
  } else if (normalized.startsWith('assets/archive/')) {
    zone = 'archive'; status = 'cleared';
  } else if (normalized.startsWith('assets/rejected/')) {
    zone = 'rejected'; status = 'rejected';
  } else if (normalized.startsWith('public/')) {
    zone = 'public'; release = 'default'; status = 'cleared';
  }

  if (extension === '.ogg') category = 'audio';
  else if (extension === '.woff2' || normalized.includes('/fonts/')) category = 'font';
  else if (normalized.includes('/props/') || /^(?:relic|sect-gate|tea-build|farm-prop)/.test(name)) category = 'prop';
  else if (normalized.includes('/backgrounds/') || /^(?:village|shared-house|farm|ranch|market|build|shop|gamble|opening)-/.test(name)) category = 'background';
  else if (normalized.includes('/characters/') || /^(?:hero|npc|dealer|player)-/.test(name)) category = 'character';
  else if (normalized.includes('/runtime/creatures/')) category = 'creature';
  else if (normalized.includes('/runtime/opening/') || normalized.includes('/prototype/') || normalized.includes('/rejected/')) category = 'character';
  else if (normalized.includes('/story/') || name.startsWith('story-')) category = 'story';
  else if (normalized.includes('/ui/') || name.startsWith('ui-')) category = 'ui';
  else if (normalized.includes('/studies/')) category = 'study';
  else if (normalized.includes('/source/memes/')) category = 'reference';
  else if (normalized.includes('/licenses/')) category = 'license';
  else if (normalized.includes('/rumors/')) category = 'content';

  return { zone, release, status, category };
}

async function buildCatalog() {
  const paths = [
    ...await filesUnder(join(root, 'assets')),
    ...await filesUnder(join(root, 'public')),
  ].filter((path) => path !== catalogPath).sort();
  const byHash = new Map();
  const files = [];
  for (const path of paths) {
    const bytes = await readFile(path);
    const hash = digest(bytes);
    const pathname = relative(root, path).split(sep).join('/');
    const duplicateOf = byHash.get(hash);
    if (!duplicateOf) byHash.set(hash, pathname);
    files.push({ path: pathname, ...classify(pathname), bytes: bytes.length, sha256: hash, ...(duplicateOf ? { duplicateOf } : {}) });
  }
  return {
    schema: 1,
    scope: ['assets', 'public'],
    release: {
      default: ['assets/game', 'public'],
      memePreview: ['assets/processed/memes/runtime'],
      protected: ['assets/source', 'assets/processed/memes/studies', 'assets/prototype', 'assets/archive', 'assets/rejected'],
    },
    files,
  };
}

async function readCatalog() {
  return JSON.parse(await readFile(catalogPath, 'utf8'));
}

function comparable(catalog) {
  return { schema: catalog.schema, scope: catalog.scope, release: catalog.release, files: catalog.files };
}

async function checkCatalog() {
  const expected = await buildCatalog();
  let actual;
  try { actual = await readCatalog(); }
  catch (error) {
    if (error.code === 'ENOENT') throw Error('资产清单不存在，请运行 npm run assets:catalog。');
    throw error;
  }
  if (JSON.stringify(comparable(actual)) !== JSON.stringify(comparable(expected))) {
    throw Error('资产清单与文件不一致，请运行 npm run assets:catalog 后重新提交。');
  }
  const invalidRelease = expected.files.filter((file) => file.release === 'default' && file.status !== 'cleared');
  if (invalidRelease.length) throw Error(`默认发布区存在未清算素材：${invalidRelease.map((file) => file.path).join(', ')}`);
  console.log(`资产清单通过：${expected.files.length} 件资产，${expected.files.filter((file) => file.release === 'default').length} 件进入默认构建。`);
}

async function checkDist() {
  const catalog = await readCatalog();
  const protectedHashes = new Set(catalog.files.filter((file) => file.release !== 'default').map((file) => file.sha256));
  const distFiles = await filesUnder(join(root, 'dist'));
  if (!distFiles.length) throw Error('dist/ 不存在或为空，请先运行 npm run build。');
  const leaked = [];
  const distHashes = new Set();
  for (const path of distFiles) {
    const hash = digest(await readFile(path));
    distHashes.add(hash);
    if (protectedHashes.has(hash)) leaked.push(relative(root, path).split(sep).join('/'));
  }
  if (leaked.length) throw Error(`默认构建混入隔离素材：${leaked.join(', ')}`);
  const missing = catalog.files.filter((file) => file.release === 'default' && !file.path.endsWith('.ogg') && !distHashes.has(file.sha256));
  if (missing.length) throw Error(`默认构建缺少已登记素材：${missing.map((file) => file.path).join(', ')}`);
  console.log(`发行隔离通过：dist/ ${distFiles.length} 个文件与 ${protectedHashes.size} 个隔离素材哈希无交集，正式素材齐全。`);
}

try {
  if (command === 'catalog') {
    const catalog = await buildCatalog();
    await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
    console.log(`已生成资产清单：${catalog.files.length} 件资产。`);
  } else if (command === 'check') {
    await checkCatalog();
  } else if (command === 'check-dist') {
    await checkDist();
  } else {
    throw Error('用法：node scripts/assets/manage-assets.mjs catalog|check|check-dist');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
