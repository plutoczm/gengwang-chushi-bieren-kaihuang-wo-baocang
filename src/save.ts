import type { RumorProgress } from './rumors';

export const WORLD = { width: 1280, height: 720 };
export const WALK_AREA = { left: 42, right: WORLD.width - 42, top: 318, bottom: 641 };
export const MARKET_WIDTH = 2520;
export const MARKET_WALK = { left: WALK_AREA.left, right: MARKET_WIDTH - 42, top: 344, bottom: 626 };
export const SAVE_KEY = 'wu-village.save';
const SAVE_VERSION = 8;
export const MAX_LEVEL = 50;
export const FARM_CARE = {
  water: .1, fertilizer: .2, maxReduction: .3, troubleChance: .1,
  troubleAt: .35, yieldPenalty: 1, minimumYield: 1, fertilizerPrice: 2, firstHarvestGift: 1,
} as const;
export const REFERENCE_PRICE = 3;
export const CROP_YIELD = 3;
export const TEAHOUSE_LEVEL = 5;
export const GAMBLE_STAKES = [5, 10, 20, 50, 100, 200, 500, 1000] as const;
export const GAMBLE_BANK = 5000;
const DAY = 86_400_000;
const SHOP_OFFSET = 8 * 3_600_000;
const GAMBLE_REOPEN_DELAY = 14 * DAY;
export const PLOT_LEVELS = [1, 2, 4, 8, 14, 20];

export const CROPS = [
  '蒜苔', '白萝卜', '胡萝卜', '小白菜', '番茄', '黄瓜', '茄子', '青椒', '玉米', '草莓',
  '秋葵', '南瓜', '西瓜', '葡萄', '蓝莓', '蜜桃', '猕猴桃', '柚子', '石榴', '莲蓬',
  '青梅', '荔枝', '菠萝', '杨梅', '枇杷', '桑葚', '火龙果', '雪莲', '朱果', '蟠桃',
].map((name, id) => ({
  id, name, level: id + 1, duration: (3 + Math.floor(id / 2)) * 60_000,
  cost: 5 + id * 2, reference: REFERENCE_PRICE + id,
  color: [0x82a352, 0x96b258, 0xbc7854, 0x63a66a, 0xb85b45, 0x579471][id % 6],
}));

export type Position = { x: number; y: number };
export const MAP_AREAS = ['farm', 'ranch', 'market', 'build'] as const;
export type MapArea = typeof MAP_AREAS[number];
export const AREAS = [...MAP_AREAS, 'shop', 'gamble'] as const;
export type Area = typeof AREAS[number];
export const AREA_POINTS: Record<Area, Position> = {
  farm: { x: 23, y: 66 }, ranch: { x: 25, y: 31 }, market: { x: 49, y: 57 },
  build: { x: 69, y: 32 }, shop: { x: 48, y: 28 }, gamble: { x: 80, y: 67 },
};
export type Mount = 'cow' | 'penguin' | 'duck' | 'dog' | 'cat';
export const PET_LEVELS: Record<Mount, number> = { cow: 10, penguin: 20, duck: 30, dog: 40, cat: 50 };
export const STORY_STEPS = ['fruit', 'tea', 'clue', 'enemy', 'ranch', 'revenge', 'trial', 'rebuild', 'dedication', 'restored'] as const;
export type StoryStep = typeof STORY_STEPS[number];
export const PACT_CULTIVATION = 3;
const SECT_ACTIONS = {
  trace: { from: 'revenge', to: 'trial', area: 'ranch' },
  listen: { from: 'trial', to: 'rebuild', area: 'ranch' },
  raise: { from: 'rebuild', to: 'dedication', area: 'build' },
  welcome: { from: 'dedication', to: 'restored', area: 'build' },
} as const;
export const PET_STATS: Record<Mount, { health: number; attack: number }> = {
  cow: { health: 112, attack: 16 }, penguin: { health: 78, attack: 21 },
  duck: { health: 80, attack: 17 }, dog: { health: 96, attack: 20 }, cat: { health: 86, attack: 23 },
};
export const ENEMY_HEALTH = 72;
const ENEMY_ATTACK = 22;

const AREA_SPAWNS: Record<Area, Position> = {
  farm: { x: 620, y: 490 }, ranch: { x: 620, y: 486 }, market: { x: 660, y: 484 },
  build: { x: 470, y: 484 }, shop: { x: 630, y: 484 }, gamble: { x: 610, y: 484 },
};

export const FRUITS = {
  graceful: { name: '曼妙果', level: 5, description: '吃下后，主角的身形变得曼妙。' },
  selfLove: { name: '老己果', level: 10, description: '更爱老己，接下来 1 分钟获得双倍经验。' },
  breakthrough: { name: '破鼎果', level: 15, description: '提升修为，初始加 1 点，每高 5 级多加 1 点。' },
  toast: { name: '敬杯果', level: 20, description: '敬自己一杯，5 秒内抵御心魔攻击。' },
  helper: { name: '嘉豪果', level: 25, description: '嘉豪帮忙干活，接下来 5 秒收成翻倍。' },
  reward: { name: '蒸蚌果', level: 30, description: '功夫小猫颁发一张吴家村嘉奖令，风云榜上升 1 名。' },
} as const;
export type Fruit = keyof typeof FRUITS;
export const ACCELERATOR_PRICE = 300;
export const ACCELERATOR_MS = 60_000;
type ShopCategory = 'fruit' | 'blueprint' | 'stall' | 'tool';
interface Offer { id: string; name: string; category: ShopCategory; price: number; level: number; }
const FRUIT_PRICES: Record<Fruit, number> = { graceful: 18, selfLove: 36, breakthrough: 85, toast: 60, helper: 85, reward: 120 };
const STALL_ITEMS: Record<string, { name: string; price: number }> = {
  'paper-kite': { name: '纸鸢', price: 8 }, 'tea-brick': { name: '茶砖', price: 16 },
  'bamboo-basket': { name: '竹编篮', price: 12 }, 'clay-figurine': { name: '泥偶', price: 10 },
  'osmanthus-cake': { name: '桂花糕', price: 14 }, 'embroidered-pouch': { name: '绣花荷包', price: 24 },
  'berry-jam': { name: '山莓酱', price: 20 },
};
export const SHOP_LIMITS: Record<ShopCategory, number> = { fruit: 10, blueprint: 2, stall: 5, tool: Infinity };
const BLUEPRINT_ID = 'teahouse-plan';
const CATALOG: Offer[] = [
  ...(Object.keys(FRUITS) as Fruit[]).map((id) => ({ id, name: FRUITS[id].name, category: 'fruit' as const, level: FRUITS[id].level, price: FRUIT_PRICES[id] })),
  { id: BLUEPRINT_ID, name: '嘴替茶肆图纸', category: 'blueprint', level: TEAHOUSE_LEVEL, price: 60 },
  ...Object.entries(STALL_ITEMS).map(([id, item]) => ({ id, ...item, category: 'stall' as const, level: 1 })),
  { id: 'accelerator', name: '种植加速器', category: 'tool', level: 1, price: ACCELERATOR_PRICE },
  { id: 'fertilizer', name: '肥料', category: 'tool', level: 1, price: FARM_CARE.fertilizerPrice },
];
const CATALOG_BY_ID = new Map(CATALOG.map((offer) => [offer.id, offer]));

export type FarmTreatment = 'water' | 'fertilizer' | 'weed' | 'pest';
type CropTrouble = 'weed' | 'pest';
export interface Crop {
  id: number;
  plantedAt: number;
  readyAt: number;
  watered: boolean;
  fertilized: boolean;
  accelerated: boolean;
  careReduction: number;
  trouble: { kind: CropTrouble; at: number; cleared: boolean } | null;
}

export function cropTrouble(crop: Crop, now: number): CropTrouble | null {
  const trouble = crop.trouble;
  return trouble && !trouble.cleared && now >= Math.min(trouble.at, crop.readyAt) ? trouble.kind : null;
}

export function cropStage(crop: Crop, now: number): 'sown' | 'growing' | 'mature' {
  if (now >= crop.readyAt) return 'mature';
  return now < crop.plantedAt + (crop.readyAt - crop.plantedAt) / 5 ? 'sown' : 'growing';
}

export function harvestQuantity(state: SaveState, crop: Crop, now: number): number {
  const base = CROP_YIELD * (state.effects.yieldUntil > now ? 2 : 1);
  return cropTrouble(crop, now) ? Math.max(FARM_CARE.minimumYield, base - FARM_CARE.yieldPenalty) : base;
}

function cropCareDefaults() {
  return { watered: false, fertilized: false, accelerated: false, careReduction: 0, trouble: null } as const;
}
interface Battle {
  enemy: number;
  turn: number;
  health: Partial<Record<Mount, number>>;
  lastTurn: { mount: Mount; dealt: number; taken: number; heartDemon: boolean } | null;
}
interface Receipt { quantity: number; price: number; revenue: number; item: string; }

export interface SaveState {
  version: typeof SAVE_VERSION;
  opening: 'pending' | 'completed';
  openingBeat: number;
  worldStartedAt: number | null;
  area: Area;
  travel: { to: Area; startedAt: number; arrivesAt: number; walkToStall?: true } | null;
  player: Position;
  spiritStones: number;
  seedDelivery: boolean;
  inventory: { gearFruit: number; goods: Record<string, number>; fruits: Partial<Record<Fruit, number>>; accelerators: number; fertilizer: number };
  story: { step: StoryStep };
  business: { prices: Record<string, number>; plots: (Crop | null)[]; xp: number; harvests: number; sales: number; lastSale: Receipt | null;
    cropHistory: Record<string, 'planted' | 'harvested'>; clockAt: number };
  effects: { graceful: boolean; xpUntil: number; wardUntil: number; yieldUntil: number; cultivation: number; villageRank: number };
  ranch: { mount: Mount | null; tried: Mount[]; party: Mount[]; battle: Battle | null };
  town: { teahouses: number; blueprints: number; levelBlueprintGranted: boolean; farmFence: boolean };
  shop: { day: number; bought: Record<string, number> };
  gamble: { bank: number; reopenAt: number | null; last: { stake: number; won: boolean } | null };
  rumors: RumorProgress;
}

function newRumorProgress(): RumorProgress {
  return { clockAt: 0, nextAt: 0, pending: null, history: {} };
}

function newSave(): SaveState {
  return {
    version: SAVE_VERSION, opening: 'pending', openingBeat: 0, worldStartedAt: null,
    area: 'farm', travel: null, player: { ...AREA_SPAWNS.farm }, spiritStones: 0, seedDelivery: false,
    inventory: { gearFruit: 0, goods: {}, fruits: {}, accelerators: 0, fertilizer: 0 }, story: { step: 'fruit' },
    business: { prices: {}, plots: PLOT_LEVELS.map(() => null), xp: 0, harvests: 0, sales: 0, lastSale: null, cropHistory: {}, clockAt: 0 },
    effects: { graceful: false, xpUntil: 0, wardUntil: 0, yieldUntil: 0, cultivation: 0, villageRank: 100 },
    ranch: { mount: null, tried: [], party: [], battle: null },
    town: { teahouses: 0, blueprints: 0, levelBlueprintGranted: false, farmFence: false },
    shop: { day: 0, bought: {} }, gamble: { bank: GAMBLE_BANK, reopenAt: null, last: null },
    rumors: newRumorProgress(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveCount(value: unknown): value is number {
  return isCount(value) && value > 0;
}

function isCoordinate(value: unknown, min: number, max: number): boolean {
  return typeof value === 'number' && value >= min && value <= max;
}

export function isArea(value: unknown): value is Area {
  return AREAS.some((area) => area === value);
}

export function isMapArea(value: unknown): value is MapArea {
  return MAP_AREAS.some((area) => area === value);
}

export function isMount(value: unknown): value is Mount {
  return value === 'cow' || value === 'penguin' || value === 'duck' || value === 'dog' || value === 'cat';
}

export function villageLevel(state: SaveState): number {
  return Math.min(MAX_LEVEL, 1 + state.business.xp);
}

export function isFruit(value: string | undefined): value is Fruit {
  return value !== undefined && Object.hasOwn(FRUITS, value);
}

export function plotCount(state: SaveState): number {
  return PLOT_LEVELS.filter((level) => villageLevel(state) >= level).length;
}

export function travelDuration(from: Area, to: Area): number {
  const start = AREA_POINTS[from];
  const end = AREA_POINTS[to];
  return (1 + Math.floor(Math.hypot(start.x - end.x, start.y - end.y) / 16)) * 1000;
}

function storyHasRanch(step: StoryStep): boolean {
  return STORY_STEPS.indexOf(step) >= STORY_STEPS.indexOf('ranch');
}

function isStoryStep(step: unknown): step is StoryStep {
  return STORY_STEPS.some((validStep) => step === validStep);
}

export function canStartSeedDelivery(state: SaveState): boolean {
  return state.opening === 'completed' && state.area === 'farm' && !state.travel && !state.seedDelivery
    && state.spiritStones < CROPS[0].cost && !state.business.plots.some(Boolean)
    && !Object.values(state.inventory.goods).some(Boolean);
}

export function ranchUnlocked(state: SaveState): boolean {
  return storyHasRanch(state.story.step);
}

export function hasPet(state: SaveState, mount: Mount): boolean {
  return ranchUnlocked(state) && villageLevel(state) >= PET_LEVELS[mount];
}

export function cropKey(id: number): string {
  return `crop-${id}`;
}

export function goodsInfo(key: string): { name: string; reference: number | null } | undefined {
  if (/^crop-\d+$/.test(key)) {
    const crop = CROPS[Number(key.slice(5))];
    if (crop && key === cropKey(crop.id)) return crop;
  }
  if (Object.hasOwn(STALL_ITEMS, key)) {
    const { name, price } = STALL_ITEMS[key];
    return { name, reference: Math.ceil(price * 1.3) };
  }
}

export function askingPrice(state: SaveState, key: string): number | null {
  return state.business.prices[key] ?? goodsInfo(key)?.reference ?? null;
}

export function marketChance(state: SaveState, key: string, price = askingPrice(state, key)): number {
  const reference = goodsInfo(key)?.reference;
  if (!price || !reference) return 0;
  if (state.business.sales === 0 && price === reference) return 1;
  return 1 / (1 + price / (reference * 4));
}

function shopDay(now: number): number {
  return Math.floor((now + SHOP_OFFSET) / DAY);
}

export function stockForToday(state: SaveState, now = Date.now()) {
  const day = Math.max(shopDay(now), state.shop.day);
  const bought = state.shop.day === day ? state.shop.bought : {};
  const remaining = { ...SHOP_LIMITS };
  for (const [id, count] of Object.entries(bought)) {
    const offer = CATALOG_BY_ID.get(id);
    if (offer) remaining[offer.category] -= count;
  }
  const rotation = (category: ShopCategory, size: number) => {
    const offers = CATALOG.filter((offer) => offer.category === category && offer.level <= villageLevel(state));
    return Array.from({ length: Math.min(offers.length, size) }, (_, index) => offers[(day * 3 + index) % offers.length]);
  };
  return { day, bought, remaining, refreshAt: (day + 1) * DAY - SHOP_OFFSET,
    offers: [...rotation('fruit', 3), CATALOG_BY_ID.get(BLUEPRINT_ID)!, ...rotation('stall', SHOP_LIMITS.stall), ...CATALOG.filter((offer) => offer.category === 'tool')] };
}

export function gambleBank(state: SaveState, now = Date.now()): number {
  return state.gamble.reopenAt !== null && now >= state.gamble.reopenAt ? GAMBLE_BANK : state.gamble.bank;
}

function migratePetUnlocks(value: unknown): unknown {
  if (!isRecord(value) || !isRecord(value.ranch) || !isRecord(value.business) || !isCount(value.business.xp)) return value;
  const xp = Math.min(MAX_LEVEL - 1, value.business.xp);
  const level = xp + 1;
  const step = isRecord(value.story) ? value.story.step : undefined;
  const unlocked = isStoryStep(step) && storyHasRanch(step);
  const owns = (mount: unknown): mount is Mount => unlocked && isMount(mount) && level >= PET_LEVELS[mount];
  const { mount, tried, party, battle } = value.ranch;
  const nextTried = Array.isArray(tried) ? [...new Set(tried.filter(owns))] : [];
  const nextParty = Array.isArray(party) ? party.filter(owns).slice(0, 3) : [];
  const nextMount = owns(mount) ? mount : null;
  if (nextMount && !nextTried.includes(nextMount)) nextTried.push(nextMount);
  const partyChanged = !Array.isArray(party) || nextParty.length !== party.length;
  return {
    ...value, version: SAVE_VERSION, seedDelivery: value.seedDelivery ?? false,
    business: { ...value.business, xp },
    ranch: { ...value.ranch, mount: nextMount, tried: nextTried, party: nextParty, battle: partyChanged ? null : battle ?? null },
  };
}

function migrateSave(value: unknown): unknown {
  if (!isRecord(value)) return value;
  if (value.version === SAVE_VERSION) return migratePetUnlocks({ ...value, rumors: value.rumors ?? newRumorProgress() });
  if (value.version === 7) return migratePetUnlocks(value);
  if (value.version === 5 || value.version === 6) {
    const { business, inventory, town } = value;
    if (!isRecord(business) || !Array.isArray(business.plots) || !isRecord(inventory) || !isRecord(town)) return value;
    const plots = business.plots.map((plot) => {
      if (!isRecord(plot) || !isCount(plot.id) || !isCount(plot.plantedAt) || !isCount(plot.readyAt)) return plot;
      return { ...plot, ...cropCareDefaults(), accelerated: plot.readyAt - plot.plantedAt < (CROPS[plot.id]?.duration ?? 0) };
    });
    const history: Record<string, 'planted' | 'harvested'> = {};
    let clockAt = 0;
    for (const plot of plots) {
      if (!isRecord(plot) || !isCount(plot.id) || !isCount(plot.plantedAt)) continue;
      history[cropKey(plot.id)] = 'planted';
      clockAt = Math.max(clockAt, plot.plantedAt);
    }
    if (isRecord(inventory.goods)) {
      for (const id of CROPS.map((crop) => cropKey(crop.id))) {
        if (isPositiveCount(inventory.goods[id])) history[id] = 'harvested';
      }
    }
    const receipt = business.lastSale;
    if (isRecord(receipt) && CROPS.some((crop) => cropKey(crop.id) === receipt.item)) history[receipt.item as string] = 'harvested';
    return migratePetUnlocks({ ...value, version: SAVE_VERSION, travel: value.version === 5 ? null : value.travel,
      business: { ...business, plots, cropHistory: history, clockAt },
      inventory: { ...inventory, fertilizer: 0 }, town: { ...town, farmFence: false }, rumors: newRumorProgress() });
  }
  if (![1, 2, 3, 4].some((version) => value.version === version)) return value;
  const { story, business, ranch, inventory, town, player } = value;
  if (!isRecord(story) || !isRecord(business) || !isRecord(ranch) || !isRecord(inventory) || !isRecord(player)) return value;
  const migrated = newSave();
  const harvests = isCount(business.harvests) ? business.harvests : 0;
  const built = isRecord(town) && town.teahouseBuilt === true;
  const oldMount = ranch.mount === 'pig' ? 'cat' : ranch.mount;
  const canKeepMount = (mount: unknown): mount is Mount => isMount(mount) && harvests >= PET_LEVELS[mount] - 1;
  const mount = ranch.unlocked && canKeepMount(oldMount) ? oldMount : null;
  const tried = Array.isArray(ranch.tried) ? ranch.tried.map((pet) => pet === 'pig' ? 'cat' : pet).filter(canKeepMount) : [];
  if (mount && !tried.includes(mount)) tried.push(mount);
  const oldCrop = isRecord(business.crop) ? { ...business.crop, ...cropCareDefaults(), id: 0 } : null;
  const oldReceipt = isRecord(business.lastSale) ? { ...business.lastSale, item: cropKey(0) } : null;
  return {
    ...migrated, opening: value.opening, openingBeat: value.openingBeat ?? 0,
    worldStartedAt: value.opening === 'completed' ? value.worldStartedAt ?? Date.now() : null,
    area: value.area === 'ranch' && ranch.unlocked ? 'ranch' : value.area === 'market' ? 'market' : 'farm',
    player: { x: typeof player.x === 'number' ? Math.min(WALK_AREA.right, Math.max(WALK_AREA.left, player.x)) : player.x, y: player.y },
    spiritStones: value.spiritStones,
    inventory: { ...migrated.inventory, gearFruit: inventory.gearFruit, goods: { [cropKey(0)]: inventory.garlicScapes } },
    story: { step: ranch.unlocked ? 'ranch' : story.step === 'fruit' || story.step === undefined ? 'fruit' : built && story.step === 'clue' ? 'clue' : 'tea' },
    business: { ...migrated.business, prices: { [cropKey(0)]: business.price }, plots: [oldCrop, ...migrated.business.plots.slice(1)],
      xp: harvests, harvests, sales: business.sales ?? 0, lastSale: oldReceipt,
      cropHistory: harvests ? { [cropKey(0)]: 'harvested' } : oldCrop ? { [cropKey(0)]: 'planted' } : {},
      clockAt: isRecord(business.crop) && isCount(business.crop.plantedAt) ? business.crop.plantedAt : 0 },
    ranch: { ...migrated.ranch, mount, tried: [...new Set(tried)] },
    town: { ...migrated.town, teahouses: Number(built), blueprints: harvests >= TEAHOUSE_LEVEL - 1 && !built ? 1 : 0,
      levelBlueprintGranted: built || harvests >= TEAHOUSE_LEVEL - 1 },
  };
}

function validCounts(value: unknown, validKey: (key: string) => boolean, validValue = isCount): boolean {
  return isRecord(value) && Object.entries(value).every(([key, count]) => validKey(key) && validValue(count));
}

function isSaleReceipt(value: unknown): boolean {
  return isRecord(value) && typeof value.item === 'string' && goodsInfo(value.item) !== undefined
    && isPositiveCount(value.quantity) && isPositiveCount(value.price)
    && isPositiveCount(value.revenue) && value.revenue === value.quantity * value.price;
}

function isValidCrop(crop: unknown): boolean {
  return crop === null || (isRecord(crop) && isCount(crop.id) && crop.id < CROPS.length
    && isCount(crop.plantedAt) && isCount(crop.readyAt) && crop.readyAt > crop.plantedAt
    && typeof crop.watered === 'boolean' && typeof crop.fertilized === 'boolean' && typeof crop.accelerated === 'boolean'
    && isCount(crop.careReduction) && crop.careReduction <= CROPS[crop.id].duration * FARM_CARE.maxReduction
    && (crop.trouble === null || (isRecord(crop.trouble) && (crop.trouble.kind === 'weed' || crop.trouble.kind === 'pest')
      && isCount(crop.trouble.at) && crop.trouble.at > crop.plantedAt && typeof crop.trouble.cleared === 'boolean')));
}

function isValidBattle(value: unknown, party: unknown[]): boolean {
  if (value === null) return true;
  if (!isRecord(value) || !isPositiveCount(value.enemy) || value.enemy > ENEMY_HEALTH || !isCount(value.turn) || !isRecord(value.health)) return false;
  const { health, lastTurn } = value;
  return party.length > 0 && Object.keys(health).length === party.length
    && party.every((mount) => {
      if (!isMount(mount)) return false;
      const hp = health[mount];
      return isCount(hp) && hp <= PET_STATS[mount].health;
    })
    && Object.values(health).some((hp) => typeof hp === 'number' && hp > 0)
    && (lastTurn === null || (isRecord(lastTurn) && isMount(lastTurn.mount) && party.includes(lastTurn.mount)
      && isPositiveCount(lastTurn.dealt) && isCount(lastTurn.taken) && typeof lastTurn.heartDemon === 'boolean'));
}

function isRumorProgress(value: unknown): boolean {
  if (!isRecord(value) || !isCount(value.clockAt) || !isCount(value.nextAt) || !isRecord(value.history)) return false;
  const validId = (id: unknown) => typeof id === 'string' && id.length <= 56 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id);
  const { pending, history } = value;
  return Object.entries(history).every(([id, item]) => validId(id) && isRecord(item) && isCount(item.nextAt)
    && isCount(item.reward) && item.reward <= 3 && (item.choiceId === null ? item.reward === 0 : validId(item.choiceId)))
    && (pending === null || (isRecord(pending) && typeof pending.id === 'string' && Object.hasOwn(history, pending.id)
      && isCount(pending.offeredAt) && pending.offeredAt <= value.clockAt && isPositiveCount(pending.version) && pending.version <= 1_000_000));
}

function isSaveState(value: unknown): value is SaveState {
  if (!isRecord(value) || value.version !== SAVE_VERSION) return false;
  const { area, travel, player, inventory, story, business, ranch, town, shop, gamble, effects } = value;
  if (!isRecord(player) || !isRecord(inventory) || !isRecord(story) || !isRecord(business)
    || !isRecord(ranch) || !isRecord(town) || !isRecord(shop) || !isRecord(gamble) || !isRecord(effects)) return false;
  const { step } = story;
  if (!isStoryStep(step)) return false;
  const { tried, mount, party, battle } = ranch;
  const { last, bank, reopenAt } = gamble;
  const unlocked = storyHasRanch(step);
  const owns = (pet: unknown) => unlocked && isMount(pet) && isCount(business.xp) && business.xp >= PET_LEVELS[pet] - 1;
  return (value.opening === 'pending' || value.opening === 'completed')
    && isCount(value.openingBeat) && value.openingBeat <= 2
    && (value.opening === 'completed' ? isCount(value.worldStartedAt) : value.worldStartedAt === null)
    && isArea(area) && (area !== 'ranch' || unlocked)
    && (travel === null || (value.opening === 'completed' && isRecord(travel) && isArea(travel.to) && travel.to !== area
      && (travel.to !== 'ranch' || unlocked) && isCount(travel.startedAt) && isCount(travel.arrivesAt)
      && (travel.walkToStall === undefined || (travel.walkToStall === true && travel.to === 'market'))
      && travel.arrivesAt - travel.startedAt === travelDuration(area, travel.to)))
    && isCoordinate(player.x, WALK_AREA.left, area === 'market' ? MARKET_WALK.right : WALK_AREA.right) && isCoordinate(player.y, WALK_AREA.top, WALK_AREA.bottom)
    && isCount(value.spiritStones) && typeof value.seedDelivery === 'boolean' && isCount(inventory.gearFruit)
    && validCounts(inventory.goods, (key) => goodsInfo(key) !== undefined)
    && validCounts(inventory.fruits, isFruit) && isCount(inventory.accelerators) && isCount(inventory.fertilizer)
    && isRecord(business.cropHistory) && Object.entries(business.cropHistory).every(([key, entry]) =>
      /^crop-\d+$/.test(key) && goodsInfo(key) !== undefined && (entry === 'planted' || entry === 'harvested'))
    && isCount(business.clockAt)
    && validCounts(business.prices, (key) => goodsInfo(key) !== undefined, isPositiveCount)
    && Array.isArray(business.plots) && business.plots.length === PLOT_LEVELS.length && business.plots.every(isValidCrop)
    && isCount(business.xp) && business.xp < MAX_LEVEL && isCount(business.harvests) && isCount(business.sales) && (business.lastSale === null || isSaleReceipt(business.lastSale))
    && typeof effects.graceful === 'boolean' && isCount(effects.xpUntil) && isCount(effects.wardUntil)
    && isCount(effects.yieldUntil) && isCount(effects.cultivation) && isPositiveCount(effects.villageRank)
    && Array.isArray(tried) && tried.every(owns) && new Set(tried).size === tried.length
    && (mount === null || (owns(mount) && tried.includes(mount)))
    && Array.isArray(party) && party.length <= 3 && party.every(owns) && new Set(party).size === party.length
    && (battle === null || (step === 'ranch' && isValidBattle(battle, party)))
    && isCount(town.teahouses) && isCount(town.blueprints) && typeof town.levelBlueprintGranted === 'boolean' && typeof town.farmFence === 'boolean'
    && isCount(shop.day) && validCounts(shop.bought, (key) => CATALOG_BY_ID.has(key), isPositiveCount)
    && isRumorProgress(value.rumors)
    && isCount(bank) && (bank === 0 ? isCount(reopenAt) : reopenAt === null)
    && (last === null || (isRecord(last) && GAMBLE_STAKES.some((stake) => stake === last.stake) && typeof last.won === 'boolean'));
}

function normalizeMapAreas(state: SaveState): SaveState | null {
  const { area, travel } = state;
  if (isMapArea(area) && (!travel || isMapArea(travel.to))) return state;

  const from = isMapArea(area) ? area : 'market';
  let nextTravel: SaveState['travel'] = null;
  if (travel) {
    const to = isMapArea(travel.to) ? travel.to : 'market';
    if (from !== to) {
      const arrivesAt = travel.startedAt + travelDuration(from, to);
      if (!isCount(arrivesAt)) return null;
      nextTravel = { ...travel, to, arrivesAt };
    }
  }
  return { ...state, area: from, player: from === area ? state.player : { ...AREA_SPAWNS.market }, travel: nextTravel };
}

export class SaveStore {
  state = newSave();
  issue = '';
  private dirty = false;
  private unreadable = false;
  private conflicted = false;
  private persisted: string | null = null;
  private farmAnchor = 0;
  private farmTick = performance.now();
  private travelClock?: { trip: NonNullable<SaveState['travel']>; time: number; tick: number };

  travelNow(wallTime = Date.now()): number {
    const trip = this.state.travel;
    if (!trip) {
      this.travelClock = undefined;
      return wallTime;
    }
    const tick = performance.now();
    const current = this.travelClock;
    if (current?.trip !== trip) {
      const time = Math.max(wallTime, trip.startedAt);
      this.travelClock = { trip, time, tick };
      return time;
    }
    const elapsed = current.time + tick - current.tick;
    if (wallTime > elapsed) this.travelClock = { trip, time: wallTime, tick };
    return Math.max(wallTime, Math.floor(elapsed));
  }

  farmNow(): number {
    const tick = performance.now();
    const logicalNow = Math.max(Date.now(), this.state.business.clockAt, this.farmAnchor + Math.floor(tick - this.farmTick));
    if (logicalNow > this.farmAnchor + Math.floor(tick - this.farmTick)) {
      this.farmAnchor = logicalNow;
      this.farmTick = tick;
    }
    return logicalNow;
  }

  checkpointFarm(force = false): void {
    if (!this.state.business.plots.some(Boolean)) return;
    const now = this.farmNow();
    if (now - this.state.business.clockAt >= (force ? 1 : 15_000)) {
      this.update((state) => { state.business.clockAt = now; });
    }
  }

  constructor(private readonly onStatusChange: (message: string, conflict?: boolean) => void) {
    try {
      this.persisted = localStorage.getItem(SAVE_KEY);
    } catch {
      this.issue = '无法读取浏览器存档。请检查浏览器的存储权限。';
      return;
    }
    if (this.persisted === null) return;
    try {
      const decoded: unknown = JSON.parse(this.persisted);
      const migrated = migrateSave(decoded);
      const normalized = isSaveState(migrated) ? normalizeMapAreas(migrated) : null;
      if (normalized) {
        this.state = normalized;
        if (decoded !== normalized) {
          this.dirty = true;
          this.flush();
        }
        return;
      }
    } catch { /* Preserve the unreadable save until the player confirms a reset. */ }
    this.unreadable = true;
    this.issue = '已有存档无法读取。当前进度仅在本页保留，确认重开后可创建新档。';
  }

  checkForConflict(): boolean {
    if (this.conflicted) return true;
    try {
      if (localStorage.getItem(SAVE_KEY) === this.persisted) return false;
    } catch { return false; }
    this.conflicted = true;
    this.issue = '另一标签页已更新存档。重新载入后可继续最新进度。';
    this.onStatusChange(this.issue, true);
    return true;
  }

  update(change: (state: SaveState) => void): boolean {
    if (this.checkForConflict()) return false;
    const previous = structuredClone(this.state);
    const wasDirty = this.dirty;
    change(this.state);
    this.dirty = true;
    this.flush();
    if (!this.conflicted) return true;
    this.state = previous;
    this.dirty = wasDirty;
    return false;
  }

  updateRumors(change: (progress: RumorProgress) => void, reward = 0): boolean {
    const { rumors, spiritStones } = this.state;
    if (this.unreadable || this.checkForConflict() || !isCount(reward) || reward > 3 || !isCount(spiritStones + reward)) return false;
    const next = structuredClone(rumors);
    change(next);
    if (!isRumorProgress(next)) return false;
    const wasDirty = this.dirty;
    if (!this.update((state) => {
      state.rumors = next;
      state.spiritStones += reward;
    })) return false;
    if (!this.dirty) return true;
    this.state.rumors = rumors;
    this.state.spiritStones = spiritStones;
    this.dirty = wasDirty;
    return false;
  }

  move(position: Position): void {
    this.state.player = position;
    this.dirty = true;
  }

  flush(): void {
    if (!this.dirty || this.unreadable || this.checkForConflict()) return;
    let nextIssue = '';
    try {
      const saved = JSON.stringify(this.state);
      localStorage.setItem(SAVE_KEY, saved);
      this.persisted = saved;
      this.dirty = false;
    } catch {
      nextIssue = '自动保存失败。当前进度仅在本页保留，请检查浏览器的存储权限或空间。';
    }
    if (nextIssue !== this.issue) {
      this.issue = nextIssue;
      this.onStatusChange(nextIssue);
    }
  }

  enterVillage(): boolean {
    if (this.state.opening === 'completed') return false;
    return this.update((state) => {
      state.opening = 'completed';
      state.openingBeat = 0;
      state.worldStartedAt = Date.now();
      state.spiritStones = 500;
      state.inventory.gearFruit = 1;
    });
  }

  useFruit(): boolean {
    if (this.state.story.step !== 'fruit' || this.state.inventory.gearFruit < 1) return false;
    return this.update((state) => {
      state.story.step = 'tea';
      state.inventory.gearFruit--;
    });
  }

  getTeaClue(): boolean {
    if (this.state.story.step !== 'tea' || this.state.area !== 'build' || !this.state.town.teahouses) return false;
    return this.update((state) => { state.story.step = 'clue'; });
  }

  isMapAreaUnlocked(area: Area): boolean {
    return isMapArea(area) && (area !== 'ranch' || ranchUnlocked(this.state));
  }

  startTravel(to: Area, now = Date.now(), walkToStall = false): boolean {
    const { opening, area, travel } = this.state;
    if (opening !== 'completed' || travel || to === area || !this.isMapAreaUnlocked(to)) return false;
    return this.update((state) => {
      state.travel = { to, startedAt: now, arrivesAt: now + travelDuration(area, to) };
      if (to === 'market' && walkToStall) state.travel.walkToStall = true;
    });
  }

  finishTravel(now = this.travelNow()): Area | null {
    const { travel } = this.state;
    if (!travel || now < travel.arrivesAt) return null;
    const { to } = travel;
    if (!this.update((state) => {
      state.area = to;
      state.player = { ...AREA_SPAWNS[to] };
      state.travel = null;
    })) return null;
    return to;
  }

  startSeedDelivery(): boolean {
    if (!canStartSeedDelivery(this.state)) return false;
    return this.update((state) => { state.seedDelivery = true; });
  }

  finishSeedDelivery(): boolean {
    const { seedDelivery, area, travel, spiritStones } = this.state;
    if (!seedDelivery || area !== 'farm' || travel || !Number.isSafeInteger(spiritStones + CROPS[0].cost)) return false;
    return this.update((state) => {
      state.seedDelivery = false;
      state.spiritStones += CROPS[0].cost;
    });
  }

  plant(plot: number, cropId: number, now = this.farmNow(), random = Math.random): 'planted' | 'occupied' | 'funds' | 'locked' | 'conflict' {
    if (this.checkForConflict()) return 'conflict';
    const crop = CROPS[cropId];
    if (!crop || crop.level > villageLevel(this.state) || !isCount(plot) || plot >= plotCount(this.state)) return 'locked';
    if (this.state.business.plots[plot]) return 'occupied';
    if (this.state.spiritStones < crop.cost) return 'funds';
    now = Math.max(now, this.state.business.clockAt);
    const roll = this.state.business.harvests ? random() : 1;
    const trouble: Crop['trouble'] = roll < FARM_CARE.troubleChance ? {
      kind: roll < FARM_CARE.troubleChance / 2 ? 'weed' : 'pest',
      at: now + Math.round(crop.duration * FARM_CARE.troubleAt), cleared: false,
    } : null;
    const key = cropKey(cropId);
    if (!this.update((state) => {
      state.spiritStones -= crop.cost;
      state.business.clockAt = now;
      state.business.cropHistory[key] ??= 'planted';
      state.business.plots[plot] = { ...cropCareDefaults(), id: cropId, plantedAt: now, readyAt: now + crop.duration, trouble };
    })) return 'conflict';
    return 'planted';
  }

  tend(plot: number, treatment: FarmTreatment, now = this.farmNow()): 'tended' | 'unavailable' | 'no-fertilizer' | 'conflict' {
    if (this.checkForConflict()) return 'conflict';
    const crop = this.state.business.plots[plot];
    if (!crop) return 'unavailable';
    now = Math.max(now, this.state.business.clockAt);
    if (treatment === 'weed' || treatment === 'pest') {
      const trouble = crop.trouble;
      if (!trouble || cropTrouble(crop, now) !== treatment) return 'unavailable';
      if (!this.update((state) => {
        trouble.cleared = true;
        state.business.clockAt = now;
      })) return 'conflict';
      return 'tended';
    }
    const flag = treatment === 'water' ? 'watered' : 'fertilized';
    if (crop[flag] || crop.readyAt <= now) return 'unavailable';
    if (treatment === 'fertilizer' && !this.state.inventory.fertilizer) return 'no-fertilizer';
    const remaining = crop.readyAt - now;
    const cap = Math.floor(CROPS[crop.id].duration * FARM_CARE.maxReduction);
    const reduction = Math.min(Math.floor(remaining * FARM_CARE[treatment]), cap - crop.careReduction);
    if (!this.update((state) => {
      crop.readyAt -= reduction;
      crop.careReduction += reduction;
      crop[flag] = true;
      if (treatment === 'fertilizer') state.inventory.fertilizer--;
      state.business.clockAt = now;
    })) return 'conflict';
    return 'tended';
  }

  harvest(plot: number, now = this.farmNow()): 'harvested' | 'empty' | 'growing' | 'overflow' | 'conflict' {
    if (this.checkForConflict()) return 'conflict';
    const crop = this.state.business.plots[plot];
    if (!crop) return 'empty';
    now = Math.max(now, this.state.business.clockAt);
    if (crop.readyAt > now) return 'growing';
    const key = cropKey(crop.id);
    const quantity = harvestQuantity(this.state, crop, now);
    const total = (this.state.inventory.goods[key] ?? 0) + quantity;
    if (!Number.isSafeInteger(total)) return 'overflow';
    if (!this.update((state) => {
      state.business.plots[plot] = null;
      state.business.clockAt = now;
      state.business.cropHistory[key] = 'harvested';
      if (!state.business.harvests) state.inventory.fertilizer = Math.min(Number.MAX_SAFE_INTEGER, state.inventory.fertilizer + FARM_CARE.firstHarvestGift);
      state.business.harvests = Math.min(Number.MAX_SAFE_INTEGER, state.business.harvests + 1);
      state.business.xp = Math.min(MAX_LEVEL - 1, state.business.xp + (state.effects.xpUntil > now ? 2 : 1));
      state.inventory.goods[key] = total;
      if (villageLevel(state) >= TEAHOUSE_LEVEL && !state.town.levelBlueprintGranted) {
        state.town.levelBlueprintGranted = true;
        state.town.blueprints++;
      }
    })) return 'conflict';
    return 'harvested';
  }

  setPrice(key: string, price: number): boolean {
    if (!goodsInfo(key) || !this.state.inventory.goods[key] || !isPositiveCount(price)) return false;
    if (price === askingPrice(this.state, key)) return !this.checkForConflict();
    return this.update((state) => { state.business.prices[key] = price; });
  }

  sell(key: string, random = Math.random, price = askingPrice(this.state, key)): 'sold' | 'no-stock' | 'no-buyer' | 'overflow' | 'invalid-price' | 'conflict' {
    if (this.checkForConflict()) return 'conflict';
    const quantity = this.state.inventory.goods[key] ?? 0;
    if (!quantity || !goodsInfo(key)) return 'no-stock';
    if (!isPositiveCount(price)) return 'invalid-price';
    const revenue = quantity * price;
    if (!Number.isSafeInteger(this.state.spiritStones + revenue)) return 'overflow';
    const sold = random() < marketChance(this.state, key, price);
    if (sold || price !== askingPrice(this.state, key)) {
      const applied = this.update((state) => {
        state.business.prices[key] = price;
        if (!sold) return;
        delete state.inventory.goods[key];
        state.spiritStones += revenue;
        state.business.sales++;
        state.business.lastSale = { item: key, quantity, price, revenue };
      });
      if (!applied) return 'conflict';
    }
    return sold ? 'sold' : 'no-buyer';
  }

  buy(id: string, now = Date.now()): 'bought' | 'unavailable' | 'limit' | 'funds' | 'overflow' | 'conflict' {
    if (this.checkForConflict()) return 'conflict';
    const stock = stockForToday(this.state, now);
    const offer = stock.offers.find((item) => item.id === id);
    if (!offer || offer.level > villageLevel(this.state)) return 'unavailable';
    if (stock.remaining[offer.category] < 1 || (offer.category === 'stall' && stock.bought[id])) return 'limit';
    if (this.state.spiritStones < offer.price) return 'funds';
    const { inventory, town } = this.state;
    const quantity = isFruit(id) ? inventory.fruits[id] ?? 0 : offer.category === 'blueprint' ? town.blueprints
      : id === 'accelerator' ? inventory.accelerators : id === 'fertilizer' ? inventory.fertilizer : inventory.goods[id] ?? 0;
    if (!Number.isSafeInteger(quantity + 1)) return 'overflow';
    if (!this.update((state) => {
      state.spiritStones -= offer.price;
      if (offer.category !== 'tool') state.shop = { day: stock.day, bought: { ...stock.bought, [id]: (stock.bought[id] ?? 0) + 1 } };
      if (isFruit(id)) state.inventory.fruits[id] = quantity + 1;
      else if (offer.category === 'blueprint') state.town.blueprints++;
      else if (id === 'accelerator') state.inventory.accelerators++;
      else if (id === 'fertilizer') state.inventory.fertilizer++;
      else state.inventory.goods[id] = quantity + 1;
    })) return 'conflict';
    return 'bought';
  }

  consumeFruit(fruit: Fruit, now = Date.now()): boolean {
    const count = this.state.inventory.fruits[fruit] ?? 0;
    const level = villageLevel(this.state);
    if (!count || level < FRUITS[fruit].level) return false;
    const { effects } = this.state;
    if ((fruit === 'graceful' && effects.graceful) || (fruit === 'reward' && effects.villageRank === 1)) return false;
    return this.update((state) => {
      state.inventory.fruits[fruit] = count - 1;
      switch (fruit) {
        case 'graceful': state.effects.graceful = true; break;
        case 'selfLove': state.effects.xpUntil = Math.max(now, effects.xpUntil) + 60_000; break;
        case 'breakthrough':
          state.effects.cultivation = Math.min(Number.MAX_SAFE_INTEGER, effects.cultivation + 1 + Math.floor((level - FRUITS.breakthrough.level) / 5));
          break;
        case 'toast': state.effects.wardUntil = Math.max(now, effects.wardUntil) + 5000; break;
        case 'helper': state.effects.yieldUntil = Math.max(now, effects.yieldUntil) + 5000; break;
        case 'reward': state.effects.villageRank--; break;
      }
    });
  }

  accelerate(plot: number, now = this.farmNow()): boolean {
    const crop = this.state.business.plots[plot];
    now = Math.max(now, this.state.business.clockAt);
    if (!crop || crop.accelerated || crop.readyAt <= now || !this.state.inventory.accelerators) return false;
    return this.update((state) => {
      crop.readyAt = Math.max(crop.plantedAt + 1, now, crop.readyAt - ACCELERATOR_MS);
      crop.accelerated = true;
      state.business.clockAt = now;
      state.inventory.accelerators--;
    });
  }

  buildFence(): boolean {
    if (this.state.area !== 'build' || this.state.town.farmFence) return false;
    return this.update((state) => { state.town.farmFence = true; });
  }

  buildTeahouse(): boolean {
    if (this.state.area !== 'build' || villageLevel(this.state) < TEAHOUSE_LEVEL || !this.state.town.blueprints) return false;
    if (!Number.isSafeInteger(this.state.town.teahouses + 1)) return false;
    return this.update((state) => {
      state.town.blueprints--;
      state.town.teahouses++;
    });
  }

  investigate(): boolean {
    if (this.state.story.step !== 'clue' || this.state.area !== 'build') return false;
    return this.update((state) => { state.story.step = 'enemy'; });
  }

  findEnemy(): boolean {
    if (this.state.story.step !== 'enemy' || this.state.area !== 'build') return false;
    return this.update((state) => { state.story.step = 'ranch'; });
  }

  ownsMount(mount: Mount): boolean { return hasPet(this.state, mount); }

  ride(mount: Mount | null): boolean {
    if (this.state.ranch.mount === mount || (mount && !hasPet(this.state, mount))) return false;
    return this.update((state) => {
      state.ranch.mount = mount;
      if (mount && !state.ranch.tried.includes(mount)) state.ranch.tried.push(mount);
    });
  }

  toggleParty(mount: Mount): boolean {
    const { battle, party } = this.state.ranch;
    if (!hasPet(this.state, mount) || battle || (party.length === 3 && !party.includes(mount))) return false;
    return this.update((state) => {
      state.ranch.party = party.includes(mount) ? party.filter((pet) => pet !== mount) : [...party, mount];
    });
  }

  beginBattle(): boolean {
    const { party, battle } = this.state.ranch;
    if (this.state.story.step !== 'ranch' || !party.length || battle) return false;
    const health = Object.fromEntries(party.map((pet) => [pet, PET_STATS[pet].health]));
    return this.update((state) => { state.ranch.battle = { enemy: ENEMY_HEALTH, turn: 0, health, lastTurn: null }; });
  }

  attack(mount: Mount, now = Date.now()): 'turn' | 'won' | 'lost' | 'unavailable' {
    const { battle, party } = this.state.ranch;
    const health = battle?.health[mount];
    if (!battle || !health || !party.includes(mount)) return 'unavailable';
    const dealt = Math.min(battle.enemy, PET_STATS[mount].attack + this.state.effects.cultivation);
    const enemy = battle.enemy - dealt;
    const heartDemon = battle.turn % 2 === 1;
    const warded = heartDemon && now < this.state.effects.wardUntil;
    const taken = enemy && !warded ? Math.min(health, ENEMY_ATTACK) : 0;
    const remaining = { ...battle.health, [mount]: health - taken };
    const lost = enemy > 0 && Object.values(remaining).every((hp) => hp === 0);
    if (!this.update((state) => {
      state.ranch.battle = enemy && !lost ? { enemy, turn: battle.turn + 1, health: remaining, lastTurn: { mount, dealt, taken, heartDemon } } : null;
      if (!enemy) {
        state.story.step = 'revenge';
        state.effects.cultivation = Math.min(Number.MAX_SAFE_INTEGER, state.effects.cultivation + 5);
      }
    })) return 'unavailable';
    return !enemy ? 'won' : lost ? 'lost' : 'turn';
  }

  advanceSect(action: string): boolean {
    if (!Object.hasOwn(SECT_ACTIONS, action) || this.state.travel) return false;
    const { from, to, area } = SECT_ACTIONS[action as keyof typeof SECT_ACTIONS];
    if (this.state.story.step !== from || this.state.area !== area) return false;
    return this.update((state) => {
      state.story.step = to;
      if (to === 'rebuild') {
        state.effects.cultivation = Math.min(Number.MAX_SAFE_INTEGER, state.effects.cultivation + PACT_CULTIVATION);
      }
    });
  }

  reopenGamble(now = Date.now()): boolean {
    const { reopenAt } = this.state.gamble;
    if (reopenAt === null || now < reopenAt) return false;
    return this.update((state) => { state.gamble = { bank: GAMBLE_BANK, reopenAt: null, last: null }; });
  }

  wager(stake: number, now = Date.now(), random = Math.random): 'won' | 'lost' | 'closed' | 'invalid' | 'funds' | 'bank' | 'overflow' | 'conflict' {
    if (this.checkForConflict()) return 'conflict';
    if (!GAMBLE_STAKES.some((amount) => amount === stake)) return 'invalid';
    const bank = gambleBank(this.state, now);
    if (!bank) return 'closed';
    if (stake > bank) return 'bank';
    if (stake > this.state.spiritStones) return 'funds';
    if (!Number.isSafeInteger(Math.max(this.state.spiritStones, bank) + stake)) return 'overflow';
    const won = random() < .5;
    const nextBank = bank + (won ? -stake : stake);
    if (!this.update((state) => {
      state.spiritStones += won ? stake : -stake;
      state.gamble = { bank: nextBank, reopenAt: nextBank ? null : now + GAMBLE_REOPEN_DELAY, last: { stake, won } };
    })) return 'conflict';
    return won ? 'won' : 'lost';
  }

  restart(): boolean {
    if (this.checkForConflict()) return false;
    this.unreadable = false;
    return this.update((state) => Object.assign(state, newSave()));
  }
}
