import type { MapArea, SaveStore } from './save';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
export const RUMOR_GLOBAL_COOLDOWN = 3 * MINUTE;
export const RUMOR_OFFER_DURATION = 15 * MINUTE;
export const RUMOR_MAX_REWARD = 3;
export const RUMOR_MAX_BYTES = 96 * 1024;
export const RUMOR_CACHE_KEY = 'wu-village.rumor-content.v1';

export const RUMOR_TRIGGERS = {
  farm: 'harvest', stall: 'sale', village: 'explore', build: 'build', spirit: 'ranch-visit', limited: 'limited-visit',
} as const;
export const RUMOR_EXTRA_TRIGGERS = {
  'market-stroll': 'stall', 'sale-feature': 'stall', 'dog-greet': 'spirit', 'cat-greet': 'spirit',
  'noodle-stall': 'stall', 'craft-stall': 'stall', 'lantern-post': 'stall', 'street-steps': 'stall',
  'harvest-feature': 'farm', 'explore-feature': 'village', 'workshop-chat': 'build',
} as const;
const RUMOR_PROPS = {
  'watering-can': null, 'candied-skewer': 'market-stroll', 'chalk-ring': 'sale-feature', 'dog-bell': 'dog-greet',
  'noodle-bowl': 'noodle-stall', 'crisp-pastry': 'craft-stall', 'frozen-rose': 'lantern-post',
  'lucky-ribbon': 'lantern-post', 'cut-tray': 'harvest-feature', 'photo-frame': 'explore-feature',
  'footprint-board': 'street-steps', 'length-ruler': 'dog-greet', 'cat-banner': 'cat-greet',
  'blank-plan': 'workshop-chat',
} as const;
export const RUMOR_ACTIONS = ['lift', 'slide', 'turn', 'tap', 'hop', 'sway'] as const;
export type RumorCategory = keyof typeof RUMOR_TRIGGERS;
export type RumorTrigger = typeof RUMOR_TRIGGERS[RumorCategory] | keyof typeof RUMOR_EXTRA_TRIGGERS;
export type RumorAction = typeof RUMOR_ACTIONS[number];
export type RumorProp = keyof typeof RUMOR_PROPS;

export function isRumorProp(value: unknown): value is RumorProp {
  return typeof value === 'string' && Object.hasOwn(RUMOR_PROPS, value);
}

const triggerAreas: Record<Exclude<RumorTrigger, 'limited-visit'>, MapArea> = {
  harvest: 'farm', sale: 'market', explore: 'farm', build: 'build', 'ranch-visit': 'ranch',
  'market-stroll': 'market', 'sale-feature': 'market', 'dog-greet': 'ranch', 'cat-greet': 'ranch',
  'noodle-stall': 'market', 'craft-stall': 'market', 'lantern-post': 'market', 'street-steps': 'market',
  'harvest-feature': 'farm', 'explore-feature': 'farm', 'workshop-chat': 'build',
};

const spiritMounts = { 'dog-greet': 'dog', 'cat-greet': 'cat' } as const;

export function rumorSpirit(trigger: RumorTrigger) {
  return Object.hasOwn(spiritMounts, trigger) ? spiritMounts[trigger as keyof typeof spiritMounts] : undefined;
}

export interface RumorChoice {
  id: string;
  label: string;
  action: RumorAction;
  outcome: string;
  reward: number;
}

export interface RumorEvent {
  id: string;
  category: RumorCategory;
  trigger: RumorTrigger;
  title: string;
  dialogue: string;
  cooldownMs: number;
  window: { startsAt: string; endsAt: string } | null;
  origin: 'project-original' | 'adapted';
  sourceId: string | null;
  prop?: RumorProp;
  choices: RumorChoice[];
}

export interface RumorPack {
  schema: 1;
  version: number;
  publishedAt: string;
  events: RumorEvent[];
}

export interface RumorProgress {
  clockAt: number;
  nextAt: number;
  pending: { id: string; offeredAt: number; version: number } | null;
  history: Record<string, { nextAt: number; choiceId: string | null; reward: number }>;
}

export interface RumorResolution {
  event: RumorEvent;
  choice: RumorChoice | null;
  reward: number;
}

function hasKeys(value: unknown, fields: readonly string[]): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && Object.keys(value).length === fields.length && fields.every((field) => Object.hasOwn(value, field));
}

export function isRumorId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value) && value.length <= 56;
}

export function isRumorDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}

function shortText(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= max && value.trim() === value
    && !/[<>\p{Cc}\p{Cf}]|https?:\/\//iu.test(value);
}

function integerIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

function isChoice(value: unknown): value is RumorChoice {
  return hasKeys(value, ['id', 'label', 'action', 'outcome', 'reward'])
    && isRumorId(value.id) && shortText(value.label, 32) && RUMOR_ACTIONS.some((action) => action === value.action)
    && shortText(value.outcome, 160) && integerIn(value.reward, 0, RUMOR_MAX_REWARD);
}

export function isRumorEvent(value: unknown): value is RumorEvent {
  const keys = ['id', 'category', 'trigger', 'title', 'dialogue', 'cooldownMs', 'window', 'origin', 'sourceId', 'choices'];
  if (!hasKeys(value, keys) && !hasKeys(value, [...keys, 'prop'])) return false;
  const { category, trigger, choices, window, prop } = value;
  if (prop !== undefined && (!isRumorProp(prop) || (RUMOR_PROPS[prop] !== null && RUMOR_PROPS[prop] !== trigger))) return false;
  const validTrigger = Object.entries(RUMOR_TRIGGERS).some(([key, allowed]) => key === category && allowed === trigger)
    || Object.entries(RUMOR_EXTRA_TRIGGERS).some(([key, allowed]) => key === trigger && allowed === category);
  const validWindow = hasKeys(window, ['startsAt', 'endsAt']) && isRumorDate(window.startsAt) && isRumorDate(window.endsAt)
    && integerIn(Date.parse(window.endsAt) - Date.parse(window.startsAt), MINUTE, 45 * DAY);
  return isRumorId(value.id) && validTrigger
    && shortText(value.title, 32) && shortText(value.dialogue, 190)
    && integerIn(value.cooldownMs, 20 * MINUTE, 7 * DAY) && (window === null ? category !== 'limited' : validWindow)
    && (value.origin === 'project-original' ? value.sourceId === null : value.origin === 'adapted' && isRumorId(value.sourceId))
    && Array.isArray(choices) && integerIn(choices.length, 2, 3) && choices.every(isChoice)
    && new Set(choices.map((choice) => choice.id)).size === choices.length
    && new Set(choices.map((choice) => choice.label)).size === choices.length
    && new Set(choices.map((choice) => choice.action)).size > 1;
}

export function isRumorPack(value: unknown): value is RumorPack {
  return hasKeys(value, ['schema', 'version', 'publishedAt', 'events']) && value.schema === 1
    && integerIn(value.version, 1, 1_000_000) && isRumorDate(value.publishedAt) && Array.isArray(value.events)
    && value.events.length <= 48 && value.events.every(isRumorEvent)
    && new Set(value.events.map((event) => event.id)).size === value.events.length;
}

function available(event: RumorEvent, now: number): boolean {
  return !event.window || (Date.parse(event.window.startsAt) <= now && now < Date.parse(event.window.endsAt));
}

function canSeeRumor(store: SaveStore, event: RumorEvent, now: number): boolean {
  const { opening, area } = store.state;
  const mount = rumorSpirit(event.trigger);
  return opening === 'completed' && available(event, now)
    && (event.trigger !== 'limited-visit' || store.isMapAreaUnlocked(area))
    && (event.category !== 'spirit' || store.isMapAreaUnlocked('ranch'))
    && (!mount || store.ownsMount(mount));
}

export function hasRumorAt(store: SaveStore, pack: RumorPack, trigger: RumorTrigger, now = store.farmNow()): boolean {
  return pack.events.some((event) => event.trigger === trigger && canSeeRumor(store, event, now));
}

export function activeRumor(store: SaveStore, pack: RumorPack, now = store.farmNow()): RumorEvent | undefined {
  const time = Math.max(now, store.state.rumors.clockAt);
  const { pending, history } = store.state.rumors;
  if (!pending || pending.version > pack.version || time - pending.offeredAt >= RUMOR_OFFER_DURATION
    || (Object.hasOwn(history, pending.id) && history[pending.id].choiceId !== null)) return;
  return pack.events.find((event) => event.id === pending.id && canSeeRumor(store, event, time));
}

export function offerRumor(store: SaveStore, pack: RumorPack, trigger: RumorTrigger, now = store.farmNow()): RumorEvent | undefined {
  const { area, travel, rumors } = store.state;
  const time = Math.max(now, rumors.clockAt);
  if (travel || (trigger !== 'limited-visit' && area !== triggerAreas[trigger])
    || time < rumors.nextAt || activeRumor(store, pack, time)) return;
  const available = pack.events.filter((entry) => {
    const previous = Object.hasOwn(rumors.history, entry.id) ? rumors.history[entry.id] : undefined;
    return entry.trigger === trigger && (!previous || (previous.choiceId === null && previous.nextAt <= time)) && canSeeRumor(store, entry, time);
  });
  if (!available.length) return;
  const firstEncounters = available.filter((entry) => !Object.hasOwn(rumors.history, entry.id));
  const candidates = firstEncounters.length ? firstEncounters : available;
  const event = candidates[Math.floor(Math.random() * candidates.length)];
  if (!store.updateRumors((progress) => {
    progress.clockAt = time;
    progress.nextAt = time + RUMOR_GLOBAL_COOLDOWN;
    progress.pending = { id: event.id, version: pack.version, offeredAt: time };
    progress.history[event.id] = { nextAt: time + event.cooldownMs, choiceId: null, reward: 0 };
  })) return;
  return event;
}

export function resolveRumor(store: SaveStore, pack: RumorPack, eventId: string, choiceId: string | null,
  now = store.farmNow()): RumorResolution | undefined {
  const time = Math.max(now, store.state.rumors.clockAt);
  const event = activeRumor(store, pack, time);
  if (event?.id !== eventId || store.state.travel) return;
  const choice = choiceId === null ? null : event.choices.find((branch) => branch.id === choiceId);
  if (choice === undefined) return;
  const reward = choice?.reward ?? 0;
  // Completion and its wallet credit are a single save write.
  if (!store.updateRumors((progress) => {
    progress.clockAt = time;
    progress.nextAt = Math.max(progress.nextAt, time + RUMOR_GLOBAL_COOLDOWN);
    progress.pending = null;
    progress.history[event.id] = { nextAt: time + event.cooldownMs, choiceId, reward };
  }, reward)) return;
  return { event, choice, reward };
}

type FeedStatus = 'ready' | 'updated' | 'unchanged' | 'offline' | 'invalid' | 'rollback';
type FeedStorage = Pick<Storage, 'getItem' | 'setItem'>;

export class RumorFeed {
  private current: RumorPack;
  private previous: RumorPack | null = null;
  private pinned = false;
  private request: Promise<void> | null = null;
  private readonly storage?: FeedStorage;
  status: FeedStatus = 'ready';

  constructor(starter: RumorPack, storage?: FeedStorage) {
    this.current = starter;
    this.storage = storage;
    try {
      const saved: unknown = JSON.parse(storage?.getItem(RUMOR_CACHE_KEY) ?? 'null');
      if (!hasKeys(saved, ['current', 'previous', 'pinned'])) return;
      const last = isRumorPack(saved.previous) && saved.previous.version >= starter.version ? saved.previous : null;
      if (isRumorPack(saved.current) && saved.current.version >= starter.version) {
        this.current = saved.current;
        this.previous = last && last.version < this.current.version ? last : this.current.version > starter.version ? starter : null;
        this.pinned = saved.pinned === true && this.previous !== null;
        if (this.pinned) this.status = 'rollback';
      } else if (last) {
        this.current = last;
        this.previous = last.version > starter.version ? starter : null;
        this.status = 'invalid';
      }
    } catch { /* The bundled pack works with corrupt or unavailable storage. */ }
  }

  get pack(): RumorPack { return this.pinned && this.previous ? this.previous : this.current; }
  get canRollback(): boolean { return this.previous !== null && !this.pinned; }
  get rolledBack(): boolean { return this.pinned; }

  rollback(): boolean {
    if (!this.canRollback) return false;
    this.pinned = true;
    this.status = 'rollback';
    this.persist();
    return true;
  }

  resume(): void {
    if (!this.pinned) return;
    this.pinned = false;
    this.status = 'ready';
    this.persist();
  }

  refresh(url: string): Promise<void> {
    if (this.pinned) return Promise.resolve();
    this.request ??= this.load(url).finally(() => { this.request = null; });
    return this.request;
  }

  private persist(): void {
    try {
      this.storage?.setItem(RUMOR_CACHE_KEY, JSON.stringify({ current: this.current, previous: this.previous, pinned: this.pinned }));
    } catch { /* A valid feed remains usable for the current session. */ }
  }

  private async load(url: string): Promise<void> {
    let response: Response;
    try {
      response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(5_000) });
    } catch {
      if (!this.pinned) this.status = 'offline';
      return;
    }
    if (!response.ok) {
      if (!this.pinned) this.status = 'offline';
      return;
    }
    try {
      const pack = await readPack(response);
      if (this.pinned) return;
      if (!isRumorPack(pack) || pack.version < this.current.version
        || (pack.version === this.current.version && JSON.stringify(pack) !== JSON.stringify(this.current))) {
        this.status = 'invalid';
        return;
      }
      if (pack.version === this.current.version) {
        this.status = 'unchanged';
        return;
      }
      this.previous = this.current;
      this.current = pack;
      this.status = 'updated';
      this.persist();
    } catch {
      if (!this.pinned) this.status = 'invalid';
    }
  }
}

async function readPack(response: Response): Promise<unknown> {
  if (!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') ?? '') || !response.body
    || Number(response.headers.get('content-length')) > RUMOR_MAX_BYTES) {
    void response.body?.cancel().catch(() => {});
    return null;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode()) as unknown;
      bytes += value.byteLength;
      if (bytes > RUMOR_MAX_BYTES) return null;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
