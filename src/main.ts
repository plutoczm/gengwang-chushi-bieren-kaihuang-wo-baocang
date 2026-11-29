import { encounterImage } from './encounter-art';
import { MARKET_STREETS, marketStreetIndex } from './market-map';
import { FARM_SEASONS, farmEffectPicture, isFarmSeason, type FarmEffect, type FarmSeason } from './farm-visuals';
import { createAudio } from './audio';
import { createGame, ENTRANCES, isResident, isRumorLandmark, MOUNTS, RESIDENTS, RUMOR_LANDMARKS, type Entrance, type Resident, type RumorLandmark } from './game';
import { memeArt } from './meme-art';
import seedBagArt from '../assets/game/props/seed-delivery-bag.webp';
import marketStallArt from '../assets/game/ui/market-stall-vignette.webp';
import {
  ACCELERATOR_MS, ENEMY_HEALTH, MAP_AREAS, askingPrice, canStartSeedDelivery, CROPS, CROP_YIELD, cropKey, cropStage, cropTrouble, FARM_CARE, FRUITS, gambleBank,
  GAMBLE_BANK, GAMBLE_STAKES, goodsInfo, harvestQuantity, hasPet, isMapArea, isFruit, isMount, marketChance, PACT_CULTIVATION, PET_LEVELS, PET_STATS, plotCount, PLOT_LEVELS, ranchUnlocked,
  SAVE_KEY, SaveStore, stockForToday, STORY_STEPS, TEAHOUSE_LEVEL, travelDuration, villageLevel, WORLD, type Area, type Crop, type FarmTreatment, type Fruit, type MapArea, type Mount, type SaveState, type StoryStep,
} from './save';
import { cropPicture, paintWorldCrop } from './crop-art';
import { FARM_BEDS } from './village-art';
import { illustratedProjects, illustratedProps, shopVignette } from './interface-art';
import starterRumors from './rumor-starter.json';
import { rumorDrawing, rumorPicture } from './rumor-art';
import { activeRumor, hasRumorAt, isRumorPack, offerRumor, resolveRumor, RumorFeed, rumorSpirit, type RumorCategory, type RumorEvent, type RumorResolution, type RumorTrigger } from './rumors';
import './wager.css';

const dealerPortraits = import.meta.glob<string>('../assets/game/characters/dealer-*.webp', { eager: true, query: '?url', import: 'default' });

const shell = document.querySelector<HTMLElement>('.game-shell')!;
const view = document.querySelector<HTMLElement>('#game-view')!;
const markers = document.querySelector<HTMLElement>('#map-markers')!;
const homeShortcut = document.querySelector<HTMLButtonElement>('#home-shortcut')!;
const loadingScreen = document.querySelector<HTMLElement>('#loading-screen')!;
const opening = document.querySelector<HTMLElement>('#opening')!;
const openingTitle = document.querySelector<HTMLElement>('#opening-title')!;
const openingDescription = document.querySelector<HTMLElement>('#opening-description')!;
const openingLine = document.querySelector<HTMLElement>('#opening-line')!;
const enterButton = document.querySelector<HTMLButtonElement>('#enter-village')!;
const skipButton = document.querySelector<HTMLButtonElement>('#skip-opening')!;
const balance = document.querySelector<HTMLElement>('#balance')!;
const walletDelta = document.querySelector<HTMLElement>('#wallet-delta')!;
let walletTimer = 0;
type WagerGuess = 'odd' | 'even';
type WagerRound = { phase: 'shaking' | 'guessing'; stake: number }
  | { phase: 'revealing'; stake: number; balanceBefore: number };
let wagerRound: WagerRound | null = null;
let wagerReveal: { receipt: NonNullable<SaveState['gamble']['last']>; guess: WagerGuess; dice: [number, number] } | null = null;
let completeWager: (() => void) | null = null;
const worldHud = document.querySelector<HTMLElement>('#world-hud')!;
const areaStatus = document.querySelector<HTMLElement>('#area-status')!;
const areaAction = document.querySelector<HTMLButtonElement>('#area-action')!;
const rumorButton = document.createElement('button');
rumorButton.type = 'button';
rumorButton.className = 'area-action';
rumorButton.dataset.panel = 'rumors';
rumorButton.textContent = '奇闻';
areaAction.before(rumorButton);
const rumorDiagnostics = new URLSearchParams(location.search).has('rumor-debug');
const levelLabel = document.querySelector<HTMLElement>('#village-level')!;
const clockLabel = document.querySelector<HTMLElement>('#world-clock')!;
const footer = document.querySelector<HTMLElement>('#game-footer')!;
const interact = document.querySelector<HTMLButtonElement>('#interact')!;
const interactLabel = document.querySelector<HTMLElement>('#interact-label')!;
const approachStatus = document.querySelector<HTMLElement>('#approach-status')!;
const mountStatus = document.querySelector<HTMLButtonElement>('#mount-status')!;
const mountName = document.querySelector<HTMLElement>('#current-mount')!;
const feedback = document.querySelector<HTMLElement>('#field-feedback')!;
const warning = document.querySelector<HTMLElement>('#save-warning')!;
const saveConflict = document.querySelector<HTMLDialogElement>('#save-conflict')!;
const reloadSave = document.querySelector<HTMLButtonElement>('#reload-save')!;
const panel = document.querySelector<HTMLDialogElement>('#panel')!;
const panelTitle = document.querySelector<HTMLElement>('#panel-title')!;
const panelBody = document.querySelector<HTMLElement>('#panel-body')!;
const restartDialog = document.querySelector<HTMLDialogElement>('#restart-dialog')!;
const guide = document.querySelector<HTMLElement>('#first-guide')!;
const guideDismiss = document.querySelector<HTMLButtonElement>('#guide-dismiss')!;
const soundToggle = document.querySelector<HTMLButtonElement>('#sound-toggle')!;
const mapToggle = document.querySelector<HTMLButtonElement>('#map-toggle')!;
const worldMap = document.querySelector<HTMLDialogElement>('#world-map')!;
const mapArt = document.querySelector<HTMLImageElement>('#atlas-art')!;
const mapClose = document.querySelector<HTMLButtonElement>('#map-close')!;
const mapOrigin = document.querySelector<HTMLElement>('#atlas-origin')!;
const mapDestination = document.querySelector<HTMLElement>('#atlas-destination')!;
const mapRoutes = document.querySelector<SVGElement>('#atlas-routes')!;
const mapLocations = document.querySelector<HTMLElement>('#atlas-locations')!;
const teleport = document.querySelector<HTMLButtonElement>('#teleport')!;
const travelDialog = document.querySelector<HTMLDialogElement>('#travel-dialog')!;
const travelOrigin = document.querySelector<HTMLElement>('#travel-origin')!;
const travelTitle = document.querySelector<HTMLElement>('#travel-title')!;
const travelTime = document.querySelector<HTMLElement>('#travel-time')!;
const travelProgress = document.querySelector<HTMLProgressElement>('#travel-progress')!;
const audio = createAudio();
const GUIDE_KEY = 'wu-village.guide-seen';
const mounts = Object.keys(MOUNTS) as Mount[];
const fruits = Object.keys(FRUITS) as Fruit[];
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector<HTMLButtonElement>('#motion-toggle')!;
const motionHint = document.querySelector<HTMLElement>('#motion-hint')!;
const settingsControls = document.querySelector<HTMLElement>('#settings-controls')!;
const farmSeasonSelect = document.querySelector<HTMLSelectElement>('#farm-season')!;
const farmSeasonKey = 'wu-village.farm-season';
let farmSeason: FarmSeason = 'spring';
try {
  const savedSeason = localStorage.getItem(farmSeasonKey);
  if (isFarmSeason(savedSeason)) farmSeason = savedSeason;
} catch { /* Use the default scenery. */ }
for (const [value, label] of Object.entries(FARM_SEASONS)) {
  farmSeasonSelect.add(new Option(label, value, false, value === farmSeason));
}
farmSeasonSelect.addEventListener('change', () => {
  if (!isFarmSeason(farmSeasonSelect.value)) return;
  farmSeason = farmSeasonSelect.value;
  try { localStorage.setItem(farmSeasonKey, farmSeason); } catch { /* Keep the current session's selection. */ }
  game.refreshFarmSeason();
});
const motionKey = 'wu-village.reduced-motion';
let motionPreference = false;
try { motionPreference = localStorage.getItem(motionKey) === 'true'; } catch { /* Follow the system setting. */ }
const reduceMotion = () => motionPreference || systemMotion.matches;
let rumorAnimation: Animation | undefined;

function syncMotion(): void {
  shell.classList.toggle('reduced-motion', reduceMotion());
  motionToggle.setAttribute('aria-pressed', String(reduceMotion()));
  motionToggle.disabled = systemMotion.matches;
  motionToggle.firstElementChild!.textContent = reduceMotion() ? '开启' : '关闭';
  motionHint.textContent = systemMotion.matches ? '已按系统偏好开启' : '简化镜头移动和场景特效';
  if (reduceMotion()) {
    walletDelta.getAnimations().forEach((animation) => animation.cancel());
    rumorAnimation?.cancel();
    completeWager?.();
  }
}

motionToggle.addEventListener('click', () => {
  motionPreference = !motionPreference;
  try { localStorage.setItem(motionKey, String(motionPreference)); } catch { /* Keep the preference for this session. */ }
  syncMotion();
});
systemMotion.addEventListener('change', syncMotion);
syncMotion();

const OPENING = [
  {
    title: '初到吴家村',
    description: '天刚亮，你沿溪过桥，浑身湿透，想不起自己为何要逃。吴伯把你领进村头空屋。入夜时，一只背手负鼠站在窗前，叹了口气。',
    line: '「小娃娃儿，你的仙路已断。宗门为补偿你，给了五百块下品灵石，供你种田、筑屋、摆摊。过去的事，就让它过去吧……」',
  },
  {
    title: '记忆封存',
    description: '负鼠话音刚落，符光钻入你的眉心。记忆被它封存，你眼前一黑，倒在床上。',
    line: '',
  },
  {
    title: '约三个时辰后',
    description: '你再次睁眼，一只功夫小猫从窗沿腾空扑下，稳稳收势，把一枚齿轮果塞进你手里。',
    line: '「oi，小子，你总算醒了！我们吴家村可不养闲人，快去开活！」',
  },
] as const;

const titles = {
  journal: '调查手记', farm: '农场总览', stall: '我的摊位', construction: '工坊', tea: '嘴替茶肆',
  gate: '村道岔口',
  house: '主屋行囊', clue: '村道残碑', ranch: '我的灵兽', memory: '命运的齿轮', save: '存档',
  shop: '村中商城', gamble: '赌坊', battle: '御兽宗的旧账', almanac: '作物图鉴', rumors: '吴家村奇闻',
  pact: '牧场试契', sect: '御兽宗山门', settings: '设置', resident: '交谈',
};
type PanelName = keyof typeof titles;
const areas: Record<Area, { title: string; panel: PanelName; action: string }> = {
  farm: { title: '田地', panel: 'farm', action: '农场总览' },
  ranch: { title: '牧场', panel: 'ranch', action: '管理灵兽' },
  market: { title: '集市街', panel: 'stall', action: '我的摊位' },
  build: { title: '工坊', panel: 'construction', action: '查看工坊' },
  shop: { title: '商城', panel: 'shop', action: '查看今日商品' },
  gamble: { title: '赌坊', panel: 'gamble', action: '查看赌桌' },
};

const landmarkBounds = {
  farm: [488, 453, 541, 490], house: [827, 170, 1088, 410], gate: [1124, 477, 1212, 548],
  stall: [70, 260, 374, 514], clue: [704, 453, 763, 531],
  construction: [244, 340, 435, 436], tea: [223, 210, 457, 434], ranch: [590, 257, 805, 419],
  gamble: [1963, 153, 2353, 473],
} satisfies Record<Exclude<Entrance, Resident | RumorLandmark>, [number, number, number, number]>;

const marketGuide = document.querySelector<HTMLElement>('#market-guide')!;
const marketStreet = document.querySelector<HTMLElement>('#market-street')!;
const marketDirections = [...marketGuide.querySelectorAll<HTMLButtonElement>('[data-market-direction]')];

const markerButtons = new Map<Entrance, HTMLButtonElement>();
const residentPositions = new Map<Resident, number>();
for (const name of Object.keys(ENTRANCES) as Entrance[]) {
  if (name === 'farm') continue;
  const marker = document.createElement('button');
  const label = document.createElement('span');
  marker.type = 'button';
  marker.className = 'marker';
  marker.hidden = true;
  if (name === 'snack') marker.dataset.snackStall = '';
  if (isRumorLandmark(name)) marker.dataset.rumorLandmark = name;
  else marker.dataset.panel = isResident(name) ? 'resident' : name;
  if (isResident(name)) marker.dataset.resident = name;
  marker.dataset.walk = '';
  const title = isResident(name) ? RESIDENTS[name].name : name === 'house' ? '主屋' : isRumorLandmark(name) ? RUMOR_LANDMARKS[name].title : titles[name];
  marker.setAttribute('aria-label', title);
  label.className = 'marker-label';
  label.setAttribute('aria-hidden', 'true');
  label.textContent = title;
  marker.append(label);
  markerButtons.set(name, marker);
  markers.append(marker);
}

const plotButtons = FARM_BEDS.map((_, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'plot-target';
  button.dataset.plotTarget = String(index);
  const label = document.createElement('span');
  label.setAttribute('aria-hidden', 'true');
  label.className = 'marker-label';
  button.append(label);
  markers.append(button);
  return button;
});

const store = new SaveStore(showSaveWarning);
saveConflict.addEventListener('cancel', (event) => event.preventDefault());
reloadSave.addEventListener('click', () => window.location.reload());
window.addEventListener('storage', (event) => {
  if (event.storageArea === window.localStorage && (event.key === SAVE_KEY || event.key === null)) store.checkForConflict();
});
if (!isRumorPack(starterRumors)) throw new Error('Invalid starter rumor content');
const rumorCacheSuffix = import.meta.env.MODE === 'rumor-preview' ? '.preview' : '';
const rumorFeed = new RumorFeed(starterRumors, {
  getItem: (key) => localStorage.getItem(key + rumorCacheSuffix),
  setItem: (key, value) => localStorage.setItem(key + rumorCacheSuffix, value),
});
const rumorFeedUrl = new URL(import.meta.env.VITE_RUMOR_CONTENT_URL || './rumors/latest.json', document.baseURI).href;
let rumorResult: RumorResolution | undefined;
balance.textContent = String(store.state.spiritStones);
showSaveWarning(store.issue);
let inVillage = false;
let nearby: Entrance | null = null;
let focusOnSceneReady = false;
let feedbackTimer = 0;
let noticedCrops: (number | undefined)[] = [];
let currentPanel: PanelName | null = null;
let displayedShopDay = -1;
let selectedSeed = 0;
let selectedPlot: number | null = null;
let viewport = { width: 0, height: 0, centerX: WORLD.width / 2, centerY: WORLD.height / 2, scale: 1 };
let activeResident: Resident = 'keeper';
let residentTopic: number | null = null;
let selectedGoods = '';
let saveButton: HTMLButtonElement | null = null;
let selectedDestination: MapArea | null = null;
let arrivalAction: (() => void) | undefined;
let markerPress: { id: number; x: number; y: number } | null = null;
let swallowedMarkerClick = false;

markers.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || !(event.target instanceof HTMLButtonElement)) return;
  markerPress = { id: event.pointerId, x: event.clientX, y: event.clientY };
  swallowedMarkerClick = false;
  event.target.setPointerCapture(event.pointerId);
});
markers.addEventListener('pointerup', (event) => {
  if (markerPress?.id !== event.pointerId) return;
  const dx = event.clientX - markerPress.x;
  const dy = event.clientY - markerPress.y;
  markerPress = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
  swallowedMarkerClick = true;
  slideArea(dx < 0 ? 1 : -1);
});
markers.addEventListener('pointercancel', () => { markerPress = null; });
markers.addEventListener('click', (event) => {
  if (!swallowedMarkerClick || !event.detail) return;
  event.stopPropagation();
  swallowedMarkerClick = false;
}, true);

function setText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

function showSaveWarning(message: string, conflict = false): void {
  if (conflict && !saveConflict.open) saveConflict.showModal();
  warning.textContent = conflict ? '' : message;
  warning.hidden = conflict || !message;
}

function updateSoundControl(): void {
  soundToggle.setAttribute('aria-pressed', String(audio.enabled));
  soundToggle.firstElementChild!.textContent = audio.enabled ? '开启' : '关闭';
}

updateSoundControl();
soundToggle.addEventListener('click', () => {
  audio.toggle();
  updateSoundControl();
  audio.play('panel');
});

function hideGuide(): void {
  if (guide.hidden) return;
  guide.hidden = true;
  view.removeAttribute('aria-describedby');
  if (document.activeElement === guideDismiss) view.focus({ preventScroll: true });
}

function showFirstGuide(): void {
  try {
    if (localStorage.getItem(GUIDE_KEY) === '1') return;
    localStorage.setItem(GUIDE_KEY, '1');
  } catch { /* The guide works without storage. */ }
  guide.hidden = false;
  view.setAttribute('aria-describedby', guide.id);
}

guideDismiss.addEventListener('click', hideGuide);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (travelDialog.open) event.preventDefault();
    else hideGuide();
  }
  if (!inVillage || saveConflict.open || panel.open || restartDialog.open || travelDialog.open || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (event.code === 'KeyM' && !event.repeat) {
    event.preventDefault();
    if (worldMap.open) worldMap.close();
    else openMap();
  }
  if (!worldMap.open && (event.code === 'PageUp' || event.code === 'PageDown')) {
    event.preventDefault();
    slideArea(event.code === 'PageDown' ? 1 : -1);
  }
});

const landmarkLabelOffsets: Partial<Record<Entrance, number>> = { stall: -213, clue: -66, house: -36, gate: -54, gamble: -120 };

function anchorInteraction(): void {
  if (!nearby) return;
  const { width, height, centerX, centerY, scale } = viewport;
  const point = ENTRANCES[nearby];
  const x = isResident(nearby) ? residentPositions.get(nearby) ?? point.x : point.x;
  const left = Math.max(98, Math.min(width - 98, width / 2 + (x - centerX) * scale));
  const top = Math.max(108, Math.min(height - 76, height / 2 + (point.y - centerY + 16) * scale));
  interact.style.left = `${left}px`;
  interact.style.top = `${top}px`;
}

function placeMarker(button: HTMLButtonElement, left: number, top: number, width: number, height: number): void {
  const { width: screenWidth, height: screenHeight, centerX, centerY, scale } = viewport;
  const x = screenWidth / 2 + (left - centerX) * scale;
  const y = screenHeight / 2 + (top - centerY) * scale;
  const pixelWidth = width * scale;
  const pixelHeight = height * scale;
  button.style.left = `${x}px`;
  button.style.top = `${y}px`;
  button.style.width = `${pixelWidth}px`;
  button.style.height = `${pixelHeight}px`;
  button.tabIndex = x + pixelWidth <= 0 || y + pixelHeight <= 0 || x >= screenWidth || y >= screenHeight ? -1 : 0;
}

function positionMarker(name: Entrance, marker: HTMLButtonElement): void {
  const { x, y } = ENTRANCES[name];
  const resident = isResident(name);
  const currentX = resident ? residentPositions.get(name) ?? x : x;
  const rumorLandmark = isRumorLandmark(name);
  const [left, top, right, bottom] = resident ? [currentX - 25, y - 74, currentX + 25, y + 1]
    : rumorLandmark ? [x - 34, y - 69, x + 34, y] : landmarkBounds[name];
  const labelY = y + (resident || rumorLandmark ? -68 : landmarkLabelOffsets[name] ?? -111);
  placeMarker(marker, left, top, right - left, bottom - top);
  marker.style.setProperty('--label-x', `${(currentX - left) * viewport.scale}px`);
  marker.style.setProperty('--label-y', `${(labelY - top) * viewport.scale}px`);
}

function positionMarkers(width: number, height: number, centerX: number, centerY: number, scale: number): void {
  viewport = { width, height, centerX, centerY, scale };
  for (const [name, marker] of markerButtons) positionMarker(name, marker);
  for (const [index, button] of plotButtons.entries()) {
    const { x, y, rx, ry } = FARM_BEDS[index];
    placeMarker(button, x - rx, y - ry - 13, 2 * rx, 2 * ry + 16);
  }
  anchorInteraction();
}

function showNearby(entrance: Entrance | null): void {
  if (nearby) markerButtons.get(nearby)?.classList.remove('is-near');
  nearby = entrance;
  interact.hidden = !entrance;
  areaAction.hidden = entrance === areas[store.state.area].panel;
  if (!entrance) {
    approachStatus.textContent = '';
    return;
  }
  markerButtons.get(entrance)?.classList.add('is-near');
  const prompts: Partial<Record<Entrance, string>> = {
    farm: '农场总览', house: '进入主屋', keeper: '和吴伯交谈', gate: '查看村道去向', clue: '调查村道残碑',
  };
  const prompt = isResident(entrance) ? `与${RESIDENTS[entrance].name}交谈`
    : isRumorLandmark(entrance) ? RUMOR_LANDMARKS[entrance].title
      : entrance === 'clue' && sectRaised(store.state.story.step) ? '进入御兽宗山门' : prompts[entrance] ?? titles[entrance];
  interactLabel.textContent = prompt;
  approachStatus.textContent = `按 E 或点击${prompt}。`;
  anchorInteraction();
}

function timeLeft(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  if (seconds >= 3600) return `${Math.floor(seconds / 3600)} 小时 ${Math.floor(seconds % 3600 / 60)} 分`;
  return seconds >= 60 ? `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒` : `${seconds} 秒`;
}

const cropStageLabels = { sown: '已播种', growing: '生长中', mature: '已成熟，可收获' };
const troubleLabels = { weed: '有杂草', pest: '有虫害' };

function updatePlotTargets(now: number): void {
  const unlocked = plotCount(store.state);
  for (const [index, button] of plotButtons.entries()) {
    button.hidden = store.state.area !== 'farm';
    const crop = store.state.business.plots[index];
    const details = index >= unlocked ? `${PLOT_LEVELS[index]} 级开垦` : crop ? `${CROPS[crop.id].name} · ${cropStageLabels[cropStage(crop, now)]}` : '空地';
    const label = `${index + 1} 号田 · ${details}`;
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    setText(button.firstElementChild!, label);
  }
}

function cropProgress(crop: Crop, now: number): number {
  return Math.min(100, Math.max(0, Math.floor(100 * (now - crop.plantedAt) / (crop.readyAt - crop.plantedAt))));
}

function cropLabel(crop: Crop | null, now: number): string {
  if (!crop) return '空地';
  const stage = cropStage(crop, now);
  const trouble = cropTrouble(crop, now);
  return [cropStageLabels[stage], stage !== 'mature' && timeLeft(crop.readyAt - now),
    crop.watered && '已浇水', crop.fertilized && '已施肥', trouble && troubleLabels[trouble]].filter(Boolean).join(' · ');
}

function renderAreaStatus(now = store.farmNow()): void {
  const { business, inventory, town, area, story } = store.state;
  updatePlotTargets(now);
  const growing = business.plots.filter((crop) => crop && crop.readyAt > now).length;
  const mature = business.plots.filter((crop) => crop && crop.readyAt <= now).length;
  const status: Record<Area, string> = {
    farm: mature ? `${mature} 块地待收获` : growing ? `${growing} 块在生长` : `${plotCount(store.state)} 块空地可播种`,
    ranch: `${mounts.filter((mount) => hasPet(store.state, mount)).length} 只灵兽可${story.step === 'ranch' ? '出战' : '试骑'}`,
    market: Object.values(inventory.goods).some(Boolean) ? '行囊有货，可以开摊' : '你的摊位 · 等待上货',
    build: town.teahouses ? `${town.teahouses} 座嘴替茶肆${story.step === 'tea' ? ' · 有人等你' : ''}`
      : town.blueprints ? '可建嘴替茶肆' : '5 级领取嘴替茶肆图纸',
    shop: '每日 00:00 换货',
    gamble: gambleBank(store.state) ? '猜盅桌已开' : '赌坊歇业中',
  };
  setText(areaStatus, status[area]);
}

let nightBlend = 0;

function updateClock(period: string, clock: string, night: number): void {
  nightBlend = night;
  if (currentPanel === 'stall') panelBody.querySelector<HTMLElement>('.stall-vignette')?.style.setProperty('--stall-night', night.toFixed(2));
  audio.ambience(night);
  travelDialog.style.setProperty('--night', night.toFixed(2));
  setText(clockLabel, `${period} ${clock}`);
  const now = Date.now();
  updateTravel(store.travelNow(now));
  const reopened = store.reopenGamble(now);
  const farmNow = store.farmNow();
  store.checkpointFarm();
  renderAreaStatus(farmNow);
  renderRumorBadge(farmNow);
  if (panel.open && currentPanel === 'rumors' && panelBody.querySelector('[data-rumor-choice]')
    && !activeRumor(store, rumorFeed.pack, farmNow)) {
    openPanel('rumors', '这则奇闻已经过了时辰。');
  }
  const firstSaleHint = panelBody.querySelector<HTMLElement>('[data-first-sale-hint]');
  if (firstSaleHint) setText(firstSaleHint, firstSaleSteps(store.state, farmNow)?.text ?? '');
  for (const row of panelBody.querySelectorAll<HTMLElement>('[data-plot]')) {
    const crop = store.state.business.plots[Number(row.dataset.plot)];
    setText(row.querySelector('[data-crop-status]')!, cropLabel(crop, farmNow));
    if (!crop) continue;
    const stage = cropStage(crop, farmNow);
    const trouble = cropTrouble(crop, farmNow);
    row.dataset.stage = stage;
    const growth = row.querySelector<HTMLProgressElement>('.crop-growth');
    if (growth) {
      const value = cropProgress(crop, farmNow);
      if (growth.value !== value) growth.value = value;
    }
    for (const button of row.querySelectorAll<HTMLButtonElement>('button')) {
      if (button.dataset.harvest !== undefined) button.disabled = stage !== 'mature';
      if (button.dataset.accelerate !== undefined) button.disabled = stage === 'mature' || crop.accelerated;
      if (button.dataset.tend === 'water') button.disabled = stage === 'mature' || crop.watered;
      if (button.dataset.tend === 'fertilizer') button.disabled = stage === 'mature' || crop.fertilized || !store.state.inventory.fertilizer;
      if (button.dataset.tend === 'weed' || button.dataset.tend === 'pest') button.hidden = button.dataset.tend !== trouble;
    }
  }
  for (const element of panelBody.querySelectorAll<HTMLElement>('[data-effect]')) {
    const key = element.dataset.effect as 'xpUntil' | 'wardUntil' | 'yieldUntil';
    const remaining = store.state.effects[key] - now;
    element.hidden = remaining <= 0;
    setText(element, remaining > 0 ? timeLeft(remaining) : '');
  }
  if (panel.open && currentPanel === 'shop') {
    const stock = stockForToday(store.state, now);
    if (displayedShopDay !== stock.day) openPanel('shop', '今日商品和限购额度已更新。');
    setText(panelBody.querySelector<HTMLElement>('[data-shop-countdown]')!, timeLeft(stock.refreshAt - now));
  }
  if (panel.open && currentPanel === 'gamble' && reopened) {
    clearWagerRound();
    renderWager('[data-wager]:not(:disabled)', '赌坊重新开张了。');
  }
  const mature: string[] = [];
  for (const [index, crop] of store.state.business.plots.entries()) {
    if (!crop || crop.readyAt > farmNow || noticedCrops[index] === crop.readyAt) continue;
    noticedCrops[index] = crop.readyAt;
    mature.push(CROPS[crop.id].name);
  }
  if (mature.length) {
    audio.play('ready', .45);
    if (!panel.open) announce(`${[...new Set(mature)].join('、')}成熟了。${!store.state.business.sales && store.state.area === 'farm' ? '点田地收获第一批作物。' : ''}`);
  }
}

function announce(message: string): void {
  window.clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedback.hidden = !message;
  if (message) feedbackTimer = window.setTimeout(() => { feedback.hidden = true; }, 4000);
}

function entranceAvailable(entrance: Entrance): boolean {
  if (isRumorLandmark(entrance)) return hasRumorAt(store, rumorFeed.pack, RUMOR_LANDMARKS[entrance].trigger);
  if (entrance === 'clue') return ['clue', 'enemy'].includes(store.state.story.step) || ranchUnlocked(store.state);
  if (entrance === 'ranch') return ranchUnlocked(store.state);
  if (entrance === 'tea') return store.state.town.teahouses > 0;
  if (entrance === 'construction') return store.state.town.teahouses === 0;
  return true;
}

function renderMarketGuide(): void {
  marketGuide.hidden = store.state.area !== 'market';
  if (marketGuide.hidden) return;
  const index = marketStreetIndex(store.state.player.x);
  setText(marketStreet, MARKET_STREETS[index].title);
  for (const button of marketDirections) {
    const target = MARKET_STREETS[index + Number(button.dataset.marketDirection)];
    const label = target ? `走到${target.title}` : button.dataset.marketDirection === '1' ? '已到最东街区' : '已到最西街区';
    button.disabled = target === undefined;
    if (button.getAttribute('aria-label') !== label) {
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }
}

function renderWorldControls(): void {
  renderMarketGuide();
  const { area, ranch } = store.state;
  for (const [name, marker] of markerButtons) marker.hidden = ENTRANCES[name].area !== area || !entranceAvailable(name);
  const sectMarker = markerButtons.get('clue')!;
  const landmark = sectRaised(store.state.story.step) ? titles.sect : titles.clue;
  sectMarker.setAttribute('aria-label', landmark);
  setText(sectMarker.firstElementChild!, landmark);
  homeShortcut.hidden = area === 'farm';
  view.setAttribute('aria-label', `${areas[area].title}地图`);
  areaAction.textContent = areas[area].action;
  areaAction.dataset.panel = areas[area].panel;
  levelLabel.textContent = `${villageLevel(store.state)} 级`;
  const previousBalance = Number(balance.textContent);
  balance.textContent = String(store.state.spiritStones);
  const change = store.state.spiritStones - previousBalance;
  if (inVillage && change) {
    walletDelta.textContent = `${change > 0 ? '+' : '−'}${Math.abs(change)}`;
    walletDelta.dataset.income = String(change > 0);
    walletDelta.hidden = false;
    walletDelta.getAnimations().forEach((animation) => animation.cancel());
    if (!reduceMotion()) walletDelta.animate([
      { transform: 'translateY(-40%)' }, { transform: 'translateY(-61%)' },
    ], { duration: 260, easing: 'ease-out' });
    window.clearTimeout(walletTimer);
    walletTimer = window.setTimeout(() => { walletDelta.hidden = true; }, 2200);
  }
  mountStatus.hidden = ranch.mount === null;
  mountName.textContent = ranch.mount ? MOUNTS[ranch.mount].name : '';
  renderAreaStatus();
  renderRumorBadge();
}

function renderOpening(): void {
  const beat = OPENING[store.state.openingBeat];
  openingTitle.textContent = beat.title;
  openingDescription.textContent = beat.description;
  openingLine.textContent = beat.line;
  openingLine.hidden = !beat.line;
  enterButton.textContent = store.state.openingBeat === OPENING.length - 1 ? '进入村庄' : '继续';
}

function renderScene(entered: boolean): void {
  inVillage = entered;
  shell.classList.toggle('is-playing', entered);
  view.tabIndex = entered ? 0 : -1;
  view.toggleAttribute('inert', !entered);
  loadingScreen.hidden = true;
  opening.hidden = entered;
  for (const element of [markers, worldHud, footer]) element.hidden = !entered;
  showNearby(null);
  renderWorldControls();
  if (!entered) {
    hideGuide();
    audio.ambience(1);
    noticedCrops = [];
    selectedSeed = 0;
    selectedGoods = '';
    announce('');
    renderOpening();
  } else if (focusOnSceneReady) showFirstGuide();
  if (focusOnSceneReady) (entered ? view : enterButton).focus({ preventScroll: true });
  focusOnSceneReady = false;
  if (entered && store.state.travel) displayTravel();
}

const game = createGame({
  parent: view,
  memeArt,
  villageEntered: () => store.state.opening === 'completed',
  area: () => store.state.area,
  teahouses: () => store.state.town.teahouses,
  sectRaised: () => sectRaised(store.state.story.step),
  graceful: () => store.state.effects.graceful,
  clockStartedAt: () => store.state.worldStartedAt,
  openingBeat: () => store.state.openingBeat,
  reduceMotion,
  farmFence: () => store.state.town.farmFence,
  farmSeason: () => farmSeason,
  carryingSeeds: () => store.state.seedDelivery,
  ownedMount: (mount) => hasPet(store.state, mount),
  cropPlots: () => {
    const now = store.farmNow();
    return store.state.business.plots.slice(0, plotCount(store.state)).map((crop) => crop ? {
      id: crop.id, stage: cropStage(crop, now), watered: crop.watered,
      fertilized: crop.fertilized, trouble: cropTrouble(crop, now),
    } : null);
  },
  onSwipe: slideArea,
  position: () => store.state.player,
  move: (position) => {
    const crossedMarketStreet = store.state.area === 'market'
      && marketStreetIndex(store.state.player.x) !== marketStreetIndex(position.x);
    store.move(position);
    if (crossedMarketStreet) renderMarketGuide();
  },
  stop: () => store.flush(),
  onWalkStart: hideGuide,
  onFootfall: (mount) => audio.play(mount ? 'ride' : 'step', mount ? .62 : .53, 1 + Math.sin(performance.now() / 210) * .08),
  inputBlocked: () => !inVillage || saveConflict.open || panel.open || restartDialog.open || worldMap.open || travelDialog.open,
  onSceneReady: renderScene,
  onViewportChange: positionMarkers,
  onResidentMove: (resident, x) => {
    residentPositions.set(resident, x);
    positionMarker(resident, markerButtons.get(resident)!);
    if (resident === nearby) anchorInteraction();
  },
  onClock: updateClock,
  entranceAvailable,
  mount: () => store.state.ranch.mount,
  onRumorLandmarkProp: (site) => {
    for (const [name, marker] of markerButtons) {
      if (isRumorLandmark(name)) marker.classList.toggle('has-scene-prop', name === site);
    }
  },
  onApproach: showNearby,
  onEnter: (entrance) => {
    if (isRumorLandmark(entrance)) {
      const site = RUMOR_LANDMARKS[entrance];
      const active = activeRumor(store, rumorFeed.pack);
      if (active?.trigger === site.trigger || queueRumor(site.trigger)) openPanel('rumors');
      else announce(active ? '还有一则奇闻没听完。' : `${site.title}这会儿没有新鲜事。`);
      return;
    }
    if (isResident(entrance)) {
      activeResident = entrance;
      residentTopic = null;
      openPanel('resident');
    } else {
      if (entrance === 'farm') selectedPlot = null;
      openPanel(entrance === 'clue' && sectRaised(store.state.story.step) ? 'sect' : entrance);
    }
    if (entrance === 'gate' || entrance === 'keeper') {
      if (!(entrance === 'gate' && queueRumor('explore-feature'))) queueRumor('explore');
    }
    if (entrance === 'traveler') queueRumor('street-steps');
    if (entrance === 'carpenter') queueRumor('workshop-chat');
    if (entrance === 'ranch') queueRumor('ranch-visit');
  },
});

for (const button of marketDirections) button.addEventListener('click', () => {
  if (store.state.area !== 'market') return;
  const index = marketStreetIndex(store.state.player.x) + Number(button.dataset.marketDirection);
  const target = MARKET_STREETS[index];
  if (target) {
    view.focus({ preventScroll: true });
    game.walkTo(target.waypoint);
  }
});

interact.addEventListener('click', () => {
  if (nearby) game.approach(nearby);
});

function finishOpening(): void {
  if (!store.enterVillage()) return;
  opening.hidden = true;
  loadingScreen.hidden = false;
  focusOnSceneReady = true;
  game.enterVillage();
}

enterButton.addEventListener('click', () => {
  if (store.state.opening === 'completed') return;
  if (store.state.openingBeat === OPENING.length - 1) {
    finishOpening();
    return;
  }
  if (!store.update((state) => { state.openingBeat++; })) return;
  audio.play('panel');
  renderOpening();
});
skipButton.addEventListener('click', finishOpening);

const chapterArt = import.meta.glob<string>('../assets/game/story/story-*.webp', { eager: true, query: '?url', import: 'default' });

function storyIllustration(scene: string): string {
  const source = chapterArt[`../assets/game/story/story-${scene}.webp`];
  return source ? `<div class="story-frame" data-story-frame="${scene}">
    <img class="story-illustration" src="${source}" width="896" height="504" alt="" decoding="async">
  </div>` : '';
}

function journalContent(state: SaveState): string {
  const { step } = state.story;
  const level = villageLevel(state);
  const teaGoal = level < TEAHOUSE_LEVEL ? '升到 5 级，领取嘴替茶肆图纸。' : state.town.teahouses ? '到嘴替茶肆，问掌柜是谁拿走了宗门铜令。' : '去工坊，用获赠的图纸建嘴替茶肆。';
  const steps: Record<StoryStep, { title: string; art: string; goal: string; action: string }> = {
    fruit: { title: '吴家村借宿', art: 'arrival', goal: '吴伯收留了你。吃下那枚齿轮果，试着想起自己从哪里来。', action: '<button type="button" data-use-gear>使用齿轮果</button>' },
    tea: { title: '齿轮果里的火光', art: 'memory', goal: teaGoal, action: `<button type="button" data-panel="${level < TEAHOUSE_LEVEL ? 'farm' : state.town.teahouses ? 'tea' : 'construction'}">${level < TEAHOUSE_LEVEL ? '去田地' : state.town.teahouses ? '去嘴替茶肆' : '去工坊'}</button>` },
    clue: { title: '半枚缺角铜令', art: 'stone-clue', goal: '按掌柜的指引，检查工坊的村道残碑。', action: '<button type="button" data-panel="clue">去村道残碑</button>' },
    enemy: { title: '旧牧场的足迹', art: 'spirit-trail', goal: '你恢复了辨听灵息的本事。沿铜令上的灵息追到旧牧场。', action: '<button type="button" data-panel="clue">追查铜令</button>' },
    ranch: { title: '御兽宗旧账', art: 'enemy', goal: '你认出昔日的护山执令沈砚。去牧场编好队伍，迎战沈砚。', action: '<button type="button" data-panel="ranch">前往牧场</button>' },
    revenge: { title: '破封归诀', art: 'reckoning', goal: '沈砚已败，御兽诀和修为已经恢复。回牧场试一遍完整的旧诀。', action: '<button type="button" data-panel="pact">去牧场试契</button>' },
    trial: { title: '以灵兽为同道', art: 'pact-listen', goal: '循着旧诀留下的线索，完成一次双向结契，将修为推过当年的瓶颈。', action: '<button type="button" data-panel="pact">继续试契</button>' },
    rebuild: { title: '为御兽宗立新门', art: 'sect-foundation', goal: '新契已成。带着修复的铜令去工坊，把旧石梁重新立起来。', action: '<button type="button" data-panel="sect">去重立山门</button>' },
    dedication: { title: '开门迎客', art: 'sect-latch', goal: '山门已立。邀吴伯、牧人和灵兽见证新宗门开门。', action: '<button type="button" data-panel="sect">回宗门开门</button>' },
    restored: { title: '御兽宗重开', art: 'rebuilt', goal: '御兽宗已重建。山门向村民与灵兽敞开，你可以随时回来看看。', action: '<button type="button" data-panel="sect">回御兽宗</button>' },
  };
  const completed = ['开启追忆', '获得掌柜的线索', '认出御兽宗，恢复辨息', '找到仇家，解锁牧场', '战胜沈砚，复原旧诀', '演练完整的旧诀', '完成新契，超越旧境', '重立山门', '开门迎客'].slice(0, STORY_STEPS.indexOf(step));
  const current = steps[step];
  const businessGoal = state.business.sales ? '已完成首次成交。' : Object.values(state.inventory.goods).some(Boolean)
    ? '到自己的摊位，按参考价试着卖一批货。' : '播种并收获作物，再把收成带到自己的摊位。';
  return `<section class="story-journal">${storyIllustration(current.art)}<h3>主线 · ${current.title}</h3><p data-story-goal>${current.goal}</p>${current.action}${completed.length ? `<details><summary>已完成的章节</summary><ol>${completed.map((item) => `<li>${item}</li>`).join('')}</ol></details>` : ''}</section>
    <section><h3>副线 · 田园经营</h3><p>${businessGoal}</p><p>已收获 ${state.business.harvests} 次 · 已成交 ${state.business.sales} 次</p><button type="button" data-panel="${state.business.harvests > 0 && !state.business.sales ? 'stall' : 'farm'}">继续经营</button></section>`;
}

function effectTimer(key: 'xpUntil' | 'wardUntil' | 'yieldUntil', value: number): string {
  return `<small data-effect="${key}" ${value <= Date.now() ? 'hidden' : ''}>${timeLeft(value - Date.now())}</small>`;
}

type PaintedLayer = readonly [shape: string, light: string, shade: string, marks?: string, pigment?: string];

const panelPaintings: Record<string, readonly PaintedLayer[]> = {
  graceful: [
    ['M29 65C12 52 20 30 33 26Q43 18 52 34Q65 23 74 39C85 52 70 69 58 74Q40 84 29 65Z', '#f1b5ad', '#a64e5e', 'M25 54Q35 72 48 73M31 39Q36 30 43 34M57 38Q64 32 69 40', '#f6d0b4'],
    ['M48 36Q48 18 68 13Q66 31 48 36Z', '#98a76a', '#416956', 'M51 31L63 19'],
  ],
  selfLove: [
    ['M47 36C20 17 14 44 27 59L48 77Q52 79 59 73C88 54 80 24 59 28Q50 29 47 36Z', '#e7a18b', '#993d43', 'M27 50Q22 38 34 35M45 39Q50 51 47 65M55 69Q68 61 73 51', '#f7c7a5'],
    ['M48 36Q37 27 38 19Q47 19 53 30Q57 19 71 20Q67 32 48 36Z', '#b4b470', '#496750', 'M53 32L65 24'],
  ],
  breakthrough: [
    ['M29 39Q26 31 33 25Q40 18 47 26Q56 17 63 25Q71 27 68 39Q82 49 69 67Q59 81 42 75Q20 74 21 54Q21 44 29 39Z', '#e7bf6c', '#9f613c', 'M31 42Q38 39 43 44L41 52L50 58L45 68M65 38L56 45L58 51L51 56M26 52L34 56L34 63', '#704638'],
    ['M46 28Q43 17 59 13Q59 25 46 28Z', '#a6a664', '#4e7055', 'M49 25L55 17'],
  ],
  toast: [
    ['M39 62Q35 74 29 76L29 80Q47 84 65 79L65 75Q56 74 54 62Z', '#dfba76', '#9d6646', 'M34 75Q45 78 59 75'],
    ['M22 35C31 28 64 27 73 35L67 54Q60 69 47 68Q29 66 25 51Z', '#d29588', '#934d54', 'M29 46Q35 62 44 63M61 45Q60 53 56 57', '#f4c1a5'],
    ['M23 35Q43 22 73 35Q51 48 23 35Z', '#f3c583', '#af6f47', 'M32 35Q50 30 64 35', '#f8df99'],
    ['M47 36Q37 27 52 14Q63 20 54 29Z', '#a8b279', '#507364', 'M49 32L53 20'],
  ],
  helper: [
    ['M40 28Q52 15 61 26Q67 27 64 40C83 40 84 63 72 71Q59 80 43 74Q24 84 19 66Q12 46 34 42Q31 36 40 28Z', '#9bb677', '#4a795c', 'M35 46Q25 57 30 67M45 41Q43 29 52 27M48 52Q43 64 49 72M59 47Q72 47 74 56', '#dadd9d'],
    ['M53 29Q47 15 66 13Q72 24 53 29Z', '#b6b878', '#446e61', 'M56 25L66 17'],
  ],
  reward: [
    ['M23 62Q14 46 27 34Q23 27 36 25Q42 18 51 23Q64 20 67 29Q80 31 75 42Q86 54 72 66L51 78Z', '#edc9ac', '#ad7386', 'M47 68L30 39M49 65L40 32M52 66L54 31M56 68L67 36M60 70L74 49', '#89546f'],
    ['M24 59Q49 69 75 60Q68 79 50 80Q34 79 24 59Z', '#e4a99e', '#a16b80', 'M30 66Q52 76 69 66', '#f3ccac'],
    ['M45 26Q48 13 61 13Q61 23 45 26Z', '#a7ad6f', '#59745b'],
  ],
  gear: [
    ['M44 33L42 23L50 20L55 28L64 29L72 24L79 32L74 40L76 49L84 54L81 63L72 62L65 70L64 79L54 80L50 73L39 72L32 79L24 73L27 64L21 56L13 53L15 44L24 43L30 34L29 25L38 23Z', '#e6b86e', '#9c6241', 'M34 42Q45 31 61 38M62 65Q53 72 40 65'],
    ['M35 51Q35 37 50 38Q65 37 65 51C65 68 36 70 35 51Z', '#b68159', '#755847', 'M41 52Q41 44 49 44Q58 43 58 51Q59 60 50 61Q44 61 42 56', '#f3d78a'],
    ['M51 26Q51 13 68 12Q65 25 51 26Z', '#b1b674', '#4c7156'],
  ],
  'paper-kite': [
    ['M45 66Q35 76 45 80Q60 83 42 89', '', '#916547'],
    ['M49 15Q64 33 79 41L45 69Q32 51 16 39Z', '#e09b74', '#a44738', 'M49 16L45 68M17 39Q47 46 78 41', '#713f38'],
    ['M19 39L49 17L45 47Z', '#e8c787', '#c28753', 'M25 40L43 25M36 42L45 34', '#f6deb0'],
    ['M44 76L35 76L42 82L49 84L45 79L55 76Z', '#8faaa0', '#446e61'],
  ],
  'tea-brick': [
    ['M17 40L60 25L81 40L78 66L35 79L15 64Z', '#a9a36b', '#506245', 'M19 59L35 72L75 61M37 53L35 78M60 26L58 47', '#d7bd7e'],
    ['M17 40L60 25L81 40L37 55Z', '#b8ab76', '#70805a', 'M26 41L34 42M33 38L40 39M43 32L49 34M53 30L59 33M54 43L61 44M65 39L72 40', '#6b7250'],
    ['M29 36L40 32L63 46L61 70L50 74L52 50Z', '#e9d7a9', '#c5a870', 'M54 60L59 58M54 64L58 63', '#984c36'],
  ],
  'bamboo-basket': [
    ['M28 45Q27 13 48 14Q69 15 69 45M31 44Q31 19 48 19Q65 19 65 44', '', '#795637'],
    ['M17 43Q47 52 79 43L71 69Q68 78 49 80Q29 80 25 71Z', '#dfbe77', '#9f643c', 'M22 53Q49 64 75 53M24 60Q48 70 74 59M26 67Q50 77 72 65M30 48L36 76M40 51L44 79M51 51L51 79M61 50L59 77M71 47L65 74', '#725137'],
    ['M17 42Q47 28 79 42Q54 59 17 42Z', '#b58955', '#79593e', 'M23 42Q47 34 72 42Q58 52 28 45', '#f3d596'],
  ],
  'clay-figurine': [
    ['M23 72Q46 66 72 72L74 78Q50 86 24 79Z', '#d69d74', '#8e573f'],
    ['M34 36Q27 29 33 23Q37 18 43 21Q51 15 58 21Q70 19 67 30L62 38Q68 49 59 54L69 62L64 72Q48 79 31 72L27 65L36 55Q29 50 34 36Z', '#dcaf8b', '#a06955', 'M39 39h2M55 39h2M45 45Q49 48 53 44M38 56Q45 59 56 55M38 62L35 69M58 62L62 70', '#644a43'],
    ['M32 30Q45 17 64 27L63 33Q48 28 33 35Z', '#aeb1a0', '#56776b', 'M40 29L53 25', '#e4dfbd'],
  ],
  'osmanthus-cake': [
    ['M13 62Q48 55 83 62L74 76Q49 84 24 76Z', '#b5c5a2', '#53796e', 'M24 73Q51 81 73 72'],
    ['M20 47L48 34L62 41L62 65L33 73L20 63ZM53 40L68 35L77 44L76 63L63 67L63 47Z', '#efcf83', '#b87941', 'M22 59L34 66L60 58M35 54L33 72M65 61L75 57', '#a36a43'],
    ['M20 47L48 34L62 41L35 55ZM56 39L68 35L77 44L64 48Z', '#fae5a4', '#d6a35c', 'M30 46l2 1m4-5 2 1m6 2 2-1m1-6 2 1m16 2 2 1m4 1 2-1', '#8a5f37'],
    ['M55 34Q63 22 76 26Q68 35 55 34Z', '#a6ab6f', '#547354', 'M58 33L70 28'],
  ],
  'embroidered-pouch': [
    ['M41 33Q26 20 37 18Q44 16 48 30Q52 17 64 19Q73 23 52 34L71 52Q78 65 66 74Q48 86 27 74Q15 68 25 54Z', '#ce9290', '#904958', 'M34 45Q49 50 63 43M37 35Q48 40 59 35M30 60Q25 69 40 75', '#f1cba1'],
    ['M48 67Q32 64 36 55Q40 50 48 59Q49 50 56 50Q62 51 60 57Q57 66 48 67Z', '#e4c58d', '#a97063', 'M48 70L50 61M44 64L40 60M51 64L57 56', '#865754'],
    ['M56 34Q80 40 75 62L81 73M74 71L78 79M78 69L84 76', '', '#8d623e'],
  ],
  'berry-jam': [
    ['M31 35H66L68 45Q77 51 75 67Q74 78 66 80H30Q22 77 21 67Q19 54 28 44Z', '#c68487', '#733f56', 'M27 54Q24 67 30 73M64 52Q69 57 68 65', '#edb39e'],
    ['M29 24Q51 20 68 24L73 39Q50 44 24 39Z', '#ecce95', '#ae7953', 'M31 27L29 37M40 25L39 39M52 25L53 39M62 26L65 38'],
    ['M32 53Q47 49 63 53L62 69Q47 73 32 69Z', '#f0dcb0', '#c5a16d', 'M42 59h.1M48 57h.1M54 60h.1M47 63h.1M51 66h.1', '#9e514f'],
  ],
  'teahouse-plan': [
    ['M24 28Q24 20 33 21L72 18Q81 20 75 30L69 66Q68 73 73 77L28 81Q16 82 19 70Z', '#f5dfad', '#c69c60', 'M24 64Q31 62 31 76M32 81Q38 79 35 72L71 68M69 24L71 20', '#946a4c'],
    ['M28 48Q44 46 51 36Q56 43 66 46L59 51L59 62L37 64L38 53ZM36 53L60 51M46 63L47 54L52 54L51 62M32 56L29 55M62 59L65 58M34 32L43 31M36 35L42 34', '', '#446e61'],
    ['M54 27L63 26L62 33L54 34Z', '#b76648', '#914639', 'M56 29h4m-4 2h3', '#efc68a'],
  ],
  'watering-can': [
    ['M31 35Q5 20 13 55Q18 67 31 60', '', '#5e5484', 'M29 37Q10 29 17 54Q20 61 29 57', '#bc9fda'],
    ['M57 53Q69 40 84 34L89 44Q73 47 65 64Z', '#b59ade', '#67568d', 'M67 53L84 40', '#f4dcf2'],
    ['M82 33L91 30L95 46L86 48Z', '#86d3bf', '#49768a', 'M87 36l4-1m-3 5l4-1', '#e9fbe1'],
    ['M25 42Q27 32 48 32Q64 32 67 44L65 68Q61 79 46 80Q31 80 25 70Z', '#93d8c3', '#407e80', 'M33 46Q28 56 33 65M44 73Q57 74 61 67', '#e2ffdc'],
    ['M31 34Q46 26 63 33Q52 42 31 37Z', '#d9f4d7', '#407e80', 'M40 34Q46 32 55 34', '#79b7a9'],
  ],
  fertilizer: [
    ['M36 24Q44 26 60 22L58 34Q70 44 74 59Q82 77 58 80Q38 84 23 74Q18 63 29 45L39 34Z', '#e7c58e', '#a47652', 'M35 41Q23 58 29 68M62 45Q71 61 67 70M33 72Q52 78 64 72M39 29Q50 33 58 28', '#8b6247'],
    ['M35 34Q47 29 59 32L61 37Q51 41 36 39Z', '#a4ad7c', '#5c7761', 'M40 35L57 34'],
    ['M47 68Q51 52 62 49Q63 61 48 66Q39 63 36 53Q46 54 48 64Z', '#a1a46b', '#4c7055', 'M47 70L55 56'],
  ],
  accelerator: [
    ['M30 24L65 23L63 35L52 47L63 59L66 73H29L32 59L43 47L32 35Z', '#c9d5a7', '#75977f', 'M37 33Q42 40 48 43M50 52L56 60', '#f6ead0'],
    ['M36 65L47 55L59 65Z M37 32L58 32L48 42Z', '#f1cb7b', '#b78250', 'M47 43V49'],
    ['M25 20Q48 17 72 20L70 27H27ZM27 73H69L72 81Q47 84 24 80Z', '#bf9b69', '#795638', 'M29 23H64M30 77H66', '#efd39b'],
  ],
  fence: [
    ['M17 66L76 45L83 50L23 72ZM16 50L75 30L81 35L22 56Z', '#e0c080', '#a87846', 'M23 51L72 34M25 67L74 49'],
    ['M24 36L32 34L35 75L28 78ZM47 29L54 26L57 67L50 70ZM70 21L77 19L80 60L73 64Z', '#cbd29a', '#6f875d', 'M27 43L32 42M28 56L34 55M51 38L55 37M51 50L56 50M75 33L78 32M75 45L79 44'],
  ],
  teahouse: [
    ['M19 72L59 75L78 68L78 77L60 84L18 80Z', '#bcb49a', '#807d6b', 'M23 77L59 80L75 74'],
    ['M24 45L59 48L73 39L73 71L58 77L24 72Z', '#ddad72', '#94624b', 'M59 49V75M30 49V72M51 52V75M62 62L69 59'],
    ['M34 53L47 54V75L34 73Z M63 51L69 48V59L63 62Z', '#d89956', '#694a43', 'M40 55V72M35 62L46 64M66 51V60', '#f3cd86'],
    ['M11 46Q22 32 25 23Q43 29 55 22Q67 21 76 15Q77 29 86 36Q78 45 60 53Q36 52 11 46Z', '#819da0', '#344e54', 'M16 43Q35 43 59 48L81 37M26 35Q41 35 59 41L77 31M27 27L22 41M35 29L31 44M43 30L41 45M52 28L52 47M60 27L64 43M68 24L71 39', '#304a50'],
  ],
  cart: [
    ['M23 58C11 57 12 77 23 78C36 79 36 58 23 58Z M63 58C49 58 50 79 63 79C76 78 76 58 63 58Z', '#c19b69', '#684c3d', 'M23 62V74m-5-6h10M63 62v13m-5-7h10', '#e0bb82'],
    ['M14 42L70 42L66 60L22 62Z M65 54L88 43L89 46L65 59Z', '#cc9c66', '#885a43', 'M20 50L68 48M24 56L65 55M28 44L32 59M50 44L51 59', '#71513f'],
    ['M21 43L25 32L43 29L47 44ZM47 43L50 29L66 29L69 42Z', '#d5bd7b', '#9a774b', 'M25 39L44 37M48 39L68 37M33 32L34 44M59 31L60 41'],
    ['M26 32Q28 23 39 24Q39 31 26 32ZM52 29Q57 19 65 22Q68 29 52 29Z', '#a6ac6c', '#567559'],
  ],
  buyer: [
    ['M35 38Q23 42 19 70L29 73L34 62L31 77Q49 83 68 74L63 57L72 67L79 61Q69 41 58 39Z', '#8ea49c', '#446e61', 'M34 45L56 63M59 44L38 70M34 71Q48 76 66 69', '#c2c4a1'],
    ['M33 26Q46 21 63 26L60 39Q55 50 46 46Q36 44 33 26Z', '#e4bb91', '#9a674f', 'M41 33h1M53 33h1M45 39Q48 40 52 38', '#644a41'],
    ['M18 28L43 13L58 13L78 27Q50 35 18 28Z', '#e5c78a', '#a07249', 'M26 27L45 16M34 29L49 16M46 29L53 16M57 28L57 17M68 27L60 17', '#99724c'],
  ],
  receipt: [
    ['M25 24L68 21Q76 24 73 34L65 71Q65 78 70 78L26 82Q20 78 22 68Z', '#f4dfaa', '#c59e63', 'M31 35L64 33M30 44L57 42M29 53L48 52M29 62L43 61', '#866447'],
    ['M48 58L61 57L60 70L47 71Z', '#b96349', '#8a4538', 'M50 61L58 60L57 67L50 68Z', '#efbd86'],
  ],
  dealer: [
    ['M34 44Q19 51 12 73Q22 84 46 83Q71 84 82 72Q75 51 64 45Z', '#a48170', '#694b4b', 'M33 51L57 71M63 50L38 72M19 71Q43 81 72 70', '#dcad82'],
    ['M34 26Q46 19 64 27L64 39Q61 49 50 51Q39 49 35 42Z', '#e5bb91', '#ad785d', 'M40 34h2M54 34h2M46 40Q50 43 54 39', '#57423b'],
    ['M27 28Q31 24 38 24L37 16Q46 8 60 15L63 23Q73 24 74 28Q53 35 27 28Z', '#748b87', '#344e54', 'M37 24Q50 27 63 23M38 17Q47 14 54 16', '#b9ba91'],
  ],
  'dice-cup': [
    ['M16 66Q44 55 72 61L85 70Q60 85 19 77Z', '#ddbc78', '#946147', 'M21 70Q51 78 79 70', '#ecd197'],
    ['M27 31Q45 25 62 31L70 64Q47 75 21 65Z', '#ba815c', '#704536', 'M26 59Q47 65 66 58M29 38Q42 43 63 35M34 42L30 56M55 42L59 57', '#dfa578'],
    ['M28 30Q46 22 62 30Q45 38 28 30Z', '#dec095', '#925f49', 'M35 30Q45 27 54 30', '#f1d3a5'],
  ],
};

const [dealerCoat, [faceShape, faceLight, faceShade, , faceInk], dealerHat] = panelPaintings.dealer;
for (const [mood, expression] of Object.entries({
  surprised: 'M40 34h.5m-1-4l4-1m10 1l4 1m-2 3h.5M47 41q3-3 5 0q0 4-3 4q-3-1-2-4Z',
  cheerful: 'M40 35q1-3 4-2m8 0q3-1 5 1M44 39q5 3 12-1q-3 8-8 6q-3-1-4-5Z',
})) {
  panelPaintings[`dealer:${mood}`] = [dealerCoat, [faceShape, faceLight, faceShade, expression, faceInk], dealerHat];
}
const panelPictures = new Map<string, string>();

function panelPicture(key: string): string {
  const illustration = illustratedProps[key];
  if (illustration) return illustration;
  const cached = panelPictures.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  const bed = key.startsWith('bed:');
  const plantArtwork = key.startsWith('plant:');
  if (!plantArtwork) {
    const shadow = ctx.createRadialGradient(0, 0, 2, 0, 0, 37);
    shadow.addColorStop(0, '#493b2d59');
    shadow.addColorStop(1, '#493b2d00');
    ctx.save();
    ctx.translate(49, bed ? 75 : 78);
    ctx.scale(1, .24);
    ctx.fillStyle = shadow;
    ctx.fill(new Path2D('M-37-37H37V37H-37Z'));
    ctx.restore();
  }
  if (bed) {
    const [, id, stage, care] = key.split(':');
    const wet = care === 'wet';
    const soil = new Path2D('M13 60Q16 52 25 51L76 51Q83 52 86 58L91 71Q90 77 80 78L16 78Q7 77 8 72Z');
    const pigment = ctx.createLinearGradient(0, 52, 7, 77);
    pigment.addColorStop(0, wet ? '#866143' : '#b08a62');
    pigment.addColorStop(1, wet ? '#563d37' : '#76523e');
    ctx.fillStyle = pigment;
    ctx.fill(soil);
    ctx.strokeStyle = '#694e3c';
    ctx.lineWidth = 1;
    ctx.stroke(soil);
    const furrows = new Path2D('M17 59Q43 56 81 58M13 65Q45 61 84 64M11 71Q47 68 88 71M16 75L82 75');
    ctx.strokeStyle = wet ? '#c9aa7766' : '#e6bf8466';
    ctx.stroke(furrows);
    for (let i = 0; i < 43; i++) {
      const x = 16 + i * 17 % 66;
      const y = 56 + i * 13 % 19;
      ctx.fillStyle = i % 4 ? '#f1cb8c52' : '#49382e91';
      ctx.fillRect(x, y, 1 + i % 3, .7);
    }
    if (stage === 'sown' || stage === 'growing' || stage === 'mature') {
      ctx.translate(48, 68);
      ctx.scale(1.13, 1.13);
      ctx.translate(-28, -49);
      paintWorldCrop(ctx, Number(id), stage);
    }
  } else if (plantArtwork) {
    ctx.translate(48, 77);
    ctx.scale(1.32, 1.32);
    ctx.translate(-28, -49);
    paintWorldCrop(ctx, Number(key.slice(6)), 'mature');
  } else {
    for (const [shape, light, shade, marks, pigment] of panelPaintings[key]) {
      const path = new Path2D(shape);
      if (light) {
        const wash = ctx.createLinearGradient(26, 23, 72, 79);
        wash.addColorStop(0, light);
        wash.addColorStop(1, shade);
        ctx.fillStyle = wash;
        ctx.fill(path);
      }
      ctx.strokeStyle = shade;
      ctx.lineWidth = light ? 1.25 : 1.65;
      ctx.stroke(path);
      if (marks) {
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = pigment ?? shade;
        ctx.stroke(new Path2D(marks));
      }
    }
  }
  const picture = canvas.toDataURL();
  panelPictures.set(key, picture);
  return picture;
}

function goodsPicture(key: string): string {
  return key.startsWith('crop-') ? cropPicture(Number(key.slice(5))) : panelPicture(key);
}

function panelIllustration(source: string, className = ''): string {
  return `<img class="panel-illustration${className ? ` ${className}` : ''}" src="${source}" width="96" height="96" alt="" draggable="false">`;
}

function seedBagIllustration(): string {
  return `<img class="seed-bag-art" src="${seedBagArt}" width="64" height="64" alt="" decoding="async">`;
}

function firstSaleSteps(state: SaveState, now: number): { text: string; action?: 'stall' | 'recover' | 'deliver' } | undefined {
  const { business, inventory } = state;
  const hasGoods = Object.values(inventory.goods).some(Boolean);
  if (state.seedDelivery) {
    return { text: `把吴伯的种袋送到田边，交工可领 ${CROPS[0].cost} 下品灵石。`, action: 'deliver' };
  }
  const crops = business.plots.filter((crop): crop is Crop => crop !== null);
  if (!crops.length && state.spiritStones < CROPS[0].cost) {
    return hasGoods
      ? { text: '种子钱不够。把行囊里可售的货品带到自家摊位，换回种子钱。', action: 'stall' }
      : { text: `种子钱不够了。找吴伯接一趟送种袋的短工，交工可领 ${CROPS[0].cost} 下品灵石。`, action: 'recover' };
  }
  if (business.sales) return;
  if (hasGoods) {
    return { text: (business.harvests ? '作物已入囊。' : '行囊里已有可售货品。')
      + '去集市街的自家摊位，按参考价招徕买家。', action: 'stall' };
  }
  if (!crops.length) {
    const { name, duration } = CROPS[0];
    return { text: `在空地播一批${name}，${duration / 60_000} 分钟后可收获。` };
  }
  if (crops.some((crop) => crop.readyAt <= now)) {
    return { text: '作物成熟了，点收获把它们放进行囊。' };
  }
  return { text: '作物正在生长，成熟后点收获，再带去集市摆摊。' };
}

function farmActionArt(key: string): string {
  return `<img class="farm-care-icon" src="${panelPicture(key)}" width="24" height="24" alt="" decoding="async" loading="lazy">`;
}

function farmContent(state: SaveState): string {
  const level = villageLevel(state);
  const cropLevel = Math.min(level, CROPS.length);
  const now = store.farmNow();
  const { inventory, business, effects } = state;
  if (selectedSeed >= cropLevel) selectedSeed = 0;
  const unlocked = plotCount(state);
  const selection = selectedPlot;
  const overview = selection === null;
  if (!overview && selection >= unlocked) {
    return `<p>这块田在村庄 ${PLOT_LEVELS[selection]} 级时开放开垦。</p><button type="button" data-panel="farm">返回农场总览</button>`;
  }
  const seeds = overview || !business.plots[selection] ? `<div class="farm-toolbar"><label for="seed-select">播种品种</label><select id="seed-select">${CROPS.slice(0, cropLevel).map((crop) => `<option value="${crop.id}" ${crop.id === selectedSeed ? 'selected' : ''}>${crop.name} · ${crop.cost} 灵石 · ${timeLeft(crop.duration)}</option>`).join('')}</select></div>` : '';
  const firstSale = firstSaleSteps(state, now);
  const guidanceAction = {
    stall: '<button type="button" data-panel="stall" data-walk>去集市摆摊</button>',
    recover: '<button type="button" data-resident="keeper">找吴伯打工</button>',
    deliver: nearby === 'farm' ? '<button type="button" data-deliver-seed-bag>放下种袋，领工钱</button>'
      : '<button type="button" data-panel="farm" data-walk>把种袋送到田边</button>',
  };
  const action = firstSale?.action;
  return `${firstSale ? `<div class="first-sale-guide">${action === 'recover' || action === 'deliver' ? seedBagIllustration() : ''}<p data-first-sale-hint role="status">${firstSale.text}</p>${action ? guidanceAction[action] : ''}</div>` : ''}
    <div class="farm-head">${seeds}<div class="panel-actions">${overview ? `<button type="button" data-panel="almanac">作物图鉴 ${cropLevel}/${CROPS.length}</button>` : '<button type="button" data-panel="farm">返回农场总览</button>'}
    ${inventory.fruits.selfLove ? '<button type="button" data-eat="selfLove">吃老己果</button>' : ''}${inventory.fruits.helper ? '<button type="button" data-eat="helper">吃嘉豪果</button>' : ''}</div></div>
    <p class="effect-line">已开垦 ${unlocked}/${business.plots.length} 块 · 肥料 ${inventory.fertilizer} 份${inventory.accelerators ? ` · 加速器 ${inventory.accelerators} 个` : ''}</p>
    ${effects.xpUntil > Date.now() || effects.yieldUntil > Date.now() ? `<p class="effect-line">双倍经验 ${effectTimer('xpUntil', effects.xpUntil)} · 双倍收成 ${effectTimer('yieldUntil', effects.yieldUntil)}</p>` : ''}
    <div class="plot-list${overview ? '' : ' plot-list-single'}">${business.plots.map((crop, index) => {
      if (!overview && selection !== index) return '';
      if (index >= unlocked) return `<article class="plot-row plot-locked"><div class="plot-detail"><span class="plot-thumb" aria-hidden="true">${panelIllustration(panelPicture('bed::empty:dry'))}</span><div><strong>${index + 1} 号田</strong><span class="card-status">村庄 ${PLOT_LEVELS[index]} 级开放</span></div></div></article>`;
      const stage = crop ? cropStage(crop, now) : 'empty';
      const growing = stage === 'growing' || stage === 'sown';
      const trouble = crop && cropTrouble(crop, now);
      const artwork = crop ? (['sown', 'growing', 'mature'] as const).map((phase) => panelIllustration(panelPicture(`bed:${crop.id}:${phase}:${crop.watered ? 'wet' : 'dry'}`), `bed-${phase}`)).join('') : panelIllustration(panelPicture('bed::empty:dry'));
      return `<article class="plot-row" data-plot="${index}" data-stage="${stage}"><div class="plot-detail" tabindex="-1"><span class="plot-thumb" aria-hidden="true">${artwork}</span><div><strong>${index + 1} 号田${crop ? ` · ${CROPS[crop.id].name}` : ''}</strong><span class="card-status" data-crop-status>${cropLabel(crop, now)}</span>${crop ? `<progress class="crop-growth" value="${cropProgress(crop, now)}" max="100" aria-hidden="true"></progress>` : ''}</div></div><div class="panel-actions">${crop ?
        `<button type="button" data-harvest="${index}" ${growing ? 'disabled' : ''}>收获</button>
        <button type="button" data-plot-id="${index}" class="farm-care-button" data-tend="water" ${!growing || crop.watered ? 'disabled' : ''}>${farmActionArt('watering-can')}<span>浇水</span></button>
        <button type="button" data-plot-id="${index}" class="farm-care-button" data-tend="fertilizer" ${!growing || crop.fertilized || !inventory.fertilizer ? 'disabled' : ''}>${farmActionArt('fertilizer')}<span>施肥</span></button>
        <button type="button" data-plot-id="${index}" class="farm-care-button" data-tend="weed" ${trouble === 'weed' ? '' : 'hidden'}>${farmActionArt('weed')}<span>除草</span></button>
        <button type="button" data-plot-id="${index}" class="farm-care-button" data-tend="pest" ${trouble === 'pest' ? '' : 'hidden'}>${farmActionArt('pest')}<span>除虫</span></button>
        ${inventory.accelerators ? `<button type="button" class="farm-care-button" data-accelerate="${index}" ${!growing || crop.accelerated ? 'disabled' : ''}>${farmActionArt('accelerator')}<span>加速</span></button>` : ''}` :
        `<button type="button" data-plant="${index}">播种</button>`}</div></article>`;
    }).join('')}</div>
    <details class="farm-help small-note"><summary data-help="farm-care">照料说明</summary><p>每轮可浇水和施肥各一次，分别缩短 ${FARM_CARE.water * 100}% 和 ${FARM_CARE.fertilizer * 100}% 的剩余时间。施肥消耗 1 份肥料，首次收获赠送，商城也有售。未清理的杂草或虫害会少收 ${FARM_CARE.yieldPenalty} 件。离线期间作物继续生长。</p></details>`;
}

function stallContent(state: SaveState): string {
  const { business, inventory } = state;
  const goods = Object.keys(inventory.goods).filter((key) => inventory.goods[key] > 0);
  if (!goods.includes(selectedGoods)) selectedGoods = goods[0] ?? '';
  const receipt = business.lastSale;
  const lastSale = receipt ? `<p class="trade-receipt">上次售出 ${goodsInfo(receipt.item)!.name} ×${receipt.quantity}，入账 ${receipt.revenue} 下品灵石。</p>` : business.sales ? '' : '<p class="trade-receipt">首单按参考价招徕买家，整批可成交。</p>';
  const tradeScene = `<div class="trade-visual stall-vignette" style="--stall-night:${nightBlend.toFixed(2)}" aria-hidden="true">
    <img class="stall-vignette-art" src="${marketStallArt}" alt="" width="1080" height="360" decoding="async">
    ${encounterImage('market-stall-night', 'stall-vignette-art stall-night-art')}
    ${panelIllustration(panelPicture('receipt'), 'trade-slip')}
  </div>`;
  if (!selectedGoods) return `${tradeScene}${receipt ? lastSale : ''}<p>摊位暂无货品。可以出售田里的收成，也可以去商城进货。</p><div class="panel-actions"><button type="button" data-panel="farm">回田地</button><button type="button" data-panel="shop">去商城进货</button></div>`;
  const reference = goodsInfo(selectedGoods)!.reference;
  const price = askingPrice(state, selectedGoods);
  return `${tradeScene}<div class="stall-selection"><div class="item-plate">${panelIllustration(goodsPicture(selectedGoods))}</div><div class="farm-toolbar"><label for="stall-goods">上摊货品</label><select id="stall-goods">${goods.map((key) => `<option value="${key}" ${key === selectedGoods ? 'selected' : ''}>${goodsInfo(key)!.name} ×${inventory.goods[key]}</option>`).join('')}</select></div></div>
    <dl class="commerce-ledger stall-quote"><div><dt>参考价</dt><dd>${reference} 下品／件</dd></div><div><dt>预估成交率</dt><dd data-stall-chance>${Math.round(marketChance(state, selectedGoods) * 100)}%</dd></div></dl>${lastSale}
    <form class="stall-form" data-pricing><label for="stall-price">每件报价（下品灵石）</label><input id="stall-price" name="price" type="number" min="1" step="1" inputmode="numeric" required value="${price}">
    <div class="panel-actions"><button type="submit" value="quote">更新报价</button><button type="submit" value="sell">招徕买家</button></div></form>`;
}

const shopGroups = { tool: '农具', fruit: '灵果', blueprint: '建造图纸', stall: '摊位货品' } as const;
let shopCategory: keyof typeof shopGroups = 'tool';
let shopSelection = '';

function shopContent(state: SaveState): string {
  const stock = stockForToday(state);
  displayedShopDay = stock.day;
  const category = shopCategory;
  const offers = stock.offers.filter((offer) => offer.category === category);
  const level = villageLevel(state);
  const remaining = stock.remaining[category];
  const sold = (id: string) => remaining < 1 || (category === 'stall' && Boolean(stock.bought[id]));
  const picked = offers.find(({ id }) => id === shopSelection) ?? offers[0];
  const shelves = offers.map(({ id, name, price, level: required }) => `<button class="shop-product" type="button" data-shop-select="${id}" aria-pressed="${id === picked?.id}"><span class="shop-product-art">${panelIllustration(panelPicture(id))}</span><strong>${name}</strong><small>${required > level ? `${required} 级解锁` : sold(id) ? '今日售罄' : `${price} 下品`}</small></button>`).join('');
  let detail = '<div class="shop-empty"><p>5 级起开放灵果，每升 5 级解锁一种。</p></div>';
  if (picked) {
    const { id, name, price, level: required } = picked;
    const locked = required > level;
    const label = locked ? `${required} 级解锁` : sold(id) ? '今日售罄' : state.spiritStones < price ? '灵石不足' : '购买一件';
    const description = isFruit(id) ? FRUITS[id].description : id === 'accelerator' ? '每块田每轮限用一次，缩短至多 1 分钟。'
      : id === 'fertilizer' ? `施肥可缩短剩余成长时间 ${FARM_CARE.fertilizer * 100}%。`
        : category === 'blueprint' ? '在工坊使用，每座嘴替茶肆消耗一张图纸。' : `可带到自己的摊位转售，参考价 ${goodsInfo(id)!.reference} 下品／件。`;
    const quantity = isFruit(id) ? state.inventory.fruits[id] : category === 'blueprint' ? state.town.blueprints
      : id === 'accelerator' ? state.inventory.accelerators : id === 'fertilizer' ? state.inventory.fertilizer : state.inventory.goods[id];
    detail = `<div class="shop-detail"><div class="shop-detail-art">${panelIllustration(panelPicture(id))}</div><h3>${name}</h3><p>${description}</p><dl><div><dt>持有</dt><dd>${quantity ?? 0}</dd></div><div><dt>单价</dt><dd>${price} 下品灵石</dd></div></dl><button type="button" data-buy="${id}" ${label === '购买一件' ? '' : 'disabled'}>${label}</button></div>`;
  }
  return `<div class="shop-time"><span>持有 <strong>${state.spiritStones}</strong> 下品灵石</span><span>距离换货 <strong data-shop-countdown>${timeLeft(stock.refreshAt - Date.now())}</strong></span></div>
    <div class="shop-browser"><nav aria-label="商品分类">${Object.entries(shopGroups).map(([id, name]) => `<button type="button" data-shop-group="${id}" aria-pressed="${category === id}">${name}</button>`).join('')}</nav>
    <div class="shop-display">${shopVignette(category)}<section class="shop-catalog" data-shop-category="${category}"><h3>${shopGroups[category]}${category === 'tool' ? '' : ` <small>今日还可买 ${remaining} 件</small>`}</h3>${shelves ? `<div class="shop-products">${shelves}</div>` : '<p>当前没有可售灵果。</p>'}</section></div>${detail}</div>
    <p class="small-note shop-reload-note">北京时间每日 00:00 换货并重置限购。</p>`;
}

function spiritToken(key: Mount): string {
  const source = memeArt[key];
  return `<span class="spirit-token" data-mount-art="${key}" aria-hidden="true">${source ? `<img src="${source}" alt="">` : ''}</span>`;
}

function ranchContent(state: SaveState): string {
  const { mount, tried, party, battle } = state.ranch;
  const canPrepareBattle = state.story.step === 'ranch';
  const ownedCount = mounts.filter((key) => hasPet(state, key)).length;
  return `${illustratedProjects.ranch}<div class="ranch-summary"><strong>已解锁 ${ownedCount}/${mounts.length} 只</strong>${mount ? `<span>正在骑乘 ${MOUNTS[mount].name}</span>` : ''}</div>
    <p>${canPrepareBattle ? `骑乘仅需选择一只。复仇出战可编入最多三只，当前 ${party.length}/3。` : '复仇战已结束。可以和已解锁的灵兽打招呼、试骑，或在牧场听奇闻。'}</p>
    <div class="panel-actions ranch-actions">${mount ? '<button type="button" data-dismount>下坐骑</button>' : ''}${canPrepareBattle ?
      `<button type="button" data-begin-battle ${party.length ? '' : 'disabled'}>${battle ? '继续复仇战' : '挑战仇家'}</button>` :
      state.story.step === 'revenge' || state.story.step === 'trial' ? '<button type="button" data-panel="pact">去牧场试契</button>' : ''}</div>
    <div class="mount-list">${mounts.map((key) => {
      const owned = hasPet(state, key);
      const selected = party.includes(key);
      return `<section class="mount-choice" data-spirit="${key}" data-owned="${owned}" data-mounted="${mount === key}">${spiritToken(key)}
        <div><h3>${MOUNTS[key].name}${tried.includes(key) ? '<span>已试骑</span>' : ''}</h3><p>${MOUNTS[key].description}</p>
        <small>${owned ? `气血 ${PET_STATS[key].health} · 攻击 ${PET_STATS[key].attack}` : `${PET_LEVELS[key]} 级获得`}</small></div>
        <div class="pet-actions"><button type="button" data-mount="${key}" ${!owned || mount === key ? 'disabled' : ''}>${mount === key ? '骑乘中' : '试骑'}</button>
        ${canPrepareBattle ? `<button type="button" data-party="${key}" aria-pressed="${selected}" ${!owned || battle || (!selected && party.length === 3) ? 'disabled' : ''}>${selected ? '移出' : '出战'}</button>` : ''}
        ${owned ? `<button type="button" data-greet="${key}" aria-label="和${MOUNTS[key].name}打招呼">打招呼</button>` : ''}</div>
        <div class="spirit-reaction" role="status"></div></section>`;
    }).join('')}</div>`;
}

function pactContent(state: SaveState): string {
  if (state.story.step === 'revenge') return `${storyIllustration('pact-ring')}<p>你在牧场石圈里从头演练御兽诀。封印散去以后，五式都记得分明。可练到最后一式，灵兽和你依旧各走各的，和当年卡在瓶颈时一样。</p><p>牧人看了半晌。「你记得怎么向它发号施令。它回给你的那声，你听清了吗？」</p><button type="button" data-sect-action="trace">循旧诀运功，寻找瓶颈</button>`;
  if (state.story.step === 'trial') return `${storyIllustration('pact-listen')}<p>你放缓吐息。灵兽在石圈对面回了两声，第二声比第一声更慢。你的灵力即将冲出石圈，要怎么接住这次回应？</p><div class="panel-actions"><button type="button" data-sect-action="command">按旧诀发令，让它跟上</button><button type="button" data-sect-action="listen">放慢吐息，接住它的节奏</button></div>`;
  if (state.story.step === 'rebuild') return `${storyIllustration('breakthrough')}<p>你接住了它回给你的气息。石圈里的两股灵息一起平稳下来，修复的铜令也有了回应。</p><div class="panel-actions"><button type="button" data-panel="sect">去御兽宗山门</button><button type="button" data-panel="journal">打开调查手记</button></div>`;
  return '<p>牧场的石圈已经完成试契。新契随你走，空下来的石圈留给下一对同道。</p><button type="button" data-panel="journal">打开调查手记</button>';
}

function sectRaised(step: StoryStep): step is 'dedication' | 'restored' {
  return step === 'dedication' || step === 'restored';
}

function sectAvailable(step: StoryStep): step is 'rebuild' | 'dedication' | 'restored' {
  return step === 'rebuild' || sectRaised(step);
}

function sectContent(state: SaveState): string {
  if (state.story.step === 'rebuild') return `${storyIllustration('sect-foundation')}<p>吴伯到了工坊，木匠也把能用的旧石梁挑了出来。你用新契唤来同伴，一起扶正沉在草里的碑座。把修复的铜令嵌回去，就能立起山门。</p><button type="button" data-sect-action="raise">嵌入铜令，重立山门</button>`;
  if (state.story.step === 'dedication') return `${storyIllustration('sect-latch')}<p>旧梁架稳了，新匾也挂好了。木匠把门闩交到你手里。门外站着吴伯、牧人和几只循着灵息赶来的灵兽。</p><button type="button" data-sect-action="welcome">拉开门闩，迎接同道</button>`;
  return `${storyIllustration('rebuilt')}<p>御兽宗重新开门。吴伯领着村里的孩子进来，牧人教他们认第一声兽鸣。你把旧诀与新契并排刻在石环上，留给后来人自己去试。</p><p>修为 ${state.effects.cultivation} 点。新契已成，山门常开。</p><button type="button" data-panel="journal">回调查手记</button>`;
}

function battleContent(state: SaveState): string {
  if (state.story.step === 'revenge') return `${storyIllustration('reckoning')}<p>沈砚败下阵来，交出另半枚铜令。令上留着他调换护山阵眼的手印。他当年私改兽契，企图把满山灵兽收归己用。你带灵兽撤离后封住仙路与记忆，才没让他顺着契印找到吴家村。</p><p>失去阵令的沈砚被押去等候问责。铜令合拢，你想起完整的御兽诀，冲开封印，恢复了 5 点修为。</p><div class="panel-actions"><button type="button" data-panel="pact">去牧场试契</button><button type="button" data-panel="ranch">回牧场</button></div>`;
  const { battle, party } = state.ranch;
  if (!battle) return `${storyIllustration('shen-regroup')}<p>灵兽已撤回牧场。整队后可重新挑战。</p><button type="button" data-panel="ranch">回牧场整队</button>`;
  const turn = battle.lastTurn;
  const ally = turn?.mount ?? party[0];
  const enemyMove = battle.turn % 2 === 1 ? 'demon' : 'counter';
  const moveNames = { demon: '心魔侵扰', counter: '铜令反击', ward: '敬杯果抵御' } as const;
  const response = turn ? (turn.taken ? (turn.heartDemon ? 'demon' : 'counter') : 'ward') : null;
  return `<div class="battle-stage" aria-hidden="true">
      ${encounterImage('shen-arena', 'battle-backdrop')}
      <div class="battle-ally">${ally ? spiritToken(ally) : ''}</div>
      ${encounterImage('shen-stance', 'battle-opponent')}
      ${turn ? `<div class="battle-impact">${encounterImage('battle-strike', 'battle-hit-art')}<span>−${turn.dealt}</span></div>
        <div class="battle-response" data-response="${response}">${encounterImage(`battle-${response}`, 'battle-response-art')}<span>${turn.taken ? `−${turn.taken}` : '抵御'}</span></div>` : ''}
    </div>
    <section class="battle-readout">
      <div class="battle-enemy-health"><span><strong>沈砚</strong><small>气血 ${battle.enemy} / ${ENEMY_HEALTH}</small></span>
        <progress aria-label="沈砚气血" value="${battle.enemy}" max="${ENEMY_HEALTH}"></progress></div>
      <div class="battle-next"><span>下一招</span><strong>${moveNames[enemyMove]}</strong></div>
    </section>
    ${turn && response ? `<p class="battle-report" role="status">
      <strong>${MOUNTS[turn.mount].name}造成 ${turn.dealt} 点伤害</strong>
      <span>${turn.taken ? `${moveNames[response]} · 承受 ${turn.taken} 点伤害` : '敬杯果抵住了心魔'}</span></p>` : '<p class="battle-report">选择一只灵兽出招。</p>'}
    <div class="panel-actions battle-items">${state.inventory.fruits.toast ? '<button type="button" data-eat="toast">吃敬杯果</button>' : ''}${effectTimer('wardUntil', state.effects.wardUntil)}</div>
    <div class="battle-list">${party.map((key) => {
      const hp = battle.health[key];
      const { health, attack } = PET_STATS[key];
      return `<div class="shop-row battle-row" data-retired="${!hp}">
        ${spiritToken(key)}
        <div class="battle-ally-health"><strong>${MOUNTS[key].name}</strong>
          <span>气血 ${hp}/${health} · 攻击 ${attack + state.effects.cultivation}</span>
          <progress aria-label="${MOUNTS[key].name}气血" value="${hp}" max="${health}"></progress>
        </div>
        <button type="button" data-attack="${key}" aria-label="${hp ? `让${MOUNTS[key].name}出招` : `${MOUNTS[key].name}已退场`}" ${hp ? '' : 'disabled'}>${hp ? '出招' : '已退场'}</button>
      </div>`;
    }).join('')}</div>`;
}

function focusBattleAction(): void {
  if (document.activeElement === panel.querySelector('.close-button')) {
    panelBody.querySelector<HTMLElement>('[data-attack]:not(:disabled), [data-panel="pact"], [data-panel="ranch"]')?.focus();
  }
}

function houseContent(state: SaveState): string {
  const { inventory, effects } = state;
  const goods = Object.entries(inventory.goods).filter(([, quantity]) => quantity > 0);
  const packed = fruits.filter((fruit) => inventory.fruits[fruit]);
  const level = villageLevel(state);
  const fruitIndexOpen = Boolean(panelBody.querySelector('.fruit-index[open]'));
  return `<div class="panel-actions home-actions"><button type="button" data-panel="journal">调查手记</button><button type="button" data-panel="save">存档</button></div>
    <dl class="commerce-ledger"><div><dt>下品灵石</dt><dd>${state.spiritStones}</dd></div><div><dt>修为</dt><dd>${effects.cultivation} 点</dd></div><div><dt>吴家村风云榜</dt><dd>第 ${effects.villageRank} 名</dd></div>${effects.villageRank < 100 ? `<div><dt>嘉奖令</dt><dd>${100 - effects.villageRank} 张</dd></div>` : ''}<div><dt>种植加速器</dt><dd>${inventory.accelerators} 个</dd></div><div><dt>肥料</dt><dd>${inventory.fertilizer} 份</dd></div></dl>
    ${inventory.gearFruit || packed.length ? `<section class="inventory-section"><h3>行囊灵果</h3><div class="item-grid">${inventory.gearFruit ? `<article class="item-card packed-fruit"><div class="item-card-main"><div class="item-plate">${panelIllustration(panelPicture('gear'))}</div><div class="item-ident"><strong>齿轮果</strong><small>命运的齿轮开始转动，开启主线。</small></div></div><button type="button" data-use-gear>使用</button></article>` : ''}
    ${packed.map((key) => `<article class="item-card packed-fruit"><div class="item-card-main"><div class="item-plate">${panelIllustration(panelPicture(key))}</div><div class="item-ident"><strong>${FRUITS[key].name} ×${inventory.fruits[key]}</strong><small>${FRUITS[key].description}</small></div></div><button type="button" data-eat="${key}" ${(key === 'graceful' && effects.graceful) || (key === 'reward' && effects.villageRank === 1) ? 'disabled' : ''}>使用</button></article>`).join('')}</div></section>` : ''}
    <section class="inventory-section"><h3>可售货品</h3>${goods.length ? `<ul class="inventory-goods">${goods.map(([key, quantity]) => `<li><div class="item-plate">${panelIllustration(goodsPicture(key))}</div><div><strong>${goodsInfo(key)!.name} ×${quantity}</strong><small>参考价 ${goodsInfo(key)!.reference} 下品／件</small></div></li>`).join('')}</ul>` : '<p class="shop-empty">暂无可售货品。田里的收成和商城进货会存放在这里。</p>'}</section>
    <details class="fruit-index" ${fruitIndexOpen ? 'open' : ''}><summary data-help="fruit-index">灵果图鉴</summary><ul class="fruit-plates">${fruits.map((key) => {
      const fruit = FRUITS[key];
      return `<li data-catalog="${level >= fruit.level ? 'ready' : 'locked'}"><div class="botanical-plate">${panelIllustration(panelPicture(key))}</div><div><strong>${fruit.name}</strong><span class="card-status">${fruit.level} 级 · ${level >= fruit.level ? '已解锁' : '未解锁'}</span></div><small>${fruit.description}</small></li>`;
    }).join('')}</ul></details>`;
}

const wagerParity = { odd: '奇数', even: '偶数' };
const wagerPips = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];

function wagerDie(face: number): string {
  const pips = wagerPips[face - 1].map((pip) => `<span class="wager-pip" style="grid-area:${Math.ceil(pip / 3)}/${(pip - 1) % 3 + 1}"></span>`).join('');
  return `<div class="wager-die" data-face="${face}">${pips}</div>`;
}

function gambleContent(state: SaveState): string {
  const bank = gambleBank(state);
  const { last, reopenAt } = state.gamble;
  const settled = !wagerRound ? last : null;
  const phase = wagerRound?.phase ?? (settled ? 'settled' : bank ? 'selecting' : 'closed');
  const reveal = wagerReveal?.receipt === last && (phase === 'revealing' || phase === 'settled') ? wagerReveal : null;
  const total = reveal ? reveal.dice[0] + reveal.dice[1] : 0;
  const mood = settled ? settled.won ? 'surprised' : 'cheerful' : 'neutral';
  const wallet = wagerRound?.phase === 'revealing' ? wagerRound.balanceBefore : state.spiritStones;
  const dialogue = {
    selecting: bank >= GAMBLE_STAKES[0] && wallet >= GAMBLE_STAKES[0] ? '「选一枚筹码，我来摇盅。」' : '「眼下没有能摆上桌的筹码。」',
    shaking: '「听，骰子在盅里打转呢。」',
    guessing: '「盅已落定。两颗骰子加起来，猜奇还是猜偶？」',
    revealing: '「开盅！」',
    settled: settled?.won ? '「哎哟，真叫你猜中了！这就给你记账。」' : '「嘿，这局归我。筹码记到账上了。」',
    closed: '「今儿收桌了。改日再来喝茶。」',
  }[phase];
  const reopen = !bank && reopenAt !== null ? new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Shanghai',
  }).format(reopenAt) : '';
  const rulesOpen = panel.open && Boolean(panelBody.querySelector('.wager-help[open]'));
  return `<div class="wager-head">
      <p class="wager-wallet">你的灵石 <strong>${wallet}</strong> 下品</p>
      <details class="wager-help" ${rulesOpen ? 'open' : ''}>
        <summary>猜盅规则</summary>
        <ul><li>只使用游戏内的虚拟下品灵石。选筹码后摇盅，猜两颗六面骰子的点数和是奇数还是偶数。两种结果各占 50%，每局独立。猜中净赚一份押注，猜错扣除一份押注。</li>
        <li>八档押注为 ${GAMBLE_STAKES.join('、')} 下品，开放玩家和赌坊都能支付的档位。猜测前可以收手或关桌，灵石不变。</li>
        <li>赌坊资金盘开张时有 ${GAMBLE_BANK} 下品，目前有 ${bank} 下品。玩家赢时等额支出，输时筹码回流。资金耗尽即歇业，满 14 个实际日恢复至 ${GAMBLE_BANK} 下品。${reopen ? `预计 ${reopen}（北京时间）重开。` : ''}</li></ul>
      </details></div>
    <div class="wager-table" data-phase="${phase}" data-outcome="${settled ? settled.won ? 'win' : 'loss' : 'idle'}">
      <div class="wager-scene" aria-hidden="true">
        ${panelIllustration(dealerPortraits[`../assets/game/characters/dealer-${mood}.webp`]
          ?? panelPicture(mood === 'neutral' ? 'dealer' : `dealer:${mood}`), 'wager-dealer')}
        <div class="wager-tray">${panelIllustration(panelPicture('dice-cup'), 'wager-cup')}${reveal ? `<div class="wager-dice">${reveal.dice.map(wagerDie).join('')}</div>` : ''}</div>
      </div>
      <p class="wager-dialogue" data-dealer-mood="${mood}"><strong>庄家</strong> ${dialogue}</p>
      ${wagerRound ? `<p class="wager-progress" role="status" tabindex="-1">已选 ${wagerRound.stake} 下品 · ${{ shaking: '摇盅中', guessing: '等你猜奇偶', revealing: '开盅中' }[wagerRound.phase]}</p>` : ''}
      ${phase === 'guessing' ? `<div class="wager-guesses" role="group" aria-label="猜点数和">
        <button type="button" data-wager-guess="odd">猜奇数</button><button type="button" data-wager-guess="even">猜偶数</button>
      </div>` : ''}
      ${phase === 'shaking' || phase === 'guessing' ? '<button type="button" data-wager-cancel>收手</button>' : ''}
      ${settled ? `<div class="wager-result" data-receipt="wager" role="status" tabindex="-1">
        ${reveal ? `<p class="wager-points">${reveal.dice.join(' + ')} = ${total}（${wagerParity[total % 2 ? 'odd' : 'even']}） · 你猜${wagerParity[reveal.guess]}</p>` : ''}
        <p>${reveal ? '本局' : '上一局'}${settled.won ? '赢得' : '输掉'} ${settled.stake} 下品灵石 <strong>${settled.won ? '+' : '−'}${settled.stake} 下品</strong></p>
      </div>` : ''}
      ${wagerRound ? '' : bank ? `<div class="stake-grid" role="group" aria-label="押注筹码（下品灵石）">${GAMBLE_STAKES.map((stake, index) => `<button type="button" data-wager="${stake}" class="stake-chip chip-${Math.floor(index / 2)}" ${stake > bank || stake > wallet ? 'disabled' : ''}>押 ${stake}</button>`).join('')}</div>` : '<p class="wager-closed" data-bank-closed>赌坊歇业中，重开时间见猜盅规则。</p>'}
    </div>`;
}

function renderWager(focus: string, message = ''): void {
  const target = document.activeElement?.matches('.wager-help summary') ? '.wager-help summary' : focus;
  openPanel('gamble', message);
  if (target) panelBody.querySelector<HTMLElement>(target)?.focus();
}

function waitForWagerMotion(duration: number, finish: () => void): void {
  if (reduceMotion()) {
    finish();
    return;
  }
  const timer = window.setTimeout(() => completeWager?.(), duration);
  completeWager = () => {
    window.clearTimeout(timer);
    completeWager = null;
    finish();
  };
}

function clearWagerRound(): void {
  const revealing = wagerRound?.phase === 'revealing';
  wagerRound = null;
  completeWager?.();
  if (revealing) renderWorldControls();
}

function selectWager(stake: number): void {
  if (wagerRound || !GAMBLE_STAKES.some((amount) => amount === stake)
    || stake > gambleBank(store.state) || stake > store.state.spiritStones) return;
  const round: WagerRound = { phase: 'shaking', stake };
  wagerRound = round;
  renderWager('.wager-progress');
  waitForWagerMotion(680, () => {
    if (wagerRound !== round || !panel.open || currentPanel !== 'gamble') return;
    wagerRound = { phase: 'guessing', stake };
    const active = document.activeElement;
    renderWager(active?.matches('.close-button') ? '' : active?.matches('[data-wager-cancel]') ? '[data-wager-cancel]' : '[data-wager-guess="odd"]');
  });
}

function settleWager(guess: WagerGuess): void {
  if (wagerRound?.phase !== 'guessing') return;
  const { stake } = wagerRound;
  const balanceBefore = store.state.spiritStones;
  const roll = Math.random();
  const result = store.wager(stake, Date.now(), () => roll);
  if (result === 'conflict') return;
  const receipt = store.state.gamble.last;
  if ((result !== 'won' && result !== 'lost') || !receipt) {
    clearWagerRound();
    const messages = { closed: '赌坊暂时歇业。', invalid: '请选有效档位。', funds: '灵石不足。', bank: '赌坊暂时无法兑付这一档。', overflow: '灵石已达上限。', won: '', lost: '' };
    renderWager('[data-wager]:not(:disabled)', messages[result]);
    return;
  }
  // Each half of the existing roll maps uniformly to the 18 ordered pairs of the required parity.
  const pair = Math.floor((roll % .5) * 36);
  const first = Math.floor(pair / 3) + 1;
  const oddTotal = (guess === 'odd') === receipt.won;
  const secondIsOdd = oddTotal !== (first % 2 === 1);
  const second = (pair % 3) * 2 + (secondIsOdd ? 1 : 2);
  wagerReveal = { receipt, guess, dice: [first, second] };
  const round: WagerRound = { phase: 'revealing', stake, balanceBefore };
  wagerRound = round;
  renderWager('.wager-progress');
  waitForWagerMotion(420, () => {
    if (wagerRound !== round) return;
    wagerRound = null;
    renderWorldControls();
    if (!panel.open || currentPanel !== 'gamble') return;
    if (receipt.won) audio.play('sale');
    renderWager(document.activeElement?.matches('.close-button') ? '' : '.wager-result');
  });
}

function residentContent(state: SaveState): string {
  const conversations = {
    keeper: ['吴伯把锄头倚在井边。「种灵植也是修行。往西就是田，点哪一垄就管哪一垄。」',
      ['初来吴家村', '「村头那间空屋给你住。你带来的齿轮果先收好，什么时候想弄清来处，再去翻调查手记。」'],
      ['怎么照料庄稼', '「看叶子也看地。缺水先浇，杂草见一株拔一株。成熟后带去集市街卖，摊位是自己的，价钱也自己定。」']],
    baker: ['阿穗把一篮饼端离炉口。「桂花糕趁热香。你要是听见咔嚓一声，那是饼皮，不是我忘关窗。」',
      ['问今天有什么', '「今天揉了桂花面。多出来的几盒进了商城，有货时，买去自己的摊上转卖也成。」'],
      ['问起早市', '「天刚亮就得摆出来。早到的人挑最脆的边角，晚一点来的小满，专等放凉的那批。」']],
    buyer: ['小满把篮子挽到另一边。「我来找新鲜蒜苔。挑得慢一点，回家才不会忘了买什么。」',
      ['什么价容易成交', '「我会先看参考价，再看兜里有几个灵石。你叫价贴谱些，我就少绕一家。」'],
      ['你赶着去哪儿', '「阿穗家有桂花糕。买完菜再过去，免得在路上先把糕吃光。」']],
    traveler: ['行脚客阿桥拍了拍布包上的灰。「南边是田，东边有工坊。第一次来，认屋檐比认路牌快。」',
      ['怎么去别处', '「右下角有地图，选好地方就能出发。两步路的事，别对着个门牌乱跑。」'],
      ['问村北旧牧场', ranchUnlocked(state) ? '「旧门终于开了。走到围栏前先跟叶苓打个招呼，别把灵兽惊跑。」' : '「老门紧锁着。听说有人佩着缺角铜令在旁边转悠，我只看了一眼，没敢跟。」']],
    vendor: ['钱叔把账簿夹在胳膊底下。「咱这条街，最贵的不是货，是你没算明白的那笔账。」',
      ['问进货和转卖', '「先记进价，再看自己的摊位参考价。货郎的货每天换一次，卖了也别急着按老价再进。」'],
      ['赌坊在哪里', '「沿着石板路往东，挂红灯笼那间。秦三在门口。先读桌上的规矩，输赢都照账簿走。」']],
    carpenter: ['鲁青掂量着手里的木梁。「你看这边，榫卯吃上劲，门才能开合得稳。」',
      ['问茶肆怎么建', state.town.teahouses ? '「嘴替茶肆已经立好。要添一座，带一张图纸来。想找掌柜就直接进去。」' : '「村庄到五级会送第一张图纸。带来给我，茶肆就能起梁。」'],
      ['问残碑和山门', sectRaised(state.story.step) ? '「梁都稳了。这门是给人和灵兽一块走的，咱们没给它装高门槛。」' : '「东边空场上那块残碑，比这工坊年头还长。谁要动它，也得先认出上面的兽纹。」']],
    merchant: ['苏棠合上进货单。「赶路不用背一整柜子。你在哪儿，点一下商城就能看看今天有什么。」',
      ['货架什么时候换', '「每天北京时间零点。灵果、图纸和摊货各有各的限购，换货时重新计算。」'],
      ['初来先买什么', '「种田用得到肥料。要摆摊就先挑一件能算清进价的小货，别一上来把灵石全填进去。」']],
    dealer: ['秦三把骰盅扣在手里。「隔壁是卖菜的，咱们这儿是猜盅。先听规矩，再想要不要玩。」',
      ['问猜盅的规矩', '「两颗骰子加起来，猜奇或偶。两个结果机会一样，只在确认后结算。开盅前想走，直接关桌就行。」'],
      ['赌坊歇业怎么办', '「桌上的钱不够，就得停。若资金盘真见了底，十四天后才再开。这中间你照样做自己的生意。」']],
    herder: ['叶苓拎着草料桶。「别看它们各走各的，真要出战，少不了有人把队伍理顺。」',
      ['问骑乘和编队', '「骑乘挑一只就行，出战最多三只。想换队，得等眼前这场打完。」'],
      ['问石圈是做什么的', sectAvailable(state.story.step) ? '「新契有人试成过，后来的知道慢下来听就好。脚印会散，方法会留下。」' : '「石圈是给人与灵兽练配合的。你先听它怎么回话，别急着抢答。」']],
  } as const satisfies Record<Resident, readonly [string, readonly [string, string], readonly [string, string]]>;
  const [greeting, ...topics] = conversations[activeResident];
  const seedWork = activeResident !== 'keeper' ? '' : state.seedDelivery
    ? `<p>「种袋还在你手里，送到田边就能领 ${CROPS[0].cost} 下品灵石。」</p><button type="button" data-panel="farm" data-walk>把种袋送到田边</button>`
    : canStartSeedDelivery(state) ? `<p>「正好有袋种子要送到田边。送到了，给你 ${CROPS[0].cost} 下品灵石。」</p><button type="button" data-start-seed-delivery>接送种袋的短工</button>` : '';
  const reply = residentTopic === null ? '' : topics[residentTopic]?.[1] ?? '';
  return `<p>${greeting}</p>${reply ? `<p class="resident-reply" role="status">${reply}</p>` : ''}<div class="panel-actions resident-topics">${topics.map(([topic], index) => `<button type="button" data-resident-topic="${index}" aria-pressed="${index === residentTopic}">${topic}</button>`).join('')}</div>${seedWork ? `<section class="seed-work-offer">${seedBagIllustration()}<div>${seedWork}</div></section>` : ''}`;
}

function panelContent(name: PanelName, state: SaveState): string {
  const { story, town } = state;
  switch (name) {
    case 'rumors': return '';
    case 'journal': return journalContent(state);
    case 'memory': return `${storyIllustration('memory')}<p>齿轮果在舌尖咔哒一响。火从山门后升起来，你怀里抱着一只挣扎的灵兽。醒过神来，你竟能照着记忆里的节奏吐纳一轮。</p><p>吴伯说，嘴替茶肆的掌柜那晚走过山路。等茶肆开起来，去问问掌柜听见了什么。</p><button type="button" data-panel="construction">去工坊</button>`;
    case 'farm': return farmContent(state);
    case 'resident': return residentContent(state);
    case 'gate': return `<div class="panel-actions">${MAP_AREAS.filter((area) => area !== 'farm').map((area) => {
      const locked = area === 'ranch' && !ranchUnlocked(state);
      return `<button type="button" data-area="${area}" ${locked ? 'disabled' : ''}>${areas[area].title}${locked ? ' · 未开放' : ''}</button>`;
    }).join('')}</div>`;
    case 'almanac': {
      const level = villageLevel(state);
      const cropLevel = Math.min(level, CROPS.length);
      return `<div class="almanac-head"><p>村庄 ${level} 级 · 已解锁 <strong>${cropLevel}/${CROPS.length}</strong> 种作物。${level > CROPS.length ? '作物已全部解锁，继续升级可取得灵兽。' : '每升一级解锁一种。'}</p><button type="button" data-panel="farm">回到农事</button></div><ol class="crop-index">${CROPS.map((crop) => {
        const history = state.business.cropHistory[cropKey(crop.id)];
        const locked = crop.level > level;
        const status = locked ? '未解锁' : history === 'harvested' ? '已收获' : history === 'planted' ? '已种植' : '已解锁 · 待种植';
        return `<li data-catalog="${locked ? 'locked' : history || 'ready'}"><div class="botanical-plate"><img class="panel-illustration" src="${panelPicture(`plant:${crop.id}`)}" width="96" height="96" loading="lazy" alt=""></div><div><strong>${crop.name}</strong><span class="card-status">${crop.level} 级 · ${status}</span></div><small>种子 ${crop.cost} · 参考价 ${crop.reference}/件<br>成熟 ${crop.duration / 60_000} 分钟 · 产 ${CROP_YIELD} 件</small></li>`;
      }).join('')}</ol>`;
    }
    case 'stall': return stallContent(state);
    case 'construction': {
      const level = villageLevel(state);
      return `<div class="workbench"><section class="build-project">${illustratedProjects.teahouse}<div class="build-project-body"><h3>嘴替茶肆</h3><dl><div><dt>已建嘴替茶肆</dt><dd>${town.teahouses} 座</dd></div><div><dt>手中图纸</dt><dd>${town.blueprints} 张</dd></div></dl><p>${level < TEAHOUSE_LEVEL ? '升到 5 级即送第一张嘴替茶肆图纸。' : '每建一座消耗一张图纸。额外图纸可到商城购买。'}</p>
        <div class="panel-actions">${level >= TEAHOUSE_LEVEL && town.blueprints ? '<button type="button" data-build-tea>建造嘴替茶肆</button>' : ''}${town.teahouses ? '<button type="button" data-panel="tea">进入嘴替茶肆</button>' : ''}
        ${level < TEAHOUSE_LEVEL ? '<button type="button" data-panel="farm">回田地</button>' : '<button type="button" data-panel="shop">去商城买图纸</button>'}</div></div></section>
        <section class="build-project">${illustratedProjects.fence}<div class="build-project-body"><h3>农场竹篱</h3><p>${town.farmFence ? '已在田边围好，可到田地查看。' : '用村里剩下的竹料装点田边，可以免费搭一次。'}</p><button type="button" ${town.farmFence ? 'data-panel="farm">查看田地' : 'data-build-fence>搭建竹篱'}</button></div></section></div>
        ${sectAvailable(story.step) ? `<section class="sect-project"><h3>御兽宗山门</h3><p>${{ rebuild: '木匠正在清理旧址。', dedication: '山门已立，等你开门。', restored: '山门已经开放。' }[story.step]}</p><button type="button" data-panel="sect">前往山门</button></section>` : ''}`;
    }
    case 'tea':
      if (story.step === 'fruit') return '<p>掌柜放下一盏茶。「有些话要等你有点印象才能讲。先尝尝那枚齿轮果吧。」</p><button type="button" data-panel="journal">打开调查手记</button>';
      if (story.step === 'tea') return `${storyIllustration('tea-clue')}<p>「你们宗门出事那夜，我见一个戴缺角铜令的人翻过村后的墙。他在工坊那块残碑旁藏了东西。」</p><button type="button" data-tea-clue>记下掌柜的话</button>`;
      return '<p>掌柜添了半盏茶。「那块残碑就在工坊东侧。你要找的人，和碑上的兽纹脱不开干系。」</p><button type="button" data-panel="clue">检查村道残碑</button>';
    case 'clue':
      if (story.step === 'clue') return `${storyIllustration('stone-clue')}<p>碑座下压着半片缺角铜令。碑上的兽纹与令牌严丝合缝，缺口里沾着一撮带霜的草。</p><button type="button" data-investigate>辨认铜令上的兽纹</button>`;
      if (story.step === 'enemy') return `${storyIllustration('spirit-trail')}<p>碑上刻的是「御兽宗」。你从前在这里学的第一件事，是听灵兽的气息。那半片铜令还留着另一人的灵息，顺着它能追到村北的旧牧场。</p><button type="button" data-find-enemy>沿足迹追到旧牧场</button>`;
      if (sectAvailable(story.step)) return '<p>村里人清出了碑后旧石梁。那儿就是御兽宗重立山门的地方。</p><button type="button" data-panel="sect">去御兽宗山门</button>';
      if (story.step === 'ranch') return `${storyIllustration('enemy')}<p>旧牧场的门缝里闪过熟悉的刀穗。蒙面人年轻时教过你护山步，他是御兽宗的护山执令沈砚。你见过他带着另半枚铜令离开火场。两半令牌一靠近，牧场封门自行松开。</p><button type="button" data-panel="ranch">进入牧场</button>`;
      if (ranchUnlocked(state)) return '<p>残碑上留下的裂纹还在。沈砚已经落败，完整的铜令也已寻回。</p><button type="button" data-panel="pact">去牧场试契</button>';
      return '<p>碑上的兽纹已有磨损，眼下还认不出来。</p>';
    case 'ranch': return ranchContent(state);
    case 'battle': return battleContent(state);
    case 'pact': return pactContent(state);
    case 'sect': return sectContent(state);
    case 'settings': return '';
    case 'house': return houseContent(state);
    case 'shop': return shopContent(state);
    case 'gamble': return gambleContent(state);
    case 'save': return `<p>${store.issue || '进度已自动保存到当前浏览器。'}</p><button type="button" data-restart>重新开始</button>`;
  }
}

const dialoguePanels = new Set<PanelName>(['memory', 'clue', 'tea', 'resident']);
const panelAreas: Partial<Record<PanelName, Area>> = {
  farm: 'farm', house: 'farm', gate: 'farm', stall: 'market', construction: 'build', tea: 'build', clue: 'build', ranch: 'ranch', gamble: 'market', battle: 'ranch', pact: 'ranch', sect: 'build',
};

function openPanel(name: PanelName, message = ''): void {
  if (!inVillage || saveConflict.open || restartDialog.open || travelDialog.open || worldMap.open) return;
  hideGuide();
  game.stopMovement();
  const nameChanged = !panel.open || currentPanel !== name;
  const previous = nameChanged ? null : document.activeElement;
  const scroll = nameChanged ? 0 : panel.scrollTop;
  const previousAttrs = previous instanceof HTMLButtonElement ? [...previous.attributes].filter((attr) => attr.name.startsWith('data-')) : [];
  currentPanel = name;
  panel.dataset.mode = dialoguePanels.has(name) ? 'dialogue' : 'inventory';
  panel.dataset.panelName = name;
  panelTitle.textContent = name === 'resident' ? RESIDENTS[activeResident].name
    : name === 'farm' && selectedPlot !== null ? `${selectedPlot + 1} 号田` : titles[name];
  panelBody.hidden = name === 'settings';
  settingsControls.hidden = name !== 'settings';
  const previousFrame = panelBody.querySelector<HTMLElement>('[data-story-frame]')?.dataset.storyFrame;
  panelBody.innerHTML = panelContent(name, store.state);
  const frame = panelBody.querySelector<HTMLElement>('[data-story-frame]');
  if (frame && (nameChanged || previousFrame !== frame.dataset.storyFrame)) frame.classList.add('story-frame-enter');
  if (name === 'rumors') renderRumors();
  if (nameChanged && name === 'battle' && !store.state.ranch.battle?.lastTurn) {
    panelBody.querySelector('.battle-stage')?.classList.add('battle-stage-enter');
  }
  if (message) {
    const status = document.createElement('p');
    status.className = 'panel-feedback';
    status.setAttribute('role', 'status');
    status.textContent = message;
    panelBody.prepend(status);
  }
  panel.scrollTop = frame?.classList.contains('story-frame-enter') ? 0 : scroll;
  if (!panel.open) {
    panel.showModal();
    audio.play('panel', .58);
  } else {
    const target = previousAttrs.length ? panelBody.querySelector<HTMLElement>(previousAttrs.map(({ name: attr, value }) => `[${attr}="${CSS.escape(value)}"]`).join('') + ':not(:disabled)') : null;
    if (previous instanceof HTMLSelectElement && previous.id) document.getElementById(previous.id)?.focus({ preventScroll: true });
    else (target ?? panel.querySelector<HTMLButtonElement>('.close-button'))?.focus({ preventScroll: true });
  }
}

function addReceipt(kind: 'purchase' | 'harvest' | 'building' | 'sale', amount: string, picture?: string): void {
  const status = panelBody.querySelector<HTMLElement>('.panel-feedback');
  if (!status) return;
  status.dataset.receipt = kind;
  if (picture) {
    const art = document.createElement('img');
    art.src = picture;
    art.alt = '';
    status.prepend(art);
  }
  const tag = document.createElement('strong');
  tag.className = 'receipt-amount';
  tag.textContent = amount;
  status.append(tag);
  if (kind === 'building' || kind === 'sale') panel.scrollTop = 0;
}

const rumorCategories: Record<RumorCategory, string> = {
  farm: '农田', stall: '摆摊', village: '村庄', build: '建造', spirit: '灵兽', limited: '限时活动',
};
const rumorMotion = {
  lift: 'translateY(-24px) rotate(-9deg)', slide: 'translateX(26px)', turn: 'rotate(46deg)',
  tap: 'translateY(8px) rotate(11deg)', hop: 'translate(12px, -27px)', sway: 'rotate(-22deg)',
};
const rumorFeedMessages = {
  ready: '', updated: '已加载新包', unchanged: '已是最新', offline: '离线，沿用有效版本',
  invalid: '更新无效，沿用有效版本', rollback: '已回退至上一有效版本',
};

function rumorControl(label: string, command: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.rumorCommand = command;
  return button;
}

function renderRumorBadge(now = store.farmNow()): void {
  const rumor = activeRumor(store, rumorFeed.pack, now);
  setText(rumorButton, rumor ? '奇闻 · 1' : '奇闻');
  rumorButton.title = rumor?.title ?? '';
  for (const name of Object.keys(RUMOR_LANDMARKS) as RumorLandmark[]) {
    const site = RUMOR_LANDMARKS[name];
    const button = markerButtons.get(name)!;
    button.hidden = store.state.area !== site.area || !hasRumorAt(store, rumorFeed.pack, site.trigger, now);
    if (button.hidden || button.querySelector('img')) continue;
    const source = rumorPicture(site.prop);
    if (!source) continue;
    const art = new Image(54, 54);
    art.src = source;
    art.alt = '';
    art.className = 'rumor-landmark-art';
    button.append(art);
  }
}

function queueRumor(trigger: RumorTrigger): RumorEvent | undefined {
  const rumor = offerRumor(store, rumorFeed.pack, trigger);
  if (!rumor) return;
  game.showRumor(rumor, null);
  rumorResult = undefined;
  renderRumorBadge();
  if (panel.open) {
    const notice = rumorControl(`听说有件奇事 · ${rumor.title}`, 'open');
    const receipt = panelBody.querySelector('.panel-feedback');
    if (receipt) receipt.after(notice);
    else panelBody.prepend(notice);
  } else {
    announce(`听说有件奇事 · ${rumor.title}。可打开奇闻查看。`);
  }
  return rumor;
}

function renderRumors(): void {
  const pack = rumorFeed.pack;
  const active = activeRumor(store, pack);
  const event = active ?? rumorResult?.event;
  const choice = active ? undefined : rumorResult?.choice;
  const scene = document.createElement('section');
  if (event) {
    scene.dataset.rumorEvent = event.id;
    const heading = document.createElement('h3');
    const district = { 'noodle-stall': '吃食街', 'craft-stall': '杂货巷', 'street-steps': '杂货巷', 'lantern-post': '灯巷' } as const;
    const location = district[event.trigger as keyof typeof district] ?? rumorCategories[event.category];
    heading.textContent = `${location} · ${event.title}`;
    const stage = document.createElement('div');
    stage.className = 'trade-visual';
    if (event.prop) stage.dataset.rumorProp = event.prop;
    stage.setAttribute('aria-hidden', 'true');
    const prop = document.createElement(event.category === 'spirit' ? 'span' : 'img');
    const mount = rumorSpirit(event.trigger);
    const artwork = event.prop && (rumorPicture(event.prop) ?? rumorDrawing(event.prop)?.toDataURL() ?? panelPicture(event.prop));
    if (prop instanceof HTMLImageElement) {
      const props = { stall: 'receipt', village: 'fence', build: 'teahouse-plan', limited: 'accelerator' } as const;
      prop.src = artwork || (event.category === 'farm' ? cropPicture(0)
        : panelPicture(props[event.category as keyof typeof props]));
      prop.alt = '';
    } else {
      prop.className = 'spirit-token';
      prop.dataset.mountArt = mount ?? 'duck';
      const portrait = mount && memeArt[mount];
      if (portrait) {
        const image = new Image();
        image.src = portrait;
        image.alt = '';
        prop.append(image);
      }
    }
    stage.append(prop);
    if (mount && artwork) {
      const image = new Image();
      image.src = artwork;
      image.alt = '';
      image.className = 'rumor-accessory';
      stage.append(image);
    }
    const dialogue = document.createElement('p');
    dialogue.textContent = event.dialogue.replaceAll('建造区', areas.build.title);
    scene.append(heading, stage, dialogue);
    if (active) {
      const choices = document.createElement('div');
      choices.className = 'panel-actions';
      for (const branch of active.choices) {
        const button = rumorControl(branch.label, 'choose');
        button.dataset.rumorEvent = active.id;
        button.dataset.rumorChoice = branch.id;
        choices.append(button);
      }
      const ignore = rumorControl('先走了', 'ignore');
      ignore.dataset.rumorEvent = active.id;
      choices.append(ignore);
      scene.append(choices);
    } else if (choice) {
      stage.dataset.rumorAction = choice.action;
      const outcome = document.createElement('p');
      outcome.className = 'panel-feedback';
      outcome.setAttribute('role', 'status');
      outcome.textContent = `${choice.outcome}${rumorResult?.reward ? ` 入账 ${rumorResult.reward} 下品灵石。` : ''}`;
      scene.append(outcome);
    }
  } else {
    const note = document.createElement('p');
    note.textContent = '村里眼下安生。去田里忙一阵，或到集市、村道走动，乡邻有新鲜事会来招呼你。';
    scene.append(note);
  }
  panelBody.append(scene);
  if (!rumorDiagnostics) return;
  const feed = document.createElement('section');
  const summary = document.createElement('p');
  const message = rumorFeedMessages[rumorFeed.status];
  const finished = Object.values(store.state.rumors.history).filter((record) => record.choiceId !== null).length;
  summary.textContent = `已处理 ${finished} 则 · 内容 v${pack.version}${message ? ` · ${message}` : ''}`;
  summary.dataset.rumorVersion = String(pack.version);
  summary.setAttribute('role', 'status');
  const controls = document.createElement('div');
  controls.className = 'panel-actions';
  if (rumorFeed.rolledBack) controls.append(rumorControl('恢复更新', 'resume'));
  else controls.append(rumorControl('检查更新', 'refresh'));
  if (rumorFeed.canRollback) controls.append(rumorControl('回退上一版', 'rollback'));
  feed.append(summary, controls);
  panelBody.append(feed);
}

async function refreshRumorFeed(): Promise<void> {
  await rumorFeed.refresh(rumorFeedUrl);
  renderRumorBadge();
  if (panel.open && currentPanel === 'rumors') openPanel('rumors');
}

function handleRumorControl(button: HTMLButtonElement): void {
  const { rumorCommand, rumorEvent, rumorChoice } = button.dataset;
  if (rumorCommand === 'open') {
    openPanel('rumors');
  } else if (rumorCommand === 'rollback') {
    rumorFeed.rollback();
    rumorResult = undefined;
    renderRumorBadge();
    openPanel('rumors');
  } else if (rumorCommand === 'refresh' || rumorCommand === 'resume') {
    if (rumorCommand === 'resume') rumorFeed.resume();
    button.disabled = true;
    void refreshRumorFeed();
  } else if (rumorEvent && (rumorCommand === 'ignore' || rumorChoice)) {
    const result = resolveRumor(store, rumorFeed.pack, rumorEvent, rumorChoice ?? null);
    if (!result) {
      openPanel('rumors', store.issue || '这则奇闻已经过了时辰，或当前无法处理。');
      return;
    }
    rumorResult = result.choice ? result : undefined;
    renderWorldControls();
    openPanel('rumors', result.choice ? '' : '已略过。');
    if (result.choice) {
      game.showRumor(result.event, result.choice.action);
      if (result.event.prop === 'dog-bell') audio.ringBell(result.choice.action === 'tap' ? 'muffled' : 'answer');
      else if (result.event.prop === 'crisp-pastry') audio.snapPastry(result.choice.action === 'turn');
      else audio.play('discovery', .55);
      if (!reduceMotion()) rumorAnimation = panelBody.querySelector('[data-rumor-action] :first-child')?.animate([
        { transform: 'none' }, { transform: rumorMotion[result.choice.action], offset: .42 }, { transform: 'none' },
      ], { duration: 620, easing: 'ease-in-out' });
    }
  }
}

function syncWorld(): void {
  renderWorldControls();
  game.refreshStory();
}

const atlasArt = import.meta.glob<string>('../assets/game/ui/atlas/*.webp', { eager: true, query: '?url', import: 'default' });
const atlasPlaces = {
  farm: { x: 31, y: 68, detail: '主屋、水井与六块种植地' },
  ranch: { x: 27, y: 40, detail: '草顶兽舍、围栏与灵兽试骑' },
  market: { x: 69, y: 83, detail: '吃食街、杂货巷与灯巷' },
  build: { x: 74, y: 36, detail: '木料棚、建造空地与村道残碑' },
} satisfies Record<MapArea, { x: number; y: number; detail: string }>;

const atlasRoads: { from: MapArea; to: MapArea; path: string; local?: true }[] = [
  { from: 'farm', to: 'ranch', path: 'M31 68 Q39 59 37 54 Q34 47 31 44 L27 40', local: true },
  { from: 'farm', to: 'market', path: 'M31 68 Q39 59 37 54 L40 53 Q45 48 49 52 Q53 57 56 60 Q63 67 65 74 L69 83', local: true },
  { from: 'ranch', to: 'build', path: 'M27 40 Q33 33 38 26 L42 24 Q45 21 48 24 Q54 28 54 34 Q55 43 64 37 L74 36', local: true },
  { from: 'market', to: 'build', path: 'M69 83 Q72 77 70 68 Q66 60 58 58 Q49 57 52 51 Q55 43 58 41 L74 36', local: true },
  { from: 'farm', to: 'build', path: 'M31 68 Q39 59 37 54 L40 53 Q45 48 49 52 Q51 53 52 50 Q55 43 58 41 L74 36' },
  { from: 'ranch', to: 'market', path: 'M27 40 Q32 45 37 49 L40 53 Q45 48 49 52 Q53 57 56 60 Q63 67 65 74 L69 83' },
];

for (const area of MAP_AREAS) {
  const { x, y } = atlasPlaces[area];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'atlas-node';
  button.dataset.atlas = area;
  button.style.left = `${x}%`;
  button.style.top = `${y}%`;
  mapLocations.append(button);
}

function routeLine(path: string, active = false): string {
  return `<path class="${active ? 'chosen-route' : 'village-path'}" d="${path}" vector-effect="non-scaling-stroke"/>`;
}

function renderMap(): void {
  const currentArea = store.state.area;
  const origin = isMapArea(currentArea) ? currentArea : 'market';
  const target = selectedDestination;
  const locked = target === 'ranch' && !ranchUnlocked(store.state);
  mapOrigin.textContent = `当前位置 · ${areas[origin].title}`;
  const route = target && !locked ? atlasRoads.find(({ from, to }) =>
    (from === origin && to === target) || (to === origin && from === target)) : undefined;
  mapRoutes.innerHTML = atlasRoads.filter(({ local }) => local).map(({ path }) => routeLine(path)).join('')
    + (route ? routeLine(route.path, true) : '');
  for (const button of mapLocations.querySelectorAll<HTMLButtonElement>('[data-atlas]')) {
    const area = button.dataset.atlas as MapArea;
    const restricted = area === 'ranch' && !ranchUnlocked(store.state);
    const status = restricted ? '未开放' : area === origin ? '当前位置' : '';
    button.innerHTML = `<span>${areas[area].title}</span>${status ? `<small class="atlas-node-state">${status}</small>` : ''}`;
    button.classList.toggle('is-locked', restricted);
    button.setAttribute('aria-label', `${areas[area].title}${restricted ? '，找到仇家后开放' : area === origin ? '，当前位置' : ''}`);
    button.setAttribute('aria-pressed', String(area === target));
    if (area === origin) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  }
  teleport.hidden = !target;
  teleport.disabled = !target || origin === target || locked;
  if (target) {
    const info = locked ? '找到仇家后开放。' : target === origin ? '你已经在这里。' : `预计用时 ${travelDuration(origin, target) / 1000} 秒`;
    const preview = atlasArt[`../assets/game/ui/atlas/${target}-preview.webp`];
    mapDestination.innerHTML = `${preview ? `<img class="atlas-preview" src="${preview}" width="384" height="216" alt="" decoding="async">` : ''}
      <h3>${areas[target].title}</h3><p>${atlasPlaces[target].detail}</p><p class="atlas-trip-info">${info}</p>`;
    teleport.textContent = `前往${areas[target].title}`;
  } else {
    mapDestination.textContent = '选择一处目的地。';
    teleport.textContent = '开始传送';
  }
}

function openMap(): void {
  if (!inVillage || worldMap.open || saveConflict.open || panel.open || travelDialog.open || restartDialog.open) return;
  hideGuide();
  game.stopMovement();
  selectedDestination = null;
  const artwork = atlasArt['../assets/game/ui/atlas/wu-village-atlas.webp'];
  if (artwork && !mapArt.hasAttribute('src')) mapArt.src = artwork;
  renderMap();
  worldMap.showModal();
  audio.play('panel', .58);
}

mapToggle.addEventListener('click', openMap);
mapClose.addEventListener('click', () => worldMap.close());
worldMap.addEventListener('close', () => {
  if (inVillage && !travelDialog.open && !panel.open && !worldMap.open) view.focus({ preventScroll: true });
});
mapLocations.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-atlas]') : null;
  if (!isMapArea(button?.dataset.atlas)) return;
  selectedDestination = button.dataset.atlas;
  renderMap();
});
teleport.addEventListener('click', () => { if (selectedDestination) switchArea(selectedDestination); });
travelDialog.addEventListener('cancel', (event) => event.preventDefault());

function displayTravel(): void {
  const { travel, area } = store.state;
  if (!travel) return;
  travelOrigin.textContent = `${areas[area].title} → ${areas[travel.to].title}`;
  travelTitle.textContent = `正在前往${areas[travel.to].title}`;
  const now = store.travelNow();
  const duration = travel.arrivesAt - travel.startedAt;
  travelDialog.style.setProperty('--trip-duration', `${duration}ms`);
  travelDialog.style.setProperty('--trip-offset', `${Math.min(0, travel.startedAt - now)}ms`);
  travelProgress.max = duration;
  renderTravelTime(travel, now);
  if (!travelDialog.open) {
    const refreshLandscape = () => {
      travelDialog.style.setProperty('--travel-scene', game.landscape(travel.to, 'day'));
      travelDialog.style.setProperty('--travel-scene-night', game.landscape(travel.to, 'night'));
    };
    game.prepareArea(travel.to, () => {
      if (store.state.travel === travel && travelDialog.open) refreshLandscape();
    });
    refreshLandscape();
    travelDialog.showModal();
  }
}

function renderTravelTime(travel: NonNullable<SaveState['travel']>, now: number): void {
  travelProgress.value = Math.max(0, now - travel.startedAt);
  setText(travelTime, `约 ${timeLeft(travel.arrivesAt - now)}后抵达`);
}

function updateTravel(now: number): void {
  const { travel } = store.state;
  if (!travel) return;
  const arrived = store.finishTravel(now);
  if (!arrived) {
    renderTravelTime(travel, now);
    return;
  }
  travelDialog.close();
  renderWorldControls();
  game.refreshArea();
  if (!reduceMotion()) view.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
  view.focus({ preventScroll: true });
  const action = arrivalAction;
  arrivalAction = undefined;
  if (travel.walkToStall) game.approach('stall');
  else if (action) action();
  else announce(`已抵达${areas[arrived].title}。`);
  if (arrived === 'ranch') queueRumor('ranch-visit');
}

function switchArea(area: Area, onArrival?: () => void, walkToStall = false): void {
  if (!inVillage || saveConflict.open || store.state.travel || restartDialog.open) return;
  if (store.state.area === area) {
    onArrival?.();
    return;
  }
  if (!store.startTravel(area, Date.now(), walkToStall)) return;
  game.stopMovement();
  arrivalAction = onArrival;
  hideGuide();
  if (panel.open) panel.close();
  if (worldMap.open) worldMap.close();
  announce('');
  audio.play('travel', .65);
  displayTravel();
}

function slideArea(direction: number): void {
  if (worldMap.open || !isMapArea(store.state.area)) return;
  const unlocked = MAP_AREAS.filter((area) => area !== 'ranch' || ranchUnlocked(store.state));
  const index = unlocked.indexOf(store.state.area);
  const next = unlocked[index + direction];
  if (next) switchArea(next);
}

const mountReactions: Record<Mount, string> = {
  cow: '草地牛背着手，慢悠悠地踱了出来。',
  penguin: '咕咕嘎嘎扑腾着企鹅袖翅，摇摇摆摆地出发。',
  duck: '酱板鸭昂起脖子，翅膀一张，贴地滑了出去。',
  dog: '刀盾犬握着刀盾蹿了出去：「我的刀盾？」',
  cat: '脆角猫抖了抖耳朵：「看可以，别啃我的脆角！」',
};

const spiritGreetings: Record<Mount, string> = {
  cow: '草地牛背着手点了点头，慢吞吞地往你这边挪了一步。',
  penguin: '咕咕嘎嘎歪头听了一会儿，抖着袖翅回了两声。',
  duck: '酱板鸭扬起脖子轻叫一声，顺势张了张翅膀。',
  dog: '刀盾犬收好刀盾，朝你轻轻摇了摇尾巴。',
  cat: '脆角猫耳尖一抖：「听见喽，轻点儿摇铃。」',
};

function showSpiritReaction(mount: Mount, message: string, cue?: 'greet' | 'party'): void {
  const card = panelBody.querySelector<HTMLElement>(`[data-spirit="${mount}"]`);
  const status = card?.querySelector<HTMLElement>('.spirit-reaction');
  if (!card || !status) return;
  for (const previous of panelBody.querySelectorAll<HTMLElement>('[data-spirit-cue]')) {
    previous.removeAttribute('data-spirit-cue');
    previous.querySelector('.spirit-reaction')?.replaceChildren();
  }
  card.dataset.spiritCue = cue ?? 'quiet';
  status.innerHTML = `${cue ? encounterImage(`spirit-${cue}`, 'spirit-reaction-art') : ''}<span>${message}</span>`;
}

function changeMount(mount: Mount | null): void {
  if (!store.ride(mount)) return;
  if (panel.open) panel.close();
  syncWorld();
  view.focus({ preventScroll: true });
  audio.play(mount ? 'ride' : 'step', .6);
  if (mount && store.state.area === 'ranch') game.showAction({ kind: 'ranch', mount, cue: 'mount' });
  announce(mount ? mountReactions[mount] : '已下坐骑。');
}

function showPlotFeedback(index: number, effect?: 'sow' | 'harvest' | FarmTreatment): void {
  const plot = panelBody.querySelector<HTMLElement>(`[data-plot="${index}"]`);
  const status = panelBody.querySelector<HTMLElement>('.panel-feedback');
  if (!plot || !status) return;
  plot.append(status);
  if (!effect) return;

  const thumb = plot.querySelector<HTMLElement>('.plot-thumb')!;
  thumb.dataset.farmCue = effect;
  const sprites: FarmEffect[] = effect === 'sow' ? ['earth-puff', 'sow-seeds']
    : effect === 'water' ? ['water-splash'] : effect === 'harvest' ? ['harvest-glint'] : [];
  for (const sprite of sprites) {
    const source = farmEffectPicture(sprite);
    if (!source) continue;
    const image = new Image(64, 48);
    image.className = 'farm-effect-sprite';
    image.dataset.effectSprite = sprite;
    image.src = source;
    image.alt = '';
    thumb.append(image);
  }
  if (document.activeElement === panel.querySelector('.close-button')) {
    const next = plot.querySelector<HTMLElement>('[data-plant], [data-harvest]:not(:disabled), [data-tend]:not(:disabled):not([hidden]), [data-accelerate]:not(:disabled)');
    (next ?? plot.querySelector<HTMLElement>('.plot-detail'))?.focus();
  }
}

function plantOrHarvest(button: HTMLButtonElement): void {
  const { plant, harvest } = button.dataset;
  const index = Number(plant ?? harvest);
  if (plant !== undefined) {
    const result = store.plant(index, selectedSeed);
    if (result === 'conflict') return;
    if (result === 'planted') {
      noticedCrops[index] = undefined;
      audio.play('sow');
    }
    syncWorld();
    openPanel('farm', { planted: `已在 ${index + 1} 号田播种${CROPS[selectedSeed].name}。`, occupied: '田里已有作物。', funds: '灵石不足，无法播种。', locked: '这块田或该作物还未解锁。' }[result]);
    showPlotFeedback(index, result === 'planted' ? 'sow' : undefined);
    if (result === 'planted') game.showPlotEffect(index, 'sow');
    return;
  }
  const level = villageLevel(store.state);
  const crop = store.state.business.plots[index];
  const firstHarvest = !store.state.business.harvests;
  const farmNow = store.farmNow();
  const quantity = crop ? harvestQuantity(store.state, crop, farmNow) : 0;
  const result = store.harvest(index, farmNow);
  if (result === 'conflict') return;
  if (result === 'harvested') audio.play('harvest');
  syncWorld();
  let message = { harvested: `收获 ${CROPS[crop?.id ?? 0].name} ×${quantity}。`, empty: '田里没有作物。', growing: '作物还没成熟。', overflow: '库存已满，请先出售。' }[result];
  if (firstHarvest && result === 'harvested') message += `获赠肥料 ${FARM_CARE.firstHarvestGift} 份。`;
  const next = villageLevel(store.state);
  const unlockedCrops = CROPS.slice(level, next);
  if (next > level) message += `升至 ${next} 级${unlockedCrops.length ? `，图鉴解锁${unlockedCrops.map((entry) => entry.name).join('、')}` : ''}。`;
  if (level < TEAHOUSE_LEVEL && next >= TEAHOUSE_LEVEL) message += '已获得嘴替茶肆图纸。';
  for (const key of mounts.filter((mount) => level < PET_LEVELS[mount] && next >= PET_LEVELS[mount])) {
    message += ranchUnlocked(store.state) ? `${MOUNTS[key].name}已加入牧场。` : `解锁牧场后即可获得${MOUNTS[key].name}。`;
  }
  openPanel('farm', message);
  showPlotFeedback(index, result === 'harvested' ? 'harvest' : undefined);
  if (result === 'harvested' && crop) {
    game.showAction({ kind: 'harvest', plot: index, crop: crop.id, quantity });
    addReceipt('harvest', `+${quantity} 入囊`, cropPicture(crop.id));
    if (!queueRumor('harvest-feature')) queueRumor('harvest');
  }
}

function dispatchPanel(button: HTMLButtonElement, name: PanelName): void {
  const area = panelAreas[name];
  const { step } = store.state.story;
  if ((name === 'ranch' || name === 'battle' || name === 'pact') && !ranchUnlocked(store.state)) return;
  if (name === 'pact' && step === 'ranch') return;
  if (name === 'sect' && !sectAvailable(step)) return;
  if ((name === 'tea' || name === 'clue') && !entranceAvailable(name)) return;
  const openDestination = () => {
    if (name === 'farm') selectedPlot = null;
    if (button.dataset.walk !== undefined && Object.hasOwn(ENTRANCES, name)) {
      if (panel.open) panel.close();
      game.approach(name as Entrance);
    } else {
      if (name === 'save') saveButton = button;
      const enteringShop = name === 'shop' && (!panel.open || currentPanel !== 'shop');
      openPanel(name);
      if (enteringShop && panel.open && currentPanel === 'shop') queueRumor('limited-visit');
    }
  };
  if (area) switchArea(area, openDestination, name === 'stall' && button.dataset.walk !== undefined);
  else openDestination();
}

panelBody.addEventListener('change', (event) => {
  if (!(event.target instanceof HTMLSelectElement)) return;
  if (event.target.id === 'seed-select') selectedSeed = Number(event.target.value);
  if (event.target.id === 'stall-goods') {
    selectedGoods = event.target.value;
    openPanel('stall');
  }
});

document.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLElement)) return;
  const button = event.target.closest<HTMLButtonElement>('button');
  if (!button || button.disabled || saveConflict.open) return;
  const data = button.dataset;
  if (data.rumorCommand) {
    handleRumorControl(button);
    return;
  }
  if (data.plotTarget !== undefined) {
    selectedPlot = Number(data.plotTarget);
    openPanel('farm');
    return;
  }
  if (isMapArea(data.area)) {
    switchArea(data.area);
    return;
  }
  if (data.resident && Object.hasOwn(RESIDENTS, data.resident)) {
    if (panel.open) panel.close();
    game.approach(data.resident as Resident);
    return;
  }
  if (currentPanel === 'resident' && panelBody.contains(button) && (data.residentTopic === '0' || data.residentTopic === '1')) {
    residentTopic = Number(data.residentTopic);
    openPanel('resident');
    return;
  }
  const name = data.panel as PanelName | undefined;
  if (data.rumorLandmark && isRumorLandmark(data.rumorLandmark)) {
    game.approach(data.rumorLandmark);
  } else if (name && Object.hasOwn(titles, name)) {
    dispatchPanel(button, name);
  } else if (data.restart !== undefined) {
    panel.close();
    restartDialog.returnValue = '';
    restartDialog.showModal();
  } else if (currentPanel === 'resident' && activeResident === 'keeper' && data.startSeedDelivery !== undefined) {
    if (store.startSeedDelivery()) {
      game.refreshStory();
      openPanel('resident', '接到短工，把种袋送到田边。');
    }
  } else if (currentPanel === 'farm' && nearby === 'farm' && data.deliverSeedBag !== undefined) {
    if (store.finishSeedDelivery()) {
      audio.play('sale');
      syncWorld();
      openPanel('farm', `种袋送到了。工钱 ${CROPS[0].cost} 下品灵石已入账。`);
    }
  } else if (data.useGear !== undefined && store.useFruit()) {
    audio.play('discovery');
    syncWorld();
    openPanel('memory');
  } else if (data.teaClue !== undefined && store.getTeaClue()) {
    audio.play('discovery', .46);
    syncWorld();
    openPanel('tea', '已记下复仇线索。');
  } else if (data.plant !== undefined || data.harvest !== undefined) {
    plantOrHarvest(button);
  } else if (data.tend) {
    const treatment = data.tend as FarmTreatment;
    const index = Number(data.plotId);
    const crop = store.state.business.plots[index];
    const before = crop?.readyAt ?? 0;
    const result = store.tend(index, treatment);
    if (result === 'conflict') return;
    const seconds = before - (crop?.readyAt ?? 0);
    const messages = { water: `已浇水，成熟时间提前 ${timeLeft(seconds)}。`, fertilizer: `已施肥，成熟时间提前 ${timeLeft(seconds)}。`, weed: '已清除杂草。', pest: '已清除虫害。' };
    syncWorld();
    openPanel('farm', result === 'tended' ? messages[treatment] : result === 'no-fertilizer' ? '肥料已用完。' : '这块田当前无法进行这项照料。');
    showPlotFeedback(index, result === 'tended' ? treatment : undefined);
    if (result === 'tended') {
      audio.play('sow', .55);
      game.showPlotEffect(index, treatment);
    }
  } else if (data.accelerate !== undefined) {
    const index = Number(data.accelerate);
    const success = store.accelerate(index);
    syncWorld();
    openPanel('farm', success ? `已用加速器，最多缩短 ${ACCELERATOR_MS / 60_000} 分钟。` : '这块田当前无法加速。');
    showPlotFeedback(index);
  } else if (data.buildTea !== undefined && store.buildTeahouse()) {
    audio.play('build');
    syncWorld();
    openPanel('construction', `嘴替茶肆建成，目前共有 ${store.state.town.teahouses} 座。`);
    game.showAction({ kind: 'build', count: store.state.town.teahouses });
    addReceipt('building', '已落成', panelPicture('teahouse'));
    queueRumor('build');
  } else if (data.buildFence !== undefined && store.buildFence()) {
    audio.play('build');
    syncWorld();
    openPanel('construction', '竹篱已搭好。');
    addReceipt('building', '已搭建', panelPicture('fence'));
    queueRumor('build');
  } else if ((data.investigate !== undefined && store.investigate()) || (data.findEnemy !== undefined && store.findEnemy())) {
    audio.play('discovery');
    syncWorld();
    openPanel('clue', ranchUnlocked(store.state) ? '找到仇家，牧场开放。' : '已认出御兽宗的兽纹。');
  } else if (isMount(data.mount)) {
    changeMount(data.mount);
  } else if (data.dismount !== undefined) {
    changeMount(null);
  } else if (currentPanel === 'ranch' && isMount(data.greet) && hasPet(store.state, data.greet)) {
    showSpiritReaction(data.greet, spiritGreetings[data.greet], 'greet');
    game.showAction({ kind: 'ranch', mount: data.greet, cue: 'greet' });
    if (data.greet === 'dog' && queueRumor('dog-greet')?.prop === 'dog-bell') audio.ringBell('single');
    if (data.greet === 'cat') queueRumor('cat-greet');
  } else if (isMount(data.party) && store.toggleParty(data.party)) {
    const joined = store.state.ranch.party.includes(data.party);
    openPanel('ranch');
    showSpiritReaction(data.party, `${MOUNTS[data.party].name}${joined ? '已编入出战' : '已退出出战'}。`, joined ? 'party' : undefined);
    if (joined) game.showAction({ kind: 'ranch', mount: data.party, cue: 'party' });
  } else if (data.beginBattle !== undefined && (store.state.ranch.battle || store.beginBattle())) {
    openPanel('battle');
  } else if (isMount(data.attack)) {
    const result = store.attack(data.attack);
    if (result === 'unavailable') return;
    if (result === 'won') audio.play('discovery');
    syncWorld();
    openPanel('battle', result === 'won' ? '复仇战胜利。' : result === 'lost' ? '灵兽需要休息，可以回牧场重新整队。' : '');
    if (result === 'turn') {
      panelBody.querySelector('.battle-stage')?.setAttribute('data-battle-beat', '');
      panelBody.querySelector(`.battle-row [data-mount-art="${data.attack}"]`)?.setAttribute('data-strike', '');
    }
    focusBattleAction();
  } else if (data.sectAction && panel.open && panelBody.contains(button)) {
    if (data.sectAction === 'command' && store.state.story.step === 'trial') {
      openPanel('pact', '灵兽停住了，石圈里的灵光随之散开。再听听它刚才回给你的声音。');
    } else if (store.advanceSect(data.sectAction)) {
      const { step } = store.state.story;
      audio.play(step === 'dedication' ? 'build' : 'discovery');
      syncWorld();
      if (step === 'rebuild') {
        openPanel('pact', `新契已成，你跨过了当年的瓶颈。修为增加 ${PACT_CULTIVATION} 点。`);
      } else {
        openPanel(step === 'trial' ? 'pact' : 'sect');
      }
    }
  } else if (currentPanel === 'shop' && data.shopGroup && Object.hasOwn(shopGroups, data.shopGroup)) {
    shopCategory = data.shopGroup as typeof shopCategory;
    shopSelection = '';
    openPanel('shop');
  } else if (currentPanel === 'shop' && data.shopSelect) {
    shopSelection = data.shopSelect;
    openPanel('shop');
  } else if (currentPanel === 'shop' && data.buy) {
    const id = data.buy;
    const at = Date.now();
    const offer = stockForToday(store.state, at).offers.find((entry) => entry.id === id);
    const result = store.buy(id, at);
    if (result === 'conflict') return;
    if (result === 'bought') audio.play('sale');
    renderWorldControls();
    openPanel('shop', { bought: `${offer?.name ?? '商品'} ×1 已放入行囊。`, unavailable: '这件商品当前不在可购货架。', limit: '这件商品已达今日限购。', funds: '灵石不足。', overflow: '库存已满。' }[result]);
    if (result === 'bought' && offer) addReceipt('purchase', `−${offer.price} 下品`, panelPicture(id));
  } else if (isFruit(data.eat)) {
    const success = store.consumeFruit(data.eat);
    syncWorld();
    openPanel(currentPanel ?? 'house', success ? FRUITS[data.eat].description : '当前无法使用这枚果实。');
    if (currentPanel === 'battle' && success) focusBattleAction();
  } else if (panel.open && currentPanel === 'gamble' && panelBody.contains(button)) {
    if (data.wager !== undefined) selectWager(Number(data.wager));
    else if (data.wagerGuess === 'odd' || data.wagerGuess === 'even') settleWager(data.wagerGuess);
    else if (data.wagerCancel !== undefined && wagerRound && wagerRound.phase !== 'revealing') {
      const { stake } = wagerRound;
      clearWagerRound();
      renderWager(`[data-wager="${stake}"]:not(:disabled)`);
    }
  }
});

panelBody.addEventListener('input', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.id !== 'stall-price') return;
  const chance = panelBody.querySelector<HTMLElement>('[data-stall-chance]');
  if (!chance) return;
  const price = input.valueAsNumber;
  setText(chance, input.validity.valid && Number.isSafeInteger(price)
    ? `${Math.round(marketChance(store.state, selectedGoods, price) * 100)}%`
    : '—');
});

panelBody.addEventListener('submit', (event) => {
  if (!(event.target instanceof HTMLFormElement) || !event.target.matches('[data-pricing]')) return;
  event.preventDefault();
  const quote = Number(new FormData(event.target).get('price'));
  if (!(event.submitter instanceof HTMLButtonElement) || event.submitter.value !== 'sell') {
    const changed = store.setPrice(selectedGoods, quote);
    if (!saveConflict.open) openPanel('stall', changed ? '已更新报价。' : '请输入有效的正整数报价。');
    return;
  }
  const buyerRoll = Math.random();
  const result = store.sell(selectedGoods, () => buyerRoll, quote);
  if (result === 'conflict') return;
  const receipt = store.state.business.lastSale;
  if (result === 'sold') audio.play('sale');
  renderWorldControls();
  const comment = buyerRoll < .33 ? '「回家清炒，不烧心。」' : buyerRoll < .66 ? '「你这摊我记下了，下次还当个事儿办。」' : '「我给这批货画地为牢，一件都别跑。」';
  openPanel('stall', result === 'sold' && receipt ? `成交 ${goodsInfo(receipt.item)!.name} ×${receipt.quantity}，入账 ${receipt.revenue} 下品灵石。${comment}`
    : { sold: '已成交。', 'no-stock': '没有可售库存。', 'no-buyer': '「这价把我画地为牢了，我再转转。」可以调价再招徕下一位。', overflow: '报价过高，无法结算。', 'invalid-price': '请输入有效的正整数报价。' }[result]);
  if (result === 'sold' && receipt) {
    panelBody.querySelector<HTMLElement>('.trade-visual')?.setAttribute('data-trade', 'sold');
    addReceipt('sale', `+${receipt.revenue} 下品`, goodsPicture(receipt.item));
    game.showAction({ kind: 'sale', coins: receipt.revenue });
    if (!queueRumor('sale-feature')) queueRumor('sale');
  }
});

panel.addEventListener('close', () => {
  if (panel.open) return;
  currentPanel = null;
  clearWagerRound();
  if (inVillage && !restartDialog.open && !worldMap.open && !travelDialog.open) view.focus({ preventScroll: true });
});
restartDialog.addEventListener('close', () => {
  if (restartDialog.returnValue !== 'restart') {
    saveButton?.focus({ preventScroll: true });
    openPanel('save');
    panel.querySelector<HTMLButtonElement>('[data-restart]')?.focus();
    return;
  }
  if (!store.restart()) return;
  inVillage = false;
  rumorResult = undefined;
  focusOnSceneReady = true;
  game.restart();
});
function flushProgress(): void {
  store.checkpointFarm(true);
  store.flush();
}
void refreshRumorFeed();
window.addEventListener('online', () => { void refreshRumorFeed(); });
window.addEventListener('pagehide', flushProgress);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushProgress(); });
