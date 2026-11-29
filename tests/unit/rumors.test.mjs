import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { activeRumor, isRumorPack, offerRumor, resolveRumor, RUMOR_GLOBAL_COOLDOWN, RUMOR_OFFER_DURATION } from '../../src/rumors.ts';

const saveUrl = new URL('../../src/save.ts', import.meta.url);
const hook = registerHooks({
  load(url, context, nextLoad) {
    if (url !== saveUrl.href) return nextLoad(url, context);
    return { format: 'module', source: stripTypeScriptTypes(readFileSync(saveUrl, 'utf8'), { mode: 'transform' }), shortCircuit: true };
  },
});
const { MAP_AREAS, SAVE_KEY, SaveStore } = await import('../../src/save.ts').finally(() => hook.deregister());
const pack = JSON.parse(readFileSync(new URL('../../src/rumor-starter.json', import.meta.url), 'utf8'));
const time = Date.parse('2026-11-24T05:00:00.000Z');
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
let entries;
let rejectWrites;

beforeEach(() => {
  entries = new Map();
  rejectWrites = false;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => {
      if (rejectWrites) throw Error('storage full');
      entries.set(key, value);
    },
  } });
});

after(() => {
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
  else delete globalThis.localStorage;
});

function enter() {
  const save = new SaveStore(() => {});
  save.enterVillage();
  return save;
}

test('adds rumor progress to a legacy v7 save without changing its balance or position', () => {
  const save = enter();
  save.move({ x: 705, y: 490 });
  save.flush();
  const previous = JSON.parse(entries.get(SAVE_KEY));
  delete previous.rumors;
  entries.set(SAVE_KEY, JSON.stringify(previous));
  const migrated = new SaveStore(() => {});
  assert.deepEqual(migrated.state.rumors, { clockAt: 0, nextAt: 0, pending: null, history: {} });
  assert.equal(migrated.state.spiritStones, 500);
  assert.deepEqual(migrated.state.player, { x: 705, y: 490 });

  entries.set(SAVE_KEY, JSON.stringify({ ...previous, area: 'shop' }));
  const relocated = new SaveStore(() => {});
  assert.equal(relocated.issue, '');
  assert.deepEqual(relocated.state, { ...migrated.state, area: 'market', player: { x: 660, y: 484 } });
});

test('throttles offers and preserves pending expiry and ignored-event cooldown after refresh', () => {
  const save = enter();
  const event = offerRumor(save, pack, 'harvest', time);
  assert.equal(event.id, 'soil-lineup');
  assert.equal(offerRumor(save, pack, 'explore', time + RUMOR_GLOBAL_COOLDOWN), undefined);
  const recovered = new SaveStore(() => {});
  assert.equal(activeRumor(recovered, pack, time + 20).id, event.id);
  assert.equal(activeRumor(recovered, pack, time + RUMOR_OFFER_DURATION), undefined);
  assert.equal(offerRumor(recovered, pack, 'harvest', time + event.cooldownMs - 1), undefined);
  assert.equal(offerRumor(recovered, pack, 'harvest', time + event.cooldownMs).id, event.id);
  const skipped = resolveRumor(recovered, pack, event.id, null, time + event.cooldownMs);
  assert.equal(skipped.reward, 0);
  assert.equal(recovered.state.spiritStones, 500);
  assert.equal(offerRumor(recovered, pack, 'explore', time + event.cooldownMs), undefined);
});

test('credit and completion are atomic under storage errors and stale tabs', () => {
  const save = enter();
  const event = offerRumor(save, pack, 'harvest', time);
  const stale = new SaveStore(() => {});
  rejectWrites = true;
  assert.equal(resolveRumor(save, pack, event.id, 'lift', time + 50), undefined);
  assert.equal(save.state.spiritStones, 500);
  assert.equal(activeRumor(save, pack, time + 50).id, event.id);
  rejectWrites = false;
  assert.equal(resolveRumor(save, pack, event.id, 'lift', time + 55).reward, 2);
  assert.equal(resolveRumor(stale, pack, event.id, 'turn', time + 60), undefined);
  const reloaded = new SaveStore(() => {});
  assert.equal(resolveRumor(reloaded, pack, event.id, 'lift', time + 65), undefined);
  assert.equal(reloaded.state.spiritStones, 502);
  assert.equal(reloaded.state.rumors.history[event.id].choiceId, 'lift');
});

test('area-based offers still require the right area and spirit offers require ranch unlock', () => {
  const save = enter();
  assert.equal(offerRumor(save, pack, 'sale', time), undefined);
  save.update((state) => { state.area = 'ranch'; });
  assert.equal(offerRumor(save, pack, 'ranch-visit', time), undefined);
  save.update((state) => { state.story.step = 'ranch'; });
  assert.equal(offerRumor(save, pack, 'ranch-visit', time).id, 'ranch-feeding-bell');
});

test('spirit rumors stay available after the rebuilt sect opens', () => {
  const save = enter();
  save.update((state) => {
    state.area = 'ranch';
    state.story.step = 'restored';
  });
  assert.equal(offerRumor(save, pack, 'ranch-visit', time).id, 'ranch-feeding-bell');
});

test('shop offers require village entry, a valid date and an unlocked active area', () => {
  const save = new SaveStore(() => {});
  assert.equal(offerRumor(save, pack, 'limited-visit', time), undefined);
  save.enterVillage();
  assert.equal(offerRumor(save, pack, 'limited-visit', time - 7 * 86_400_000), undefined);
  assert.equal(offerRumor(save, pack, 'limited-visit', time + 35 * 86_400_000), undefined);
  for (const area of ['ranch', 'shop', 'gamble']) {
    save.update((state) => { state.area = area; });
    assert.equal(offerRumor(save, pack, 'limited-visit', time), undefined);
  }
  assert.equal(save.state.rumors.pending, null);
});

for (const area of MAP_AREAS) {
  test(`the same limited shop rumor can be offered and resolved from ${area}`, () => {
    const save = enter();
    if (area === 'ranch') save.update((state) => { state.story.step = 'ranch'; });
    if (area !== 'farm') {
      assert.equal(save.startTravel(area, time - 10_000), true);
      assert.equal(offerRumor(save, pack, 'limited-visit', time - 10_000), undefined);
      assert.equal(save.finishTravel(time), area);
    }
    const event = offerRumor(save, pack, 'limited-visit', time);
    assert.equal(event.id, 'paper-windmill-day');
    const reloaded = new SaveStore(() => {});
    assert.equal(resolveRumor(reloaded, pack, event.id, 'turn', time + 1).reward, 2);
    assert.equal(reloaded.state.spiritStones, 502);
    assert.equal(reloaded.startTravel(area === 'farm' ? 'market' : 'farm', time + 2), true);
    assert.ok(reloaded.finishTravel(time + 10_000));
    assert.equal(offerRumor(reloaded, pack, 'limited-visit', time + 2 + event.cooldownMs), undefined);
  });
}

test('published pack carries all six reviewed meme rumors', () => {
  const published = JSON.parse(readFileSync(new URL('../../public/rumors/latest.json', import.meta.url), 'utf8'));
  assert(isRumorPack(published));
  assert.equal(published.version, 7);
  assert.equal(published.events.length, 12);
  const adapted = published.events.filter((event) => event.origin === 'adapted');
  assert.deepEqual(adapted.map((event) => event.sourceId).sort(), [
    'big-water-watering-can', 'handmade-village-cart', 'layered-subsidy-roast-potato',
    'mogging-word-of-year', 'not-heartburn-stall', 'rubber-duck-debugging',
  ]);
  assert.equal(new Set(adapted.map((event) => event.id)).size, 6);
});

test('rejects duplicate events, markup, incorrect triggers and economy-breaking branches', () => {
  assert(isRumorPack(pack));
  assert(!isRumorPack({ ...pack, events: [...pack.events, pack.events[0]] }));
  for (const edit of [
    (event) => { event.title = '<img src=x>'; },
    (event) => { event.trigger = 'sale'; },
    (event) => { event.choices[0].reward = 300; },
    (event) => { event.choices[0].action = 'buy'; },
  ]) {
    const copy = structuredClone(pack);
    edit(copy.events[0]);
    assert(!isRumorPack(copy));
  }
});

test('street, sale, and dog features keep their event categories and unlock requirements', () => {
  const template = pack.events.find(({ category }) => category === 'spirit');
  const event = { ...template, id: 'test-dog-bell', trigger: 'dog-greet', prop: 'dog-bell' };
  const themed = { ...pack, events: [event] };
  assert.equal(isRumorPack(themed), true);
  assert.equal(isRumorPack({ ...themed, events: [{ ...event, prop: 'candied-skewer' }] }), false);
  assert.equal(isRumorPack({ ...themed, events: [{ ...event, category: 'stall' }] }), false);
  const save = enter();
  save.state.story.step = 'ranch';
  save.state.area = 'ranch';
  save.state.business.xp = 38;
  assert.equal(offerRumor(save, themed, 'dog-greet', time), undefined);
  save.state.business.xp = 39;
  assert.equal(offerRumor(save, themed, 'dog-greet', time)?.id, event.id);
  assert.equal(activeRumor(save, themed, time)?.id, event.id);
});
