import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { afterEach, beforeEach, test } from 'node:test';

// SaveStore's constructor parameter property requires transformation in Node 24.
const saveUrl = new URL('../../src/save.ts', import.meta.url);
const hook = registerHooks({
  load(url, context, nextLoad) {
    if (url !== saveUrl.href) return nextLoad(url, context);
    const source = readFileSync(saveUrl, 'utf8');
    return { format: 'module', source: stripTypeScriptTypes(source, { mode: 'transform' }), shortCircuit: true };
  },
});
const {
  AREAS, AREA_POINTS, CROPS, FARM_CARE, GAMBLE_STAKES, MAP_AREAS, MAX_LEVEL, PET_LEVELS, SAVE_KEY, SaveStore,
  askingPrice, cropStage, cropTrouble, gambleBank, harvestQuantity, hasPet, isArea, isMapArea,
  marketChance, plotCount, ranchUnlocked, stockForToday, travelDuration, villageLevel,
} = await import('../../src/save.ts').finally(() => hook.deregister());

const DAY = 86_400_000;
const GARLIC_TIME = 180_000;
const GARLIC = 'crop-0';
const noTrouble = () => .1;
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

// Top-level tests run serially and reload against the same Map within each test.
beforeEach(() => {
  const entries = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, String(value)),
    },
  });
});

afterEach(() => {
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
  else delete globalThis.localStorage;
});

function loadSave() {
  const save = new SaveStore(() => {});
  assert.equal(save.issue, '');
  return save;
}

function enterVillage() {
  const save = loadSave();
  save.enterVillage();
  return save;
}

function growGarlic(save, plantedAt) {
  assert.equal(save.plant(0, 0, plantedAt, noTrouble), 'planted');
  const readyAt = plantedAt + GARLIC_TIME;
  assert.equal(save.harvest(0, readyAt), 'harvested');
  return readyAt;
}

test('village entry grants 500 stones and one gear fruit once, and restart clears the save', () => {
  let save = loadSave();
  assert.equal(save.state.opening, 'pending');
  assert.equal(save.state.worldStartedAt, null);
  assert.equal(save.state.spiritStones, 0);
  assert.equal(save.useFruit(), false);
  assert.equal(save.startTravel('market', Date.now()), false);
  save.enterVillage();
  assert.equal(save.state.version, 8);
  assert.equal(save.state.opening, 'completed');
  assert.ok(Number.isSafeInteger(save.state.worldStartedAt));
  assert.equal(save.state.spiritStones, 500);
  assert.equal(save.state.inventory.gearFruit, 1);
  assert.equal(save.useFruit(), true);
  assert.equal(save.useFruit(), false);
  assert.equal(save.buy('fertilizer', Date.now()), 'bought');
  save.move({ x: 300, y: 450 });
  save.flush();
  const played = structuredClone(save.state);
  save = loadSave();
  save.enterVillage();
  assert.deepEqual(save.state, played);
  assert.equal(save.state.spiritStones, 498);
  assert.equal(save.state.inventory.gearFruit, 0);
  assert.equal(save.state.story.step, 'tea');
  save.restart();
  assert.deepEqual(loadSave().state, save.state);
  assert.equal(save.state.opening, 'pending');
  assert.equal(save.state.spiritStones, 0);
  assert.equal(save.state.inventory.gearFruit, 0);
  assert.equal(save.state.story.step, 'fruit');
});

test('untended tutorial garlic matures in 180 seconds, gives a one-time gift, and nets 4 stones', () => {
  let save = enterVillage();
  const start = Date.now();
  const ready = start + GARLIC_TIME;
  assert.equal(save.plant(1, 0, start, noTrouble), 'locked');
  assert.equal(save.plant(0, 1, start, noTrouble), 'locked');
  assert.equal(save.plant(0, 0, start, () => assert.fail('Tutorial crop rolled for trouble')), 'planted');
  assert.equal(save.state.spiritStones, 495);
  assert.equal(save.plant(0, 0, start + 1, noTrouble), 'occupied');
  assert.equal(save.state.spiritStones, 495);
  assert.deepEqual(save.state.business.cropHistory, { [GARLIC]: 'planted' });
  save = loadSave();
  const crop = save.state.business.plots[0];
  assert.equal(crop.plantedAt, start);
  assert.equal(crop.readyAt, ready);
  assert.equal(crop.trouble, null);
  assert.equal(cropStage(crop, start + 35_999), 'sown');
  assert.equal(cropStage(crop, start + 36_000), 'growing');
  assert.equal(save.harvest(0, ready - 1), 'growing');
  assert.equal(cropStage(crop, ready), 'mature');
  assert.equal(harvestQuantity(save.state, crop, ready), 3);
  assert.equal(save.harvest(0, ready), 'harvested');
  assert.equal(save.harvest(0, ready + 1), 'empty');
  assert.equal(save.state.inventory.fertilizer, 1);
  assert.equal(save.state.inventory.goods[GARLIC], 3);
  assert.equal(save.state.business.harvests, 1);
  assert.equal(save.state.business.xp, 1);
  assert.equal(save.state.business.cropHistory[GARLIC], 'harvested');
  assert.equal(villageLevel(save.state), 2);
  assert.equal(plotCount(save.state), 2);
  assert.equal(save.startTravel('market', ready + 2), true);
  const arrival = save.state.travel.arrivesAt;
  assert.equal(save.finishTravel(arrival), 'market');
  assert.equal(askingPrice(save.state, GARLIC), 3);
  assert.equal(marketChance(save.state, GARLIC), 1);
  assert.equal(save.sell(GARLIC, () => .999), 'sold');
  assert.equal(save.sell(GARLIC, () => 0), 'no-stock');
  save = loadSave();
  assert.equal(save.state.spiritStones, 504);
  assert.deepEqual(save.state.business.lastSale, { item: GARLIC, quantity: 3, price: 3, revenue: 9 });
  assert.equal(save.state.story.step, 'fruit');
  assert.equal(save.state.inventory.gearFruit, 1);
  assert.equal(save.startTravel('farm', arrival + 1), true);
  const farmArrival = save.state.travel.arrivesAt;
  assert.equal(save.finishTravel(farmArrival), 'farm');
  growGarlic(save, farmArrival + 1);
  assert.equal(loadSave().state.inventory.fertilizer, 1);
  assert.equal(save.state.business.cropHistory[GARLIC], 'harvested');
});

test('watering and fertilizer each apply once to the remaining time and persist', () => {
  let save = enterVillage();
  const start = Date.now();
  assert.equal(save.tend(0, 'water', start), 'unavailable');
  assert.equal(save.plant(0, 0, start + 1, noTrouble), 'planted');
  const planted = start + 1;
  assert.equal(save.tend(0, 'water', planted + 20_000), 'tended');
  const watered = save.state.business.plots[0];
  assert.equal(watered.readyAt, planted + 164_000); // 160,000 remaining × 10%.
  assert.equal(watered.careReduction, 16_000);
  assert.equal(save.tend(0, 'water', planted + 25_000), 'unavailable');
  assert.equal(save.tend(0, 'fertilizer', planted + 30_000), 'no-fertilizer');
  assert.equal(watered.fertilized, false);
  assert.equal(save.buy('fertilizer', planted + 31_000), 'bought');
  assert.equal(save.buy('fertilizer', planted + 32_000), 'bought');
  assert.equal(save.state.spiritStones, 491);
  assert.equal(save.tend(0, 'fertilizer', planted + 40_000), 'tended');
  const matureAt = planted + 139_200; // 124,000 remaining × 20%.
  save = loadSave();
  const caredFor = save.state.business.plots[0];
  assert.equal(caredFor.readyAt, matureAt);
  assert.equal(caredFor.careReduction, 40_800);
  assert.equal(caredFor.watered, true);
  assert.equal(caredFor.fertilized, true);
  assert.equal(CROPS[0].duration, GARLIC_TIME);
  assert.equal(save.tend(0, 'water', planted + 41_000), 'unavailable');
  assert.equal(save.tend(0, 'fertilizer', planted + 42_000), 'unavailable');
  assert.equal(save.state.inventory.fertilizer, 1);
  assert.equal(save.harvest(0, matureAt - 1), 'growing');
  assert.equal(save.harvest(0, matureAt), 'harvested');
  assert.equal(loadSave().state.inventory.goods[GARLIC], 3);
});

test('farm care respects the 30% total reduction cap with preexisting care time', () => {
  let save = enterVillage();
  const start = Date.now();
  assert.equal(FARM_CARE.maxReduction, .3);
  assert.equal(save.plant(0, 0, start, noTrouble), 'planted');
  assert.equal(save.buy('fertilizer', start + 1), 'bought');
  // Ordinary sequential watering and fertilizing stay below the cap. Seed a valid near-cap crop.
  save.update(({ business }) => {
    Object.assign(business.plots[0], { watered: true, readyAt: start + 127_000, careReduction: 53_000 });
  });
  save = loadSave();
  assert.equal(save.tend(0, 'fertilizer', start + 2), 'tended');
  assert.equal(save.state.business.plots[0].careReduction, 54_000);
  assert.equal(save.state.business.plots[0].readyAt, start + 126_000);
  assert.equal(loadSave().state.inventory.fertilizer, 0);
});

for (const { kind, roll, wrongTreatment } of [
  { kind: 'weed', roll: .049, wrongTreatment: 'pest' },
  { kind: 'pest', roll: .05, wrongTreatment: 'weed' },
]) {
  test(`${kind} appears on schedule, can be cleared once, and reduces untreated yield by one`, () => {
    let save = enterVillage();
    const start = growGarlic(save, Date.now()) + 1;
    const troubleAt = start + 63_000;
    assert.equal(save.plant(0, 0, start, () => roll), 'planted');
    assert.equal(save.plant(1, 0, start + 1, () => roll), 'planted');
    const first = save.state.business.plots[0];
    assert.equal(first.trouble.at, troubleAt);
    assert.equal(cropTrouble(first, troubleAt - 1), null);
    assert.equal(save.tend(0, kind, troubleAt - 1), 'unavailable');
    assert.equal(cropTrouble(first, troubleAt), kind);
    assert.equal(save.tend(0, wrongTreatment, troubleAt), 'unavailable');
    const balance = save.state.spiritStones;
    assert.equal(save.tend(0, kind, troubleAt + 1), 'tended');
    save = loadSave();
    assert.equal(save.state.spiritStones, balance);
    assert.equal(save.state.inventory.fertilizer, 1);
    assert.deepEqual(save.state.business.plots[0].trouble, { kind, at: troubleAt, cleared: true });
    assert.equal(save.tend(0, kind, troubleAt + 2), 'unavailable');
    const ready = start + GARLIC_TIME;
    assert.equal(cropTrouble(save.state.business.plots[0], ready), null);
    assert.equal(harvestQuantity(save.state, save.state.business.plots[0], ready), 3);
    assert.equal(harvestQuantity(save.state, save.state.business.plots[1], ready + 1), 2);
    assert.equal(save.harvest(0, ready), 'harvested');
    assert.equal(save.harvest(1, ready + 1), 'harvested');
    assert.equal(loadSave().state.inventory.goods[GARLIC], 8);
    assert.equal(save.plant(0, 0, ready + 2, noTrouble), 'planted');
    assert.equal(save.state.business.plots[0].trouble, null); // Exactly 10% is outside the event range.
  });
}

test('the 300-stone accelerator applies once and can mature a troubled crop immediately', () => {
  let save = enterVillage();
  const start = growGarlic(save, Date.now()) + 1;
  assert.equal(save.buy('accelerator', start), 'bought');
  assert.equal(save.buy('accelerator', start + 1), 'funds');
  assert.equal(save.state.spiritStones, 195);
  assert.equal(save.plant(0, 0, start + 2, noTrouble), 'planted');
  assert.equal(save.accelerate(0, start + 3), true);
  assert.equal(save.state.business.plots[0].readyAt, start + 120_002);
  save.update((state) => { state.spiritStones += 600; });
  assert.equal(save.buy('accelerator', start + 4), 'bought');
  assert.equal(save.accelerate(0, start + 5), false);
  assert.equal(save.state.inventory.accelerators, 1);
  assert.equal(save.plant(1, 0, start + 6, () => 0), 'planted');
  const late = start + 170_006;
  assert.equal(save.accelerate(1, late), true);
  save = loadSave();
  assert.equal(save.state.inventory.accelerators, 0);
  assert.equal(save.state.business.plots[1].accelerated, true);
  assert.equal(save.state.business.plots[1].readyAt, late);
  assert.equal(save.tend(1, 'water', late + 1), 'unavailable');
  assert.equal(save.tend(1, 'fertilizer', late + 2), 'unavailable');
  assert.equal(cropTrouble(save.state.business.plots[1], late + 2), 'weed');
  assert.equal(save.harvest(1, late + 3), 'harvested');
  assert.equal(save.state.inventory.goods[GARLIC], 5);
});

test('saved farm time prevents rollback during care, after reload, and on new planting', (t) => {
  let save = enterVillage();
  const start = Date.now();
  const wallClock = t.mock.method(Date, 'now', () => start + 30_000);
  assert.equal(save.plant(0, 0, start, noTrouble), 'planted');
  save.checkpointFarm(true);
  const checkpoint = save.state.business.clockAt;
  assert.ok(checkpoint >= start + 30_000);
  assert.ok(checkpoint < start + GARLIC_TIME);
  wallClock.mock.mockImplementation(() => start - 60_000);
  save = loadSave();
  assert.ok(save.farmNow() >= checkpoint);
  assert.equal(save.tend(0, 'water', start - 60_000), 'tended');
  const crop = save.state.business.plots[0];
  assert.equal(crop.careReduction, Math.floor((start + GARLIC_TIME - checkpoint) * .1));
  assert.equal(save.state.business.clockAt, checkpoint);
  assert.equal(save.harvest(0, start - 60_000), 'growing');

  wallClock.mock.mockImplementation(() => crop.readyAt + 1000);
  save.checkpointFarm(true);
  const matureCheckpoint = save.state.business.clockAt;
  assert.ok(matureCheckpoint >= crop.readyAt);
  wallClock.mock.mockImplementation(() => start - 60_000);
  save = loadSave();
  assert.equal(save.harvest(0, start - 60_000), 'harvested');
  assert.equal(save.plant(0, 0, start - 60_000, noTrouble), 'planted');
  assert.equal(save.state.business.plots[0].plantedAt, matureCheckpoint);
});

test('30 crop types follow catalog timings and fields unlock at the specified levels', () => {
  assert.equal(CROPS.length, 30);
  assert.equal(new Set(CROPS.map(({ name }) => name)).size, 30);
  assert.equal(CROPS[0].name, '蒜苔');
  assert.equal(CROPS[29].name, '蟠桃');
  const save = enterVillage();
  const thresholds = [1, 2, 4, 8, 14, 20];
  for (const [id, crop] of CROPS.entries()) {
    assert.equal(crop.id, id);
    assert.equal(crop.level, id + 1);
    assert.equal(crop.duration, (3 + Math.floor(id / 2)) * 60_000);
    assert.equal(crop.cost, 5 + id * 2);
    assert.equal(crop.reference, 3 + id);
    save.state.business.xp = id;
    assert.equal(plotCount(save.state), thresholds.filter((level) => level <= id + 1).length);
  }
});

test('double harvest XP unlocks crossed crop levels, expires on time, and continues past the crop catalog', () => {
  let save = enterVillage();
  const start = Date.now();
  save.update((state) => { state.business.xp = 8; });
  assert.equal(save.buy('selfLove', start), 'unavailable');
  const planted = growGarlic(save, start + 1) + 1;
  assert.equal(villageLevel(save.state), 10);
  assert.equal(save.buy('selfLove', planted), 'bought');
  assert.equal(save.plant(0, 10, planted + 1, noTrouble), 'locked');
  assert.equal(save.plant(0, 0, planted + 2, noTrouble), 'planted');
  assert.equal(save.plant(1, 0, planted + 60_001, noTrouble), 'planted');
  const firstReady = planted + 2 + GARLIC_TIME;
  assert.equal(save.consumeFruit('selfLove', firstReady - 1), true);
  const expires = firstReady + 59_999;
  save = loadSave();
  assert.equal(save.state.effects.xpUntil, expires);
  assert.equal(save.harvest(0, firstReady), 'harvested');
  assert.equal(villageLevel(save.state), 12);
  assert.equal(save.plant(0, 10, firstReady + 1, noTrouble), 'planted');
  assert.equal(save.plant(2, 11, firstReady + 2, noTrouble), 'planted');
  assert.equal(save.plant(3, 12, firstReady + 3, noTrouble), 'locked');
  assert.equal(save.state.business.cropHistory['crop-10'], 'planted');
  assert.equal(save.state.business.cropHistory['crop-11'], 'planted');
  assert.equal(save.harvest(1, expires), 'harvested');
  assert.equal(villageLevel(save.state), 13);

  save.update((state) => {
    state.business.xp = 28;
    state.inventory.fruits.selfLove = 1;
  });
  assert.equal(save.plant(1, 29, expires + 2, noTrouble), 'locked');
  assert.equal(save.plant(1, 0, expires + 3, noTrouble), 'planted');
  const capHarvest = expires + 3 + GARLIC_TIME;
  assert.equal(save.consumeFruit('selfLove', capHarvest - 1), true);
  assert.equal(save.harvest(1, capHarvest), 'harvested');
  assert.equal(save.state.business.xp, 30);
  assert.equal(villageLevel(save.state), 31);
  assert.equal(save.plant(1, 29, capHarvest + 1, noTrouble), 'planted');
  const finalReady = capHarvest + 1 + 17 * 60_000;
  assert.equal(save.harvest(1, finalReady), 'harvested');
  save = loadSave();
  assert.equal(save.state.business.xp, 31);
  assert.equal(villageLevel(save.state), 32);
  assert.equal(save.state.inventory.goods['crop-29'], 3);
  assert.equal(save.state.business.cropHistory['crop-29'], 'harvested');
});

test('five mounts unlock every ten levels and experience caps at level 50', () => {
  const save = enterVillage();
  save.update((state) => { state.business.xp = MAX_LEVEL - 1; });
  for (const mount of Object.keys(PET_LEVELS)) assert.equal(hasPet(save.state, mount), false);
  save.update((state) => { state.story.step = 'ranch'; });
  for (const [mount, level] of Object.entries(PET_LEVELS)) {
    save.update((state) => { state.business.xp = level - 2; });
    assert.equal(hasPet(save.state, mount), false, `${mount} is locked before level ${level}`);
    save.update((state) => { state.business.xp = level - 1; });
    assert.equal(hasPet(save.state, mount), true, `${mount} unlocks at level ${level}`);
  }
  save.update((state) => { state.business.xp = 48; });
  growGarlic(save, Date.now());
  growGarlic(save, Date.now() + GARLIC_TIME + 1);
  assert.equal(save.state.business.xp, 49);
  assert.equal(villageLevel(save.state), 50);
});

test('farm and market reject insufficient funds and invalid prices and quote changes affect later sales', () => {
  let save = loadSave();
  const start = Date.now();
  assert.equal(save.plant(0, 0, start, noTrouble), 'funds');
  assert.equal(save.state.business.plots[0], null);
  assert.equal(save.buy('fertilizer', start + 1), 'funds');
  save.enterVillage();
  const ready = growGarlic(save, start + 2);
  assert.equal(save.sell(GARLIC, () => .99), 'sold');
  growGarlic(save, ready + 1);
  assert.equal(save.setPrice(GARLIC, 1.5), false);
  assert.equal(save.sell(GARLIC, () => 0, 0), 'invalid-price');
  assert.equal(save.setPrice(GARLIC, 6), true);
  assert.equal(marketChance(save.state, GARLIC), 2 / 3);
  assert.equal(save.sell(GARLIC, () => .75), 'no-buyer');
  save = loadSave();
  assert.equal(askingPrice(save.state, GARLIC), 6);
  assert.equal(save.state.inventory.goods[GARLIC], 3);
  assert.equal(save.state.spiritStones, 499);
  assert.equal(marketChance(save.state, GARLIC, 3), .8);
  assert.equal(save.sell(GARLIC, () => .75, 3), 'sold');
  assert.equal(save.state.spiritStones, 508);
  assert.equal(save.state.business.sales, 2);
  assert.equal(save.state.inventory.goods[GARLIC], undefined);
});

test('stale saves refuse purchases, sales and resets without changing either copy', () => {
  const latest = enterVillage();
  const plantedAt = Date.now();
  assert.equal(latest.plant(0, 0, plantedAt), 'planted');
  assert.equal(latest.harvest(0, plantedAt + GARLIC_TIME), 'harvested');
  const stale = loadSave();
  const before = structuredClone(stale.state);
  assert.equal(latest.buy('fertilizer'), 'bought');
  const persisted = localStorage.getItem(SAVE_KEY);

  assert.equal(stale.buy('accelerator'), 'conflict');
  assert.equal(stale.sell(GARLIC), 'conflict');
  assert.equal(stale.restart(), false);
  assert.deepEqual(stale.state, before);
  assert.equal(localStorage.getItem(SAVE_KEY), persisted);
});

test('only active map areas can be new travel destinations', () => {
  const save = enterVillage();
  const now = Date.now();
  const before = localStorage.getItem(SAVE_KEY);
  assert.deepEqual(MAP_AREAS, ['farm', 'ranch', 'market', 'build']);
  assert.deepEqual(AREAS, [...MAP_AREAS, 'shop', 'gamble']);
  assert.deepEqual(Object.keys(AREA_POINTS), AREAS);
  assert.ok(MAP_AREAS.every(isMapArea));
  for (const retired of ['shop', 'gamble']) {
    assert.equal(isArea(retired), true);
    assert.equal(isMapArea(retired), false);
    assert.equal(save.startTravel(retired, now), false);
  }
  assert.equal(isMapArea(null), false);
  assert.equal(save.state.travel, null);
  assert.equal(localStorage.getItem(SAVE_KEY), before);
});

test('the seed-delivery job persists until collected and cannot pay twice', () => {
  const save = enterVillage();
  assert.equal(save.startSeedDelivery(), false);
  save.update((state) => { state.spiritStones = 0; });
  assert.equal(save.startSeedDelivery(), true);
  assert.equal(save.startSeedDelivery(), false);
  const restored = loadSave();
  assert.equal(restored.state.seedDelivery, true);
  assert.equal(restored.state.spiritStones, 0);
  assert.equal(restored.finishSeedDelivery(), true);
  assert.equal(restored.finishSeedDelivery(), false);
  assert.equal(restored.state.spiritStones, CROPS[0].cost);
  assert.equal(restored.startSeedDelivery(), false);
  assert.equal(restored.plant(0, 0), 'planted');
  assert.equal(restored.startSeedDelivery(), false);
});

test('a guided trip survives reload, even when the wall clock is earlier than departure', () => {
  const save = enterVillage();
  const now = Date.now();
  assert.equal(save.startTravel('market', now, true), true);
  const restored = loadSave();
  assert.equal(restored.state.travel.walkToStall, true);
  assert.equal(restored.travelNow(now - 3600_000), now);
  assert.equal(restored.finishTravel(restored.state.travel.arrivesAt), 'market');
  assert.equal(restored.state.travel, null);
});

test('travel resumes, buildings persist, and finding the enemy unlocks the ranch and revenge battle', () => {
  let save = enterVillage();
  let now = Date.now();
  assert.equal(save.startTravel('ranch', now), false);
  assert.equal(save.buildFence(), false);
  assert.equal(save.buildTeahouse(), false);
  assert.equal(save.ride('duck'), false);
  for (let harvest = 1; harvest <= 5; harvest++) {
    now = growGarlic(save, now + 1);
    assert.equal(save.state.town.blueprints, harvest < 4 ? 0 : 1);
  }
  assert.equal(save.startTravel('build', now + 1), true);
  const arrives = now + 1 + 4_000;
  assert.equal(travelDuration('farm', 'build'), 4_000);
  save = loadSave();
  assert.deepEqual(save.state.travel, { to: 'build', startedAt: now + 1, arrivesAt: arrives });
  assert.equal(save.startTravel('market', now + 2), false);
  assert.equal(save.finishTravel(arrives - 1), null);
  assert.equal(save.state.area, 'farm');
  assert.equal(save.finishTravel(arrives), 'build');
  assert.equal(save.state.travel, null);
  assert.deepEqual(save.state.player, { x: 470, y: 484 });
  assert.equal(save.buildFence(), true);
  assert.equal(save.buildFence(), false);
  assert.equal(save.buildTeahouse(), true);
  assert.equal(save.buildTeahouse(), false);
  assert.equal(save.buy('teahouse-plan', arrives + 1), 'bought');
  assert.equal(save.buildTeahouse(), true);
  assert.equal(save.state.story.step, 'fruit');
  assert.equal(save.getTeaClue(), false);
  assert.equal(save.useFruit(), true);
  assert.equal(save.getTeaClue(), true);
  assert.equal(save.findEnemy(), false);
  assert.equal(save.investigate(), true);
  save = loadSave();
  assert.equal(save.state.town.farmFence, true);
  assert.equal(save.state.town.teahouses, 2);
  assert.equal(save.state.town.blueprints, 0);
  assert.equal(save.state.story.step, 'enemy');
  assert.equal(ranchUnlocked(save.state), false);
  assert.equal(save.startTravel('ranch', arrives + 2), false);
  assert.equal(save.findEnemy(), true);
  assert.equal(ranchUnlocked(save.state), true);
  assert.equal(save.startTravel('ranch', arrives + 3), true);
  now = save.state.travel.arrivesAt;
  assert.equal(save.finishTravel(now), 'ranch');
  assert.equal(save.ride('duck'), false);
  assert.equal(save.ride('dog'), false);
  save.update((state) => { state.business.xp = PET_LEVELS.cow - 1; });
  assert.equal(save.ride('cow'), true);
  assert.equal(save.ride('dog'), false);
  save = loadSave();
  assert.equal(save.state.ranch.mount, 'cow');
  assert.deepEqual(save.state.ranch.tried, ['cow']);
  assert.equal(save.ride(null), true);
  assert.equal(save.beginBattle(), false);
  save.update((state) => { state.business.xp = PET_LEVELS.cat - 2; });
  assert.equal(hasPet(save.state, 'cat'), false);
  assert.equal(save.toggleParty('cat'), false);
  save.update((state) => {
    state.business.xp = PET_LEVELS.cat - 1;
    state.inventory.fruits.toast = 1;
  });
  assert.equal(hasPet(save.state, 'cat'), true);
  assert.equal(save.ride('cat'), true);
  assert.equal(save.toggleParty('duck'), true);
  assert.equal(save.toggleParty('dog'), true);
  assert.equal(save.toggleParty('dog'), true);
  assert.equal(save.toggleParty('dog'), true);
  assert.equal(save.toggleParty('cat'), true);
  assert.equal(save.beginBattle(), true);
  assert.equal(save.toggleParty('duck'), false);
  assert.equal(save.attack('duck', now + 1), 'turn');
  save = loadSave();
  assert.deepEqual(save.state.ranch.party, ['duck', 'dog', 'cat']);
  assert.equal(save.state.ranch.battle.enemy, 55);
  assert.deepEqual(save.state.ranch.battle.health, { duck: 58, dog: 96, cat: 86 });
  assert.equal(save.consumeFruit('toast', now + 2), true);
  assert.equal(save.attack('dog', now + 3), 'turn');
  assert.deepEqual(save.state.ranch.battle.lastTurn, { mount: 'dog', dealt: 20, taken: 0, heartDemon: true });
  assert.equal(save.attack('duck', now + 4), 'turn');
  assert.equal(save.attack('cat', now + 5), 'won');
  save = loadSave();
  assert.equal(save.state.story.step, 'revenge');
  assert.equal(save.state.effects.cultivation, 5);
  assert.equal(save.state.ranch.battle, null);
  assert.equal(save.beginBattle(), false);

  assert.equal(save.advanceSect('listen'), false);
  assert.equal(save.advanceSect('trace'), true);
  save = loadSave();
  assert.equal(save.state.story.step, 'trial');
  assert.equal(save.advanceSect('command'), false);
  assert.equal(save.advanceSect('listen'), true);
  assert.equal(save.advanceSect('listen'), false);
  assert.equal(save.state.effects.cultivation, 8);
  assert.equal(save.advanceSect('raise'), false);
  assert.equal(save.startTravel('build', now + 6), true);
  assert.equal(save.advanceSect('raise'), false);
  assert.equal(save.finishTravel(save.state.travel.arrivesAt), 'build');
  assert.equal(save.advanceSect('welcome'), false);
  assert.equal(save.advanceSect('raise'), true);
  save = loadSave();
  assert.equal(save.state.story.step, 'dedication');
  assert.equal(save.advanceSect('welcome'), true);
  assert.equal(save.advanceSect('welcome'), false);
  save = loadSave();
  assert.equal(save.state.story.step, 'restored');
  assert.equal(save.state.effects.cultivation, 8);
  assert.equal(ranchUnlocked(save.state), true);
  assert.deepEqual(save.state.ranch.party, ['duck', 'dog', 'cat']);
});

test('shop keeps the latest purchased day and quota after wall clock rollback', () => {
  const save = enterVillage();
  const previousDay = Date.now();
  const nextDay = previousDay + DAY;
  const category = 'stall';
  const firstItem = stockForToday(save.state, previousDay).offers.find((item) => item.category === category);
  assert.equal(save.buy(firstItem.id, previousDay), 'bought');
  const nextStock = stockForToday(save.state, nextDay);
  const nextItem = nextStock.offers.find((item) => item.category === category && item.id !== firstItem.id);
  assert.equal(save.buy(nextItem.id, nextDay), 'bought');
  const restored = loadSave();
  const rolledBack = stockForToday(restored.state, previousDay);
  assert.equal(rolledBack.day, nextStock.day);
  assert.equal(rolledBack.remaining.stall, 4);
  assert.equal(restored.buy(nextItem.id, previousDay), 'limit');
  assert.equal(restored.state.inventory.goods[firstItem.id], 1);
});

test('shop enforces shared quotas, rotates at Beijing midnight, and supplies resale goods', () => {
  let save = enterVillage();
  const start = Date.now();
  assert.equal(save.buy('teahouse-plan', start), 'unavailable');
  assert.equal(stockForToday(save.state, start).offers.filter(({ category }) => category === 'fruit').length, 0);
  save.update((state) => {
    state.business.xp = 29;
    state.spiritStones = 5000;
  });
  // Leave at least a minute before the chosen Beijing midnight for the transaction sequence.
  const beijingOffset = 8 * 3_600_000;
  const midnight = (Math.floor((start + 60_000 + beijingOffset) / DAY) + 1) * DAY - beijingOffset;
  let now = midnight - 60_000;
  const stock = stockForToday(save.state, now);
  const fruits = stock.offers.filter(({ category }) => category === 'fruit');
  const stalls = stock.offers.filter(({ category }) => category === 'stall');
  assert.equal(fruits.length, 3);
  assert.equal(stalls.length, 5);
  assert.equal(stock.refreshAt, midnight);
  for (let purchase = 0; purchase < 9; purchase++) assert.equal(save.buy(fruits[0].id, ++now), 'bought');
  assert.equal(save.buy(fruits[1].id, ++now), 'bought');
  assert.equal(save.buy(fruits[2].id, ++now), 'limit');
  assert.equal(save.buy('teahouse-plan', ++now), 'bought');
  assert.equal(save.buy('teahouse-plan', ++now), 'bought');
  assert.equal(save.buy('teahouse-plan', ++now), 'limit');
  for (const { id } of stalls) assert.equal(save.buy(id, ++now), 'bought');
  assert.equal(save.buy(stalls[0].id, ++now), 'limit');
  assert.equal(save.buy('fertilizer', ++now), 'bought');
  save = loadSave();
  assert.equal(save.state.inventory.fruits[fruits[0].id], 9);
  assert.equal(save.state.town.blueprints, 2);
  assert.deepEqual(stockForToday(save.state, midnight - 1).remaining, { fruit: 0, blueprint: 0, stall: 0, tool: Infinity });
  const { id, price } = stalls[0];
  const resale = Math.ceil(price * 1.3);
  const balance = save.state.spiritStones;
  assert.equal(askingPrice(save.state, id), resale);
  assert.equal(save.sell(id, () => .99), 'sold');
  assert.equal(save.state.spiritStones, balance + resale);
  const refreshed = stockForToday(save.state, midnight);
  assert.equal(refreshed.day, stock.day + 1);
  assert.deepEqual(refreshed.remaining, { fruit: 10, blueprint: 2, stall: 5, tool: Infinity });
  assert.notDeepEqual(refreshed.offers.filter(({ category }) => category === 'fruit'), fruits);
  assert.notDeepEqual(refreshed.offers.filter(({ category }) => category === 'stall'), stalls);
  assert.equal(save.buy('teahouse-plan', midnight), 'bought');
});

test('fruit effects persist, obey level and rank limits, and double yield only during the window', () => {
  let save = enterVillage();
  const start = Date.now();
  save.update((state) => {
    state.business.xp = 13;
    state.inventory.fruits = { graceful: 2, breakthrough: 2, helper: 1, reward: 2 };
  });
  assert.equal(save.consumeFruit('breakthrough', start), false);
  assert.equal(save.consumeFruit('graceful', start + 1), true);
  assert.equal(save.consumeFruit('graceful', start + 2), false);
  save.update((state) => { state.business.xp = 14; });
  assert.equal(save.consumeFruit('breakthrough', start + 3), true);
  assert.equal(save.state.effects.cultivation, 1);
  assert.equal(save.consumeFruit('reward', start + 4), false);
  save.update((state) => {
    state.business.xp = 29;
    state.effects.villageRank = 2;
  });
  assert.equal(save.consumeFruit('breakthrough', start + 5), true);
  assert.equal(save.consumeFruit('reward', start + 6), true);
  assert.equal(save.consumeFruit('reward', start + 7), false);
  const planted = growGarlic(save, start + 8) + 1;
  assert.equal(save.plant(0, 0, planted, () => 0), 'planted');
  assert.equal(save.plant(1, 0, planted + 4999, noTrouble), 'planted');
  const ready = planted + GARLIC_TIME;
  assert.equal(save.consumeFruit('helper', ready - 1), true);
  save = loadSave();
  assert.equal(save.state.effects.graceful, true);
  assert.equal(save.state.effects.cultivation, 5);
  assert.equal(save.state.effects.villageRank, 1);
  assert.equal(save.state.effects.yieldUntil, ready + 4999);
  assert.equal(harvestQuantity(save.state, save.state.business.plots[0], ready), 5);
  assert.equal(save.harvest(0, ready), 'harvested');
  assert.equal(harvestQuantity(save.state, save.state.business.plots[1], ready + 4999), 3);
  assert.equal(save.harvest(1, ready + 4999), 'harvested');
  assert.equal(save.state.inventory.goods[GARLIC], 11);
});

test('gambling transfers stakes at the 50% boundary and reopens 14 days after depletion', () => {
  let save = enterVillage();
  let now = Date.now();
  assert.deepEqual(GAMBLE_STAKES, [5, 10, 20, 50, 100, 200, 500, 1000]);
  assert.equal(gambleBank(save.state, now), 5000);
  assert.equal(save.wager(1, ++now, () => 0), 'invalid');
  assert.equal(save.wager(1000, ++now, () => 0), 'funds');
  assert.equal(save.wager(5, ++now, () => .499), 'won');
  assert.equal(save.state.spiritStones, 505);
  assert.equal(save.state.gamble.bank, 4995);
  assert.equal(save.wager(5, ++now, () => .5), 'lost');
  save = loadSave();
  assert.equal(save.state.spiritStones, 500);
  assert.deepEqual(save.state.gamble, { bank: 5000, reopenAt: null, last: { stake: 5, won: false } });
  assert.equal(save.wager(500, ++now, () => 0), 'won');
  for (let wins = 0; wins < 4; wins++) assert.equal(save.wager(1000, ++now, () => 0), 'won');
  assert.equal(save.wager(1000, ++now, () => 0), 'bank');
  assert.equal(save.wager(500, ++now, () => 0), 'won');
  const reopens = now + 14 * DAY;
  save = loadSave();
  assert.equal(save.state.spiritStones, 5500);
  assert.equal(save.state.gamble.reopenAt, reopens);
  assert.equal(gambleBank(save.state, reopens - 1), 0);
  assert.equal(save.wager(5, reopens - 1, () => 0), 'closed');
  assert.equal(save.reopenGamble(reopens - 1), false);
  assert.equal(gambleBank(save.state, reopens), 5000);
  assert.equal(save.reopenGamble(reopens), true);
  assert.deepEqual(loadSave().state.gamble, { bank: 5000, reopenAt: null, last: null });
  assert.equal(save.wager(5, reopens + 1, () => 0), 'won');
});

test('v7 mounts are filtered by the new ten-level gates without disturbing valid battles', () => {
  const save = enterVillage();
  save.update((state) => { state.business.xp = 49; state.story.step = 'ranch'; });
  assert.equal(save.ride('dog'), true);
  assert.equal(save.ride('cat'), true);
  assert.equal(save.toggleParty('dog'), true);
  assert.equal(save.toggleParty('cat'), true);
  assert.equal(save.beginBattle(), true);
  assert.equal(save.attack('cat'), 'turn');
  const valid = structuredClone(save.state);
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...valid, version: 7 }));
  assert.deepEqual(loadSave().state, valid);

  localStorage.setItem(SAVE_KEY, JSON.stringify({
    ...valid, version: 7, business: { ...valid.business, xp: 9 },
    ranch: { mount: 'dog', tried: ['dog', 'cat'], party: ['dog', 'cat'], battle: valid.ranch.battle },
  }));
  const migrated = loadSave();
  assert.equal(migrated.state.version, 8);
  assert.equal(migrated.state.ranch.mount, null);
  assert.deepEqual(migrated.state.ranch.tried, []);
  assert.deepEqual(migrated.state.ranch.party, []);
  assert.equal(migrated.state.ranch.battle, null);
  assert.equal(hasPet(migrated.state, 'cow'), true);
  assert.equal(hasPet(migrated.state, 'penguin'), false);
});

test('v8 saves remap retired areas and trips while retaining the rest of the save', () => {
  const save = enterVillage();
  const now = Date.now();
  save.update((state) => {
    state.story.step = 'ranch';
    state.town.teahouses = 1;
  });
  assert.equal(save.buy('fertilizer', now), 'bought');
  assert.equal(save.wager(5, now, () => 0), 'won');
  assert.equal(save.updateRumors((progress) => {
    progress.clockAt = now;
    progress.nextAt = now + 180_000;
    progress.pending = { id: 'paper-windmill-day', offeredAt: now, version: 1 };
    progress.history['paper-windmill-day'] = { nextAt: now + DAY, choiceId: null, reward: 0 };
  }), true);

  for (const [area, destination, from, to] of [
    ['shop', null, 'market', null],
    ['gamble', null, 'market', null],
    ['build', 'shop', 'build', 'market'],
    ['farm', 'gamble', 'farm', 'market'],
    ['shop', 'ranch', 'market', 'ranch'],
    ['gamble', 'farm', 'market', 'farm'],
    ['market', 'gamble', 'market', null],
    ['shop', 'market', 'market', null],
    ['shop', 'gamble', 'market', null],
  ]) {
    const player = { x: 350, y: 480 };
    const startedAt = now + 1;
    const old = { ...save.state, area, player, travel: destination === null ? null : {
      to: destination, startedAt, arrivesAt: startedAt + travelDuration(area, destination),
    } };
    localStorage.setItem(SAVE_KEY, JSON.stringify(old));
    const expected = {
      ...old, area: from, player: from === area ? player : { x: 660, y: 484 }, travel: to === null ? null : {
        to, startedAt, arrivesAt: startedAt + travelDuration(from, to),
      },
    };
    const migrated = loadSave();
    assert.deepEqual(migrated.state, expected, `${area} to ${destination}`);
    assert.deepEqual(JSON.parse(localStorage.getItem(SAVE_KEY)), expected);
    assert.deepEqual(loadSave().state, expected);
    if (expected.travel) {
      assert.equal(migrated.finishTravel(expected.travel.arrivesAt - 1), null);
      assert.equal(migrated.finishTravel(expected.travel.arrivesAt), to);
      if (to === 'market') assert.deepEqual(migrated.state.player, { x: 660, y: 484 });
    }
  }
});

test('migration still rejects invalid stored travel durations', () => {
  const save = enterVillage();
  const startedAt = Date.now();
  for (const [area, to] of [['shop', 'market'], ['farm', 'gamble'], ['farm', 'market']]) {
    const travel = { to, startedAt, arrivesAt: startedAt + travelDuration(area, to) + 1 };
    const saved = JSON.stringify({ ...save.state, area, travel });
    localStorage.setItem(SAVE_KEY, saved);
    assert.match(new SaveStore(() => {}).issue, /无法读取/);
    assert.equal(localStorage.getItem(SAVE_KEY), saved);
  }
});

for (const version of [5, 6]) {
  test(`v${version} save migrates active crops, history, and existing progress to v8`, () => {
    const start = Date.now();
    const legacy = {
      version, opening: 'completed', openingBeat: 0, worldStartedAt: start - 1000,
      area: version === 5 ? 'shop' : 'gamble', player: { x: 350, y: 480 }, spiritStones: 123,
      inventory: { gearFruit: 0, goods: { 'crop-2': 3 }, fruits: {}, accelerators: 1 },
      story: { step: 'ranch' },
      business: {
        prices: { 'crop-3': 6 }, xp: 4, harvests: 4, sales: 1,
        lastSale: { item: 'crop-3', quantity: 3, price: 6, revenue: 18 },
        plots: [
          { id: 0, plantedAt: start, readyAt: start + 180_000 },
          { id: 1, plantedAt: start + 1, readyAt: start + 120_001 },
          { id: 2, plantedAt: start + 2, readyAt: start + 240_002 }, null, null, null,
        ],
      },
      effects: { graceful: false, xpUntil: 0, wardUntil: 0, yieldUntil: 0, cultivation: 0, villageRank: 100 },
      ranch: { mount: 'duck', tried: ['duck'], party: ['duck'], battle: null },
      town: { teahouses: 1, blueprints: 0, levelBlueprintGranted: true },
      shop: { day: 0, bought: {} }, gamble: { bank: 5000, reopenAt: null, last: null },
    };
    const startedAt = start + 3;
    if (version === 6) legacy.travel = { to: 'farm', startedAt, arrivesAt: startedAt + travelDuration('gamble', 'farm') };
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    const save = loadSave();
    assert.equal(save.state.version, 8);
    assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).version, 8);
    assert.equal(save.state.spiritStones, 123);
    assert.equal(save.state.inventory.fertilizer, 0);
    assert.deepEqual(save.state.inventory.goods, legacy.inventory.goods);
    assert.equal(save.state.town.farmFence, false);
    assert.equal(save.state.town.teahouses, 1);
    assert.equal(save.state.ranch.mount, null);
    assert.deepEqual(save.state.ranch.tried, []);
    assert.deepEqual(save.state.ranch.party, []);
    assert.equal(save.state.area, 'market');
    assert.deepEqual(save.state.player, { x: 660, y: 484 });
    assert.deepEqual(save.state.travel, version === 6 ? {
      to: 'farm', startedAt, arrivesAt: startedAt + travelDuration('market', 'farm'),
    } : null);
    assert.deepEqual(save.state.business.lastSale, legacy.business.lastSale);
    assert.deepEqual(save.state.business.cropHistory, {
      'crop-0': 'planted', 'crop-1': 'planted', 'crop-2': 'harvested', 'crop-3': 'harvested',
    });
    assert.equal(save.state.business.clockAt, start + 2);
    assert.deepEqual(save.state.business.plots[0], {
      ...legacy.business.plots[0], watered: false, fertilized: false, accelerated: false, careReduction: 0, trouble: null,
    });
    assert.equal(save.state.business.plots[1].accelerated, true);
    assert.equal(save.accelerate(1, start + 4), false);
    assert.equal(save.harvest(0, start + GARLIC_TIME), 'harvested');
    assert.equal(save.state.inventory.fertilizer, 0);
    assert.deepEqual(loadSave().state, save.state);
  });
}

for (const version of [1, 2, 3, 4]) {
  test(`v${version} single-plot save retains legacy goods, progress, and the mount level gate`, () => {
    const start = Date.now();
    const harvests = version <= 2 ? 28 : 49;
    const legacy = {
      version, opening: 'completed', worldStartedAt: start - 1000,
      area: 'ranch', player: { x: 1000, y: 490 }, spiritStones: 321,
      inventory: { gearFruit: 0, garlicScapes: 6 }, story: { step: 'clue' },
      business: {
        price: 4, crop: { plantedAt: start, readyAt: start + GARLIC_TIME }, harvests, sales: 1,
        lastSale: { quantity: 3, price: 4, revenue: 12 },
      },
      ranch: { unlocked: true, mount: 'pig', tried: ['pig', 'duck', 'duck'] },
      town: { teahouseBuilt: version >= 3 },
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    const save = loadSave();
    const expectedCat = harvests === 49;
    const expectedTried = expectedCat ? ['cat', 'duck'] : harvests >= PET_LEVELS.duck - 1 ? ['duck'] : [];
    assert.equal(save.state.version, 8);
    assert.equal(save.state.worldStartedAt, legacy.worldStartedAt);
    assert.equal(save.state.spiritStones, 321);
    assert.equal(save.state.area, 'ranch');
    assert.equal(save.state.player.x, 1000);
    assert.equal(save.state.story.step, 'ranch');
    assert.equal(save.state.ranch.mount, expectedCat ? 'cat' : null);
    assert.deepEqual(save.state.ranch.tried, expectedTried);
    assert.equal(save.state.town.teahouses, expectedCat ? 1 : 0);
    assert.equal(save.state.town.blueprints, expectedCat ? 0 : 1);
    assert.equal(save.state.business.xp, harvests);
    assert.equal(save.state.business.clockAt, start);
    assert.equal(askingPrice(save.state, GARLIC), 4);
    assert.deepEqual(save.state.business.lastSale, { ...legacy.business.lastSale, item: GARLIC });
    assert.equal(save.state.business.cropHistory[GARLIC], 'harvested');
    assert.equal(save.state.inventory.goods[GARLIC], 6);
    assert.equal(save.state.business.plots[0].id, 0);
    assert.equal(save.state.business.plots[0].readyAt, start + GARLIC_TIME);
    assert.equal(save.state.business.plots[0].trouble, null);
    assert.equal(save.harvest(0, start + GARLIC_TIME), 'harvested');
    assert.equal(loadSave().state.inventory.goods[GARLIC], 9);
  });
}

test('a position beyond the original map width reloads only on the market street', () => {
  const save = enterVillage();
  const eastLane = { x: 2170, y: 498 };
  const market = { ...save.state, area: 'market', player: eastLane };
  localStorage.setItem(SAVE_KEY, JSON.stringify(market));
  assert.deepEqual(loadSave().state.player, eastLane);

  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...market, area: 'farm' }));
  assert.notEqual(new SaveStore(() => {}).issue, '');
});

test('an unreadable save stays intact until restart', () => {
  const unreadable = '{incomplete';
  localStorage.setItem(SAVE_KEY, unreadable);
  const save = new SaveStore(() => {});
  assert.match(save.issue, /无法读取/);
  save.enterVillage();
  assert.equal(localStorage.getItem(SAVE_KEY), unreadable);
  save.restart();
  assert.equal(loadSave().state.opening, 'pending');
});
