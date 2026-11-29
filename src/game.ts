import Phaser from 'phaser';
import { MARKET_WALK, MARKET_WIDTH, WALK_AREA, WORLD, type Area, type FarmTreatment, type Mount, type Position } from './save';
import { FARM_BEDS, MAP_BLEED } from './village-art';
import { MARKET_STREETS, marketWalkable } from './market-map';
import { paintCelBed, paintCelBedLock, paintCelFarm, paintCelFarmProp, paintCelLandscape, paintCelOpening } from './cel-scenery';
import { paintDistrictBuildings } from './district-sticker-art';
import { paintWorldCrop } from './crop-art';
import { FARM_EFFECTS, type FarmSeason } from './farm-visuals';
import { rumorDrawing } from './rumor-art';
import { rumorSpirit, type RumorAction, type RumorEvent } from './rumors';
import { CELL, DIRECTIONS, HERO_COAT, STEP_FRAMES, paintVillager, villagerFrame, type Direction, type Pose } from './villager-art';

const DAY_DURATION_MS = 4 * 60 * 1000;
const CLOCK_UPDATE_MS = 250;
const MAP_RESOLUTION = .75;
const MOVE_SPEED = 240;
const STRIDE_LENGTH = 58;
const START_DISTANCE = 22;
const STOP_DISTANCE = 31;
const TURN_RATIO = 1.18;
const ART_URLS = import.meta.glob<string>(['../assets/game/backgrounds/farm-{spring,summer,autumn,winter}-renewal-{day,night}.webp',
  '../assets/game/backgrounds/{ranch,workshop}-renewal-{day,night}.webp', '../assets/game/backgrounds/market-street-{day,night}-panorama.webp', '../assets/game/backgrounds/opening-day.webp',
  '../assets/game/characters/*-frames.webp', '../assets/game/props/{relic,sect-gate,seed-delivery-bag}.webp', '../assets/game/props/*-frames.webp',
  '../assets/game/story/{story-window,story-arrival}.webp', '../assets/game/props/farm-effects/*.webp', '../assets/game/props/rumors/*.webp', '../assets/game/ui/encounter/spirit-{greet,mount,party}.webp'], { eager: true, query: '?url', import: 'default' });
const artKey = (path: string) => {
  const name = path.slice(path.lastIndexOf('/') + 1);
  return `codex-${name.endsWith('.webp') ? name.slice(0, -'.webp'.length) : name}`;
};
const TEA_SITES = [[340, 398, 1], [583, 383, .74], [799, 358, .69], [170, 350, .58], [478, 315, .52], [674, 305, .52]];

export const MOUNTS = {
  cow: { name: '草地牛', description: '还是那副背手站姿，稳稳当当，步子不快。', speed: 250, gait: 190, lift: 3, width: 110, saddle: 57, color: 0xd9e8ac },
  penguin: { name: '咕咕嘎嘎', description: '短发少女套着企鹅装，摇摇摆摆地赶路。', speed: 318, gait: 96, lift: 5, width: 96, saddle: 58, color: 0xc9e9ef },
  duck: { name: '酱板鸭', description: '长颈油亮，一张开翅膀就贴地滑出去。', speed: 278, gait: 170, lift: 4, width: 94, saddle: 56, color: 0xffc486 },
  dog: { name: '刀盾犬', description: '握刀扶盾，圆滚滚的身子却蹿得最快。', speed: 390, gait: 72, lift: 5, width: 108, saddle: 59, color: 0xabe5d3 },
  cat: { name: '脆角猫', description: '灰狸花纹不变，耳朵仍是两只空心玉米脆角。', speed: 292, gait: 107, lift: 6, width: 91, saddle: 62, color: 0xd2c9ff },
};
const APPROACH_RADIUS = 58;
const DIRECTION_KEYS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
};
const MOVE_KEYS = new Set(Object.values(DIRECTION_KEYS).flat());

const residents = {
  keeper: { area: 'farm', x: 687, y: 472, coat: '#71816b', role: 'keeper', name: '吴伯' },
  baker: { area: 'market', x: 427, y: 443, coat: '#a65d48', role: 'seller', name: '阿穗' },
  buyer: { area: 'market', x: 544, y: 528, coat: '#777088', role: 'buyer', name: '小满' },
  traveler: { area: 'market', x: 1030, y: 475, coat: '#ad7953', role: 'buyer', name: '行脚客阿桥' },
  vendor: { area: 'market', x: 1544, y: 544, coat: '#63827c', role: 'seller', name: '钱叔' },
  carpenter: { area: 'build', x: 521, y: 455, coat: '#a9855a', role: 'keeper', name: '木匠鲁青' },
  merchant: { area: 'market', x: 1140, y: 423, coat: '#537c70', role: 'seller', name: '货郎苏棠' },
  dealer: { area: 'market', x: 2290, y: 515, coat: '#9e5249', role: 'dealer', name: '庄家秦三' },
  herder: { area: 'ranch', x: 778, y: 451, coat: '#8f895d', role: 'keeper', name: '牧人叶苓' },
} as const;
export type Resident = keyof typeof residents;
export const RESIDENTS = residents;
export function isResident(entrance: Entrance): entrance is Resident { return Object.hasOwn(residents, entrance); }

export const RUMOR_LANDMARKS = {
  snack: { x: 415, y: 517, area: 'market', title: '咒语糖葫芦摊', trigger: 'market-stroll', prop: 'candied-skewer' },
  noodles: { x: 645, y: 549, area: 'market', title: '召唤面摊', trigger: 'noodle-stall', prop: 'noodle-bowl' },
  crafts: { x: 1377, y: 526, area: 'market', title: '脆皮捏捏摊', trigger: 'craft-stall', prop: 'crisp-pastry' },
  lanterns: { x: 2050, y: 554, area: 'market', title: '灯巷节庆台', trigger: 'lantern-post', prop: 'frozen-rose' },
} as const;
export type RumorLandmark = keyof typeof RUMOR_LANDMARKS;
export function isRumorLandmark(entrance: string): entrance is RumorLandmark {
  return Object.hasOwn(RUMOR_LANDMARKS, entrance);
}

export const ENTRANCES = {
  ...residents,
  farm: { x: 516, y: 475, area: 'farm' },
  house: { x: 955, y: 428, area: 'farm' },
  gate: { x: 1170, y: 536, area: 'farm' },
  stall: { x: 255, y: 548, area: 'market' },
  ...RUMOR_LANDMARKS,
  clue: { x: 735, y: 518, area: 'build' },
  construction: { x: 340, y: 444, area: 'build' },
  tea: { x: 340, y: 444, area: 'build' },
  ranch: { x: 700, y: 438, area: 'ranch' },
  gamble: { x: 2170, y: 498, area: 'market' },
} satisfies Record<string, Position & { area: Area }>;
export type Entrance = keyof typeof ENTRANCES;
const entranceNames = Object.keys(ENTRANCES) as Entrance[];

type PlotArt = { id: number; stage: 'sown' | 'growing' | 'mature'; watered: boolean; fertilized: boolean; trouble: 'weed' | 'pest' | null };
type MemeCharacter = Mount | 'possum' | 'kungfu';
export type MemeArt = Partial<Record<MemeCharacter | 'kungfu-leap' | `${MemeCharacter}-frames`, string>>;
const MEME_FRAME = { width: 336, height: 224, foot: 220 };

interface GameOptions {
  parent: HTMLElement;
  memeArt: MemeArt;
  villageEntered: () => boolean;
  area: () => Area;
  teahouses: () => number;
  sectRaised: () => boolean;
  graceful: () => boolean;
  clockStartedAt: () => number | null;
  openingBeat: () => number;
  reduceMotion: () => boolean;
  farmFence: () => boolean;
  farmSeason: () => FarmSeason;
  carryingSeeds: () => boolean;
  cropPlots: () => (PlotArt | null)[];
  ownedMount: (mount: Mount) => boolean;
  onSwipe: (direction: number) => void;
  position: () => Position;
  move: (position: Position) => void;
  stop: () => void;
  onWalkStart: () => void;
  onFootfall: (mount: Mount | null) => void;
  inputBlocked: () => boolean;
  onSceneReady: (inVillage: boolean) => void;
  onViewportChange: (width: number, height: number, centerX: number, centerY: number, zoom: number) => void;
  onResidentMove: (resident: Resident, x: number) => void;
  onClock: (period: string, clock: string, night: number) => void;
  entranceAvailable: (entrance: Entrance) => boolean;
  mount: () => Mount | null;
  onRumorLandmarkProp: (site: RumorLandmark | null) => void;
  onApproach: (entrance: Entrance | null) => void;
  onEnter: (entrance: Entrance) => void;
}

const CANOPIES: Record<Area, readonly number[]> = {
  farm: [67, 534, 793, 1155], ranch: [160, 492, 860], market: [132, 650, 1730, 2408],
  build: [86, 553, 843], shop: [88, 552, 844], gamble: [89, 553, 845],
};

type PlotEffect = FarmTreatment | 'sow';

type SceneAction = { kind: 'harvest'; plot: number; crop: number; quantity: number }
  | { kind: 'sale'; coins: number } | { kind: 'build'; count: number } | { kind: 'ranch'; mount: Mount; cue: 'greet' | 'mount' | 'party' };

const residentIds = Object.keys(residents) as Resident[];

const ranchMounts = [
  { mount: 'cow', x: 250, y: 360, frequency: 820 },
  { mount: 'penguin', x: 430, y: 376, frequency: 590 },
  { mount: 'duck', x: 610, y: 350, frequency: 680 },
  { mount: 'dog', x: 795, y: 366, frequency: 460 },
  { mount: 'cat', x: 1003, y: 354, frequency: 780 },
] as const;

function sceneWidth(area: Area): number { return area === 'market' ? MARKET_WIDTH : WORLD.width; }

function drawMapBackdrop(context: CanvasRenderingContext2D, source: HTMLImageElement, width: number, night: boolean): void {
  const { height } = WORLD;
  const x = MAP_BLEED.x;
  const y = MAP_BLEED.y;
  context.drawImage(source, 0, 0, width, height);
  if (night) {
    context.fillStyle = 'rgba(20, 33, 64, .59)';
    context.fillRect(-x, -y, width + x * 2, height + y * 2);
  }
}

function paintLanternPool(context: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  context.save();
  context.translate(x, y);
  context.scale(1, .37);
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, radius);
  glow.addColorStop(0, 'rgba(255, 193, 107, .30)');
  glow.addColorStop(.55, 'rgba(251, 145, 67, .12)');
  glow.addColorStop(1, 'rgba(251, 145, 67, 0)');
  context.fillStyle = glow;
  context.fillRect(-radius, -radius, radius * 2, radius * 2);
  context.restore();
}

function drawCharacterCell(context: CanvasRenderingContext2D, sheet: HTMLImageElement, column: number, row: number): void {
  context.drawImage(sheet, column * CELL.width, row * CELL.height, CELL.width, CELL.height, 0, 0, CELL.width, CELL.height);
}

export function createGame(options: GameOptions) {
  const paintedMaps = new Map<string, string>();

  const villageArt = ['hero-frames', 'hero-action-frames', 'hero-walk-v2-frames', 'npc-frames', 'npc-motion-frames', 'farm-prop-frames'];
  const areaArt: Partial<Record<Area, readonly string[]>> = {
    farm: ['seed-delivery-bag', ...FARM_EFFECTS],
    market: ['candied-skewer', 'chalk-ring', 'noodle-bowl', 'crisp-pastry', 'frozen-rose'],
    ranch: ['spirit-greet', 'spirit-mount', 'spirit-party', 'dog-bell'],
    build: ['tea-build-frames', 'relic', 'sect-gate'],
  };
  const districtBackdrops: Partial<Record<Area, readonly [string, string]>> = {
    market: ['market-street-day-panorama', 'market-street-night-panorama'],
    ranch: ['ranch-renewal-day', 'ranch-renewal-night'],
    build: ['workshop-renewal-day', 'workshop-renewal-night'],
  };

  function backdrops(area: Area): readonly [string, string] | undefined {
    if (area !== 'farm') return districtBackdrops[area];
    const name = `farm-${options.farmSeason()}-renewal`;
    return [`${name}-day`, `${name}-night`];
  }

  function hasFarmBackdrop(scene: Phaser.Scene): boolean {
    return scene.textures.exists(artKey(`farm-${options.farmSeason()}-renewal-day`));
  }

  function queueArt(scene: Phaser.Scene, names: readonly string[]): void {
    for (const [path, url] of Object.entries(ART_URLS)) {
      const key = artKey(path);
      if (names.some((name) => artKey(name) === key) && !scene.textures.exists(key)) scene.load.image(key, url);
    }
  }

  function queueMemeArt(scene: Phaser.Scene, names: (keyof MemeArt)[]): void {
    for (const name of names) {
      const url = options.memeArt[name];
      const key = `meme-${name}`;
      if (!url || scene.textures.exists(key)) continue;
      if (name.endsWith('-frames')) scene.load.spritesheet(key, url, { frameWidth: MEME_FRAME.width, frameHeight: MEME_FRAME.height });
      else scene.load.image(key, url);
    }
  }

  function queueAreaArt(scene: Phaser.Scene, area: Area): void {
    queueArt(scene, [...(backdrops(area) ?? []), ...(areaArt[area] ?? [])]);
    const mount = options.mount();
    const mounts = area === 'ranch' ? Object.keys(MOUNTS) as Mount[] : mount ? [mount] : [];
    for (const creature of mounts) queueMemeArt(scene, [creature, `${creature}-frames`]);
  }

  function mapTexture(scene: Phaser.Scene, phase: 'day' | 'night', area: Area, teahouses = 0, opening = false): string {
    const key = `wu-village-${opening ? 'opening' : area}-${phase}`;
    const width = opening ? WORLD.width : sceneWidth(area);
    const sources = opening ? undefined : backdrops(area);
    const nightSource = phase === 'night' && sources && scene.textures.exists(artKey(sources[1])) ? sources[1] : undefined;
    const backdrop = opening ? artKey('opening-day') : sources ? artKey(nightSource ?? sources[0]) : '';
    const paintStamp = `${teahouses}:${backdrop}`;
    if (paintedMaps.get(key) === paintStamp) return key;
    const resolution = area === 'farm' ? 1 : MAP_RESOLUTION;
    if (!scene.textures.exists(key)) {
      const map = scene.textures.createCanvas(key,
        (width + 2 * MAP_BLEED.x) * resolution, (WORLD.height + 2 * MAP_BLEED.y) * resolution);
      if (!map) throw new Error('Unable to create village texture');
    }
    const map = scene.textures.get(key) as Phaser.Textures.CanvasTexture;
    map.context.setTransform(resolution, 0, 0, resolution, 0, 0);
    map.context.clearRect(0, 0, map.width / resolution, map.height / resolution);
    const night = phase === 'night';
    map.context.save();
    map.context.translate(MAP_BLEED.x, MAP_BLEED.y);
    map.context.lineCap = map.context.lineJoin = 'round';
    if (backdrop && scene.textures.exists(backdrop)) {
      const source = scene.textures.get(backdrop).getSourceImage() as HTMLImageElement;
      drawMapBackdrop(map.context, source, width, night && !nightSource);
      if (area === 'build') {
        const props = artKey('tea-build-frames');
        if (scene.textures.exists(props)) {
          const sheet = scene.textures.get(props).getSourceImage() as HTMLImageElement;
          const frameWidth = sheet.naturalWidth / 2;
          const frameHeight = sheet.naturalHeight;
          if (night) map.context.filter = 'brightness(.71) saturate(.82)';
          for (let index = Math.min(teahouses, TEA_SITES.length - 1); index >= 0; index--) {
            const [x, y, scale] = TEA_SITES[index];
            const width = 196 * scale;
            const height = width * frameHeight / frameWidth;
            map.context.drawImage(sheet, index < teahouses ? frameWidth : 0, 0, frameWidth, frameHeight,
              x - width / 2, y - height, width, height);
          }
          if (night) {
            map.context.filter = 'none';
            for (const [x, y, scale] of TEA_SITES.slice(0, teahouses)) {
              paintLanternPool(map.context, x + 6 * scale, y + 2 * scale, 47 * scale);
            }
          }
        } else {
          paintDistrictBuildings(map.context, area, !night, teahouses, true);
        }
      }
    } else {
      map.context.scale(width / WORLD.width, 1);
      paintCelLandscape(map.context, area, night);
      if (area === 'farm') paintCelFarm(map.context, night);
      else paintDistrictBuildings(map.context, area, !night, teahouses);
      if (opening) paintCelOpening(map.context, night);
    }
    map.context.restore();
    map.refresh();
    paintedMaps.set(key, paintStamp);
    return key;
  }

  function spiritTexture(scene: Phaser.Scene, mount: Mount, pose: number): string {
    const portrait = `meme-${mount}`;
    const sheet = `meme-${mount}-frames`;
    const hasPortrait = scene.textures.exists(portrait);
    const hasFrames = scene.textures.exists(sheet);
    const appearance = hasFrames ? `frames-${pose}` : hasPortrait ? 'portrait' : `fallback-${pose}`;
    const key = `spirit-${mount}-${appearance}`;
    if (scene.textures.exists(key)) return key;
    const texture = scene.textures.createCanvas(key, 110, 72)!;
    const context = texture.context;
    context.translate(52, 65);
    if (hasFrames) {
      const source = scene.textures.get(sheet).getSourceImage() as HTMLImageElement;
      const scale = 65 / MEME_FRAME.foot;
      const { width, height, foot } = MEME_FRAME;
      context.drawImage(source, pose * width, 0, width, height, -width * scale / 2, -foot * scale, width * scale, height * scale);
      texture.refresh();
      return key;
    }
    if (hasPortrait) {
      const source = scene.textures.get(portrait).getSourceImage() as HTMLImageElement;
      const scale = Math.min(106 / source.naturalWidth, 65 / source.naturalHeight);
      const width = source.naturalWidth * scale;
      const height = source.naturalHeight * scale;
      context.drawImage(source, -width / 2, -height, width, height);
      texture.refresh();
      return key;
    }
    const tones: Record<Mount, [string, string, string]> = {
      cow: ['#e7efc8', '#a9bd77', '#60724d'], penguin: ['#e5f4f4', '#739da8', '#344f61'],
      duck: ['#ead7a2', '#ba8a5c', '#6c5b4c'], dog: ['#c5dfbd', '#709d81', '#395c55'], cat: ['#e2cee2', '#aa8fad', '#586279'],
    };
    const [light, mid, dark] = tones[mount];
    const coat = context.createLinearGradient(-28, -52, 32, -2);
    coat.addColorStop(0, light);
    coat.addColorStop(.56, mid);
    coat.addColorStop(1, dark);
    const paint = (shape: string, fill: string | CanvasGradient, outline = '#364b42') => {
      const path = new Path2D(shape);
      context.fillStyle = fill;
      context.strokeStyle = outline;
      context.lineWidth = 1.4;
      context.fill(path);
      context.stroke(path);
    };
    const kick = pose === 0 ? 0 : pose === 1 ? 4 : -4;
    paint(`M-24-17l7 1 ${kick - 3} 14q-6 4-13 0Z M13-18l8 1 ${3 - kick} 14q-5 3-12 0Z`, dark);
    paint(`M-34-18Q-43-17-46 ${-30 - kick}Q-44-43-40-41Q-40-30-30-29Z`, coat);
    paint('M-37-13q-9-11 1-22 12-12 33-10 23-3 34 8 14 16 5 23-8 9-29 6-24 4-44-5Z', coat);
    paint('M-27-40q20-12 47-1L14-24q-22 5-44-3Z', '#b68a57', '#664f41');
    paint('M-23-39q18-8 40-2l-4 12q-19 5-38-2Z', '#496559', '#465449');
    paint('M-10-39l5-5 6 5-6 6Z', light);
    paint(`M-20-16l8 1 ${4 - kick} 15q-6 3-14 0Z M24-17l7 1 ${kick + 2} 14q-5 4-13 1Z`, mid);
    const ears = mount === 'cat' ? 'M21-44l-3-17 14 9 13-8-1 18' : mount === 'dog' ? 'M21-42q-9-14-4-17 7-2 13 9 11-10 15-4l-2 13' : 'M21-42q-6-14 1-17 7 0 12 11 9-10 14-7l-4 13';
    paint(`${ears}Q53-35 47-25q-13 9-27-1-6-6 1-16Z`, coat);
    paint('M36-32q10-4 15 1l-3 5q-8 3-12-2Z', light);
    context.fillStyle = '#313b35';
    context.fill(new Path2D('M37-37a1.8 2.2 0 1 0 .1 0M49-32a1.6 1.2 0 1 0 .1 0'));
    context.strokeStyle = '#fff1cc83';
    context.lineWidth = 1;
    context.stroke(new Path2D('M-32-27q3-5 9-6m4 17 7-1m38-25q5-3 9-2m-2 29 4-1'));
    texture.refresh();
    return key;
  }

  function lightTexture(scene: Phaser.Scene, key: string, color: string): string {
    if (scene.textures.exists(key)) return key;
    const texture = scene.textures.createCanvas(key, 256, 256)!;
    const { context } = texture;
    const light = context.createRadialGradient(128, 128, 0, 128, 128, 126);
    light.addColorStop(0, `#${color}f2`);
    light.addColorStop(.54, `#${color}65`);
    light.addColorStop(1, `#${color}00`);
    context.fillStyle = light;
    context.fillRect(0, 0, 256, 256);
    texture.refresh();
    return key;
  }

  function worldCropTexture(scene: Phaser.Scene, id: number, stage: PlotArt['stage'], shade = 0): string {
    const key = `crop-${id}-${stage}-${shade}`;
    if (!scene.textures.exists(key)) {
      const texture = scene.textures.createCanvas(key, 56, 56)!;
      const context = texture.context;
      paintWorldCrop(context, id, stage);
      if (shade) {
        context.save();
        context.globalCompositeOperation = 'source-atop';
        context.fillStyle = `rgb(37 62 92 / ${shade * .075})`;
        context.fillRect(0, 0, 56, 56);
        context.restore();
      }
      texture.refresh();
    }
    return key;
  }

  function farmBedTexture(scene: Phaser.Scene, index: number, watered: boolean, unlocked: boolean, night: boolean): string {
    const key = `soil-${index}-${watered}-${unlocked}-${night}`;
    if (!scene.textures.exists(key)) {
      const { rx, ry } = FARM_BEDS[index];
      const texture = scene.textures.createCanvas(key, 2 * rx + 42, 2 * ry + 40)!;
      const context = texture.context;
      context.translate(texture.width / 2, texture.height / 2);
      const sheet = artKey('farm-prop-frames');
      if (scene.textures.exists(sheet)) {
        const source = scene.textures.get(sheet).getSourceImage() as HTMLImageElement;
        const width = source.naturalWidth / 2;
        const height = source.naturalHeight / 2;
        if (night) context.filter = 'brightness(.61) saturate(.76)';
        context.drawImage(source, unlocked && watered ? width : 0, unlocked ? 0 : height, width, height,
          -rx - 5, -ry - 4, 2 * rx + 10, 2 * ry + 13);
        context.filter = 'none';
        if (!unlocked) paintCelBedLock(context, night);
      } else {
        paintCelBed(context, rx, ry, index, watered, unlocked, night);
      }
      texture.refresh();
    }
    return key;
  }

  function farmPropTexture(scene: Phaser.Scene, prop: Parameters<typeof paintCelFarmProp>[1], night: boolean): string {
    const key = `farm-${prop}-${night ? 'night' : 'day'}`;
    if (!scene.textures.exists(key)) {
      const texture = scene.textures.createCanvas(key, 144, 120)!;
      const context = texture.context;
      context.translate(72, 106);
      const sheet = artKey('farm-prop-frames');
      if (prop === 'scarecrow' && scene.textures.exists(sheet)) {
        const source = scene.textures.get(sheet).getSourceImage() as HTMLImageElement;
        const width = source.naturalWidth / 2;
        const height = source.naturalHeight / 2;
        if (night) context.filter = 'brightness(.61) saturate(.76)';
        context.drawImage(source, width, height, width, height, -54, -100, 108, 104);
      } else {
        paintCelFarmProp(context, prop, night);
      }
      texture.refresh();
    }
    return key;
  }

  function characterAtlas(scene: Phaser.Scene, resident?: number): string {
    const key = resident === undefined ? 'village-player' : `village-person-${resident}`;
    if (scene.textures.exists(key)) return key;
    const person = resident === undefined ? null : residents[residentIds[resident]];
    const poses: Pose[] = ['idle', 'blink', ...(person ? [] : ['ride', 'stretch'] as const),
      ...Array.from({ length: STEP_FRAMES }, (_, index) => index)];
    const atlas = scene.textures.createCanvas(key, CELL.width * poses.length, CELL.height * DIRECTIONS.length)!;
    const { context } = atlas;
    const art = (name: string) => scene.textures.exists(artKey(name))
      ? scene.textures.get(artKey(name)).getSourceImage() as HTMLImageElement : null;
    const sheet = art(person ? 'npc-frames' : 'hero-frames');
    const motion = person ? art('npc-motion-frames') : art('hero-action-frames');
    const playerWalk = person ? null : art('hero-walk-v2-frames');
    const coat = person ? { light: '#ffe0a7', base: person.coat, dark: '#625274' } : HERO_COAT;
    const walk = [1, 2, 3, 2, 1, 2, 3, 2];
    for (const [row, direction] of DIRECTIONS.entries()) {
      for (const [column, pose] of poses.entries()) {
        context.save();
        context.translate(column * CELL.width, row * CELL.height);
        if (sheet && resident === undefined) {
          if (motion && (pose === 'ride' || pose === 'stretch')) {
            drawCharacterCell(context, motion, pose === 'ride' ? 0 : 1, row);
          } else if (playerWalk && typeof pose === 'number') {
            drawCharacterCell(context, playerWalk, pose % 4, row);
          } else {
            const step = typeof pose === 'number' ? walk[pose] : pose === 'ride' || pose === 'stretch' ? 2 : 0;
            drawCharacterCell(context, sheet, step, row);
          }
        } else if (sheet && resident !== undefined) {
          if (motion && resident === 0) {
            drawCharacterCell(context, motion, pose === 'blink' ? 1 : 0, 0);
          } else if (motion && (resident === 2 || resident === 3) && typeof pose === 'number') {
            if (direction === 'right') {
              context.translate(CELL.width, 0);
              context.scale(-1, 1);
            }
            drawCharacterCell(context, motion, [0, 1, 2, 1][pose % 4], resident - 1);
          } else {
            drawCharacterCell(context, sheet, resident % 3, Math.floor(resident / 3));
          }
        } else {
          paintVillager(context, direction, pose, coat, person?.role ?? 'hero');
        }
        context.restore();
        atlas.add(villagerFrame(direction, pose), 0, column * CELL.width, row * CELL.height, CELL.width, CELL.height);
      }
    }
    atlas.refresh();
    return key;
  }

  const reducedMotion = options.reduceMotion;

  function createWeather(scene: Phaser.Scene): (time: number, night: number, area: Area) => void {
    const cloudKey = lightTexture(scene, 'weather-cloud', 'e5efe3');
    const clouds = [0, 1, 2].map((index) => scene.add.image(0, 0, cloudKey)
      .setScale(2.1 - index * .22, .28 - index * .034));
    const birds = scene.add.graphics();
    const leaves = scene.add.graphics();
    return (time, night, area) => {
      const still = reducedMotion();
      const seconds = still ? 0 : time / 1000;
      for (const [index, cloud] of clouds.entries()) {
        cloud.setPosition(((seconds * (15 - 3 * index) + index * 470 + 270) % (sceneWidth(area) + 620)) - 360, 73 + index * 52)
          .setAlpha(.38 - night * .18 - index * .04);
      }
      birds.clear().setVisible(!still && night < .97);
      leaves.clear().setVisible(!still);
      if (still) return;
      const flockX = ((seconds * 39 + 280) % (sceneWidth(area) + 70)) - 150;
      const flockY = 127 + Math.sin(seconds * .31) * 30;
      if (night < .97) {
        for (let index = 0; index < 5; index++) {
          const x = flockX - index * 19;
          const y = flockY + (index % 2 ? -2 : 11) + Math.sin(seconds * 2.1 + index) * 5;
          const wing = Math.sin(seconds * 8.1 + index * .85) * 4;
          birds.lineStyle(1.85, night > .5 ? 0x182b42 : 0x344e50, .76 - night * .48)
            .beginPath().moveTo(x - 7, y - wing).lineTo(x - 3, y - wing * .64 - 1)
            .lineTo(x, y).lineTo(x + 4, y - wing * .62 - 1).lineTo(x + 8, y - wing).strokePath();
        }
      }
      for (const [treeIndex, tree] of CANOPIES[area].entries()) {
        for (let index = 0; index < 4; index++) {
          const phase = (seconds * (9 + index * 2) / 100 + index * .24 + treeIndex * .16) % 1;
          const swing = Math.sin(phase * Math.PI * 6 + index) * (4 + phase * 14);
          const x = tree - 33 + index * 17 + phase * 118 + swing;
          const y = 260 + index * 12 + phase * 163;
          const opacity = Math.sin(phase * Math.PI) * (.83 - night * .37);
          const width = 2.1 + Math.abs(Math.sin(seconds * 3 + index)) * 2.5;
          const color = index % 2 ? 0xdb9e91 : 0xbbba81;
          leaves.fillStyle(color, opacity).fillTriangle(x - width, y - 1, x + width, y - 2, x + swing * .12, y + 3);
        }
      }
    };
  }

  function configureCamera(scene: Phaser.Scene, onResize?: () => void): void {
    const resize = ({ width, height }: Phaser.Structs.Size) => {
      if (!width || !height) return;
      const zoom = Math.max(width / WORLD.width, height / WORLD.height);
      scene.cameras.main.setSize(width, height).setZoom(zoom).centerOn(WORLD.width / 2, WORLD.height / 2);
      onResize?.();
    };
    resize(scene.scale.gameSize);
    scene.scale.on(Phaser.Scale.Events.RESIZE, resize);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, resize));
  }

  class OpeningScene extends Phaser.Scene {
    private weather!: ReturnType<typeof createWeather>;
    private sceneArt!: Phaser.GameObjects.Graphics;
    private dawn!: Phaser.GameObjects.Image;
    private arrivalArt?: Phaser.GameObjects.Image;
    private windowArt?: Phaser.GameObjects.Image;
    private windowSill?: Phaser.GameObjects.Image;
    private possum?: Phaser.GameObjects.Image;
    private kungfu?: Phaser.GameObjects.Image;
    private kungfuShadow?: Phaser.GameObjects.Ellipse;
    private beat = -1;
    private beatStarted = 0;

    constructor() { super('opening'); }

    preload(): void {
      queueArt(this, ['opening-day', 'story-window', 'story-arrival']);
      queueMemeArt(this, ['possum', 'possum-frames', 'kungfu', 'kungfu-leap', 'kungfu-frames']);
    }

    create(): void {
      this.add.image(-MAP_BLEED.x, -MAP_BLEED.y, mapTexture(this, 'night', 'farm', 0, true)).setOrigin(0);
      this.dawn = this.add.image(-MAP_BLEED.x, -MAP_BLEED.y, mapTexture(this, 'day', 'farm', 0, true)).setOrigin(0).setAlpha(0);
      this.weather = createWeather(this);
      const arrivalKey = artKey('story-arrival');
      this.arrivalArt = this.textures.exists(arrivalKey)
        ? this.add.image(WORLD.width / 2, WORLD.height / 2, arrivalKey)
        : undefined;
      const windowKey = artKey('story-window');
      this.windowArt = this.textures.exists(windowKey) ? this.add.image(640, 289, windowKey) : undefined;
      if (this.windowArt) this.windowArt.setScale(390 / this.windowArt.width);
      if (this.textures.exists('meme-possum-frames')) {
        this.possum = this.add.image(601, 408, 'meme-possum-frames', 0)
          .setOrigin(.5, MEME_FRAME.foot / MEME_FRAME.height).setScale(1.04).setVisible(false);
      } else if (this.textures.exists('meme-possum')) {
        this.possum = this.add.image(601, 408, 'meme-possum').setOrigin(.5, 1).setVisible(false);
        this.possum.setScale(218 / this.possum.height);
      }
      const window = this.windowArt;
      if (window && this.possum) {
        const sillTop = Math.floor(window.height * .8);
        this.windowSill = this.add.image(window.x, window.y, windowKey).setScale(window.scale)
          .setCrop(0, sillTop, window.width, window.height - sillTop).setVisible(false);
      }
      const kungfuSheet = this.textures.exists('meme-kungfu-frames');
      if (kungfuSheet || this.textures.exists('meme-kungfu')) {
        this.kungfuShadow = this.add.ellipse(0, 0, 112, 16, 0x415529, .29).setVisible(false);
        this.kungfu = this.add.image(0, 0, kungfuSheet ? 'meme-kungfu-frames' : 'meme-kungfu', kungfuSheet ? 2 : undefined)
          .setOrigin(.5, kungfuSheet ? MEME_FRAME.foot / MEME_FRAME.height : 1).setVisible(false);
      }
      this.sceneArt = this.add.graphics();
      this.beat = -1;
      configureCamera(this);
      options.onSceneReady(false);
    }

    update(time: number): void {
      if (!this.sceneArt) return;
      const beat = options.openingBeat();
      if (beat !== this.beat) {
        this.beat = beat;
        this.beatStarted = time;
      }
      const elapsed = time - this.beatStarted;
      const still = reducedMotion();
      const dawn = beat === 2 ? still ? .98 : Math.min(.98, elapsed / 540) : 0;
      this.dawn.setAlpha(beat === 0 && !this.possum ? .24 : dawn);
      this.weather(time, beat === 2 ? .3 : .8, 'farm');
      const art = this.sceneArt.clear();
      this.arrivalArt?.setVisible(beat === 0 && !this.possum);
      this.windowArt?.setVisible(beat === 1 || (beat === 0 && (!this.arrivalArt || !!this.possum)));
      this.possum?.setVisible(beat < 2);
      this.windowSill?.setVisible(beat < 2);
      this.kungfu?.setVisible(beat === 2);
      this.kungfuShadow?.setVisible(beat === 2);
      if (beat === 0 && this.arrivalArt && !this.possum) return;
      const x = 640;
      const y = 300;
      if (beat === 1) {
        const sealed = still ? 1 : Math.min(1, elapsed / 530);
        art.fillStyle(0x0c202d, .9 * sealed).fillRect(-600, -400, 2480, 1520);
        art.lineStyle(2, 0xa9d8c0, .6 - .45 * sealed).strokeCircle(x, y, 61 - 43 * sealed);
        art.fillStyle(0xf8dda5, .85).fillCircle(x, y, 5);
        return;
      }
      if (!this.windowArt && !this.possum && !this.kungfu) {
        art.fillStyle(0x162d37, .9).fillRoundedRect(x - 179, y - 145, 358, 275, 12)
          .fillStyle(beat === 0 ? 0x35525d : 0x8fac9b).fillRoundedRect(x - 159, y - 127, 318, 225, 8)
          .fillStyle(0xbc986d).fillRoundedRect(x - 210, y + 95, 420, 20, 4)
          .lineStyle(9, 0x4c4b45).lineBetween(x, y - 126, x, y + 96).lineBetween(x - 157, y - 30, x + 157, y - 30);
        art.fillStyle(0xffe8b7, .82).fillCircle(x + 95, y - 85, beat === 0 ? 19 : 26);
      }
      if (beat === 0) {
        const breath = still ? 0 : (elapsed % 3600) / 3600;
        if (this.possum) {
          const sheet = this.possum.texture.key === 'meme-possum-frames';
          const rest = still ? 0 : elapsed % 7200;
          const frame = still ? 0 : rest < 1200 ? 0 : rest < 2400 ? 1 : rest < 3600 ? 2 : rest < 4800 ? 3 : rest < 6000 ? 2 : 1;
          if (sheet && Number(this.possum.frame.name) !== frame) this.possum.setFrame(frame);
          if (sheet && !still) {
            this.possum.setPosition(601 + Math.sin(elapsed / 860) * 3, 408 + Math.sin(elapsed / 620) * 1.4);
            this.possum.setRotation(Math.sin(elapsed / 1100) * .008);
          }
          if (!still && frame === 2) art.fillStyle(0xe9eee1, Math.max(0, .74 - breath * 2.1))
            .fillEllipse(601 + breath * 26, 300 - breath * 34, 10 + breath * 26, 5 + breath * 14);
          return;
        }
        art.fillStyle(0xe9eee1, Math.max(0, .58 - breath)).fillEllipse(x - 91 - breath * 96, y + 20 - breath * 50, 24 + breath * 51, 9 + breath * 21);
        art.lineStyle(2, 0xe3c28a, .65).strokeCircle(x + 14, y + 24, 23);
        art.fillStyle(0xf3d89f).fillTriangle(x + 14, y + 9, x + 27, y + 24, x + 1, y + 24)
          .fillTriangle(x + 1, y + 24, x + 27, y + 24, x + 14, y + 39);
        return;
      }
      const leap = still ? 1 : Math.min(1, elapsed / 1400);
      const travel = leap < .2 ? leap * 2 : leap < .8 ? .4 + (leap - .2) * .5 : .7 + (leap - .8) * 1.5;
      const tokenX = x + 126 - 216 * travel;
      const tokenY = y + 69 - Math.sin(travel * Math.PI) * 118;
      const settle = still ? 0 : Math.max(0, 1 - (elapsed - 1400) / 390);
      if (leap < 1) {
        for (let line = 0; line < 3; line++) {
          art.lineStyle(3 - line * .6, 0xf9e7b8, .63 - line * .16)
            .lineBetween(tokenX + 27 + line * 14, tokenY + line * 10 - 8, tokenX + 78 + line * 20, tokenY + line * 10 - 14);
        }
      } else {
        art.lineStyle(2, 0xeed1a0, .36 + settle * .28).strokeEllipse(tokenX, tokenY + 24, 54 + (1 - settle) * 17, 13);
      }
      if (this.kungfu) {
        if (this.kungfu.texture.key === 'meme-kungfu-frames') {
          const rest = still ? 0 : Math.max(0, elapsed - 1400) % 5400;
          const frame = leap < .13 ? 0 : leap < .86 ? 1 : leap < 1 ? 2
            : still || rest < 700 ? 2 : rest < 1700 ? 3 : rest < 2900 ? 4 : rest < 4100 ? 5 : 4;
          if (Number(this.kungfu.frame.name) !== frame) this.kungfu.setFrame(frame);
          this.kungfu.setScale(.76);
        } else {
          const pose = leap < 1 && this.textures.exists('meme-kungfu-leap') ? 'meme-kungfu-leap' : 'meme-kungfu';
          if (this.kungfu.texture.key !== pose) this.kungfu.setTexture(pose);
          this.kungfu.setScale(160 / this.kungfu.height);
        }
        this.kungfu.setPosition(tokenX, tokenY + 20);
        const lift = Math.sin(travel * Math.PI);
        this.kungfuShadow?.setPosition(tokenX - 12, y + 89).setScale(1 - lift * .4).setAlpha(.29 - lift * .19);
        return;
      }
      const size = 16 + (leap === 1 ? settle * 4 : 0);
      art.fillStyle(0xf5cf84).fillTriangle(tokenX, tokenY - size, tokenX + size, tokenY, tokenX - size, tokenY)
        .fillTriangle(tokenX - size, tokenY, tokenX + size, tokenY, tokenX, tokenY + size);
      art.lineStyle(2, 0xfff4cc, .78).strokeCircle(tokenX, tokenY, size + 7);
    }
  }

  class VillageScene extends Phaser.Scene {
    private readonly heldKeys = new Set<string>();
    private target: { position: Position; remaining: Position[]; entrance?: Entrance } | null = null;
    private nearby: Entrance | null = null;
    private targetMarker!: Phaser.GameObjects.Graphics;
    private entranceRing!: Phaser.GameObjects.Graphics;
    private player!: Phaser.GameObjects.Container;
    private figure!: Phaser.GameObjects.Image;
    private mountArt!: Phaser.GameObjects.Image;
    private seedBag!: Phaser.GameObjects.Image;
    private clueStone!: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics;
    private clueLight!: Phaser.GameObjects.Graphics;
    private sectGate?: Phaser.GameObjects.Image;
    private farmBeds!: { day: Phaser.GameObjects.Image; night: Phaser.GameObjects.Image; plants: Phaser.GameObjects.Image[]; effects: Phaser.GameObjects.Graphics }[];
    private farmProps!: { day: Phaser.GameObjects.Image; night: Phaser.GameObjects.Image; kind: Parameters<typeof farmPropTexture>[1] }[];
    private people: ReturnType<VillageScene['createPeople']> = [];
    private spirits: ReturnType<VillageScene['createSpirits']> = [];
    private sceneAction: { action: SceneAction; at: number; area: Area; art: Phaser.GameObjects.Container } | null = null;
    private rumorProp: { area: Area; art: Phaser.GameObjects.Container; action: RumorAction | null; mount?: Mount; at: number; x: number; y: number } | null = null;
    private shadow!: Phaser.GameObjects.Ellipse;
    private plotStates: (PlotArt | null)[] = [];
    private dayMap!: Phaser.GameObjects.Image;
    private nightMap!: Phaser.GameObjects.Image;
    private horizonLight!: Phaser.GameObjects.Image;
    private mist!: Phaser.GameObjects.Image[];
    private weather!: ReturnType<typeof createWeather>;
    private waterGlints!: Phaser.GameObjects.Graphics;
    private fireflies!: Phaser.GameObjects.Graphics;
    private backgroundKey = '';
    private lastClockUpdate = 0;
    private nextFootfall = 0;
    private visibleCrops = '';
    private drillCaption!: Phaser.GameObjects.Text;
    private idleSince = 0;
    private activeMount: Mount | null = null;
    private isMoving = false;
    private direction: Direction = 'down';
    private gaitDistance = 0;

    constructor() { super('village'); }

    private followPlayer(position: Position, refresh = false): void {
      const camera = this.cameras.main;
      const area = options.area();
      const market = area === 'market';
      const zoom = Math.max(camera.width / (market ? 960 : WORLD.width), camera.height / WORLD.height);
      const zoomChanged = camera.zoom !== zoom;
      if (zoomChanged) camera.setZoom(zoom);
      const halfWidth = camera.width / (2 * zoom);
      const halfHeight = camera.height / (2 * zoom);
      const centerX = Phaser.Math.Clamp(position.x - (market ? 180 : 0), halfWidth, sceneWidth(area) - halfWidth);
      const centerY = Phaser.Math.Clamp(position.y, halfHeight, WORLD.height - halfHeight);
      if (!refresh && !zoomChanged && camera.midPoint.x === centerX && camera.midPoint.y === centerY) return;
      camera.centerOn(centerX, centerY);
      options.onViewportChange(camera.width, camera.height, centerX, centerY, camera.zoom);
    }

    preload(): void {
      queueArt(this, villageArt);
      queueAreaArt(this, options.area());
    }

    prepareArea(area: Area, onReady: () => void): void {
      queueAreaArt(this, area);
      if (!this.load.list.size && !this.load.isLoading()) return;
      this.load.once(Phaser.Loader.Events.COMPLETE, () => {
        for (const phase of ['day', 'night']) {
          paintedMaps.delete(`wu-village-${area}-${phase}`);
          landscapes.delete(`${area}-${phase}`);
        }
        if (options.area() === area && this.scene.isActive()) {
          this.backgroundKey = '';
          this.visibleCrops = '';
          if (area === 'build') this.drawLandmarks();
          this.refreshStory();
        }
        onReady();
      });
      if (!this.load.isLoading()) this.load.start();
    }

    create(): void {
      configureCamera(this, () => this.followPlayer(options.position(), true));
      this.dayMap = this.add.image(-MAP_BLEED.x, -MAP_BLEED.y, '__DEFAULT').setOrigin(0).setScale(1 / MAP_RESOLUTION);
      this.nightMap = this.add.image(-MAP_BLEED.x, -MAP_BLEED.y, '__DEFAULT').setOrigin(0).setScale(1 / MAP_RESOLUTION);
      this.horizonLight = this.add.image(640, 145, lightTexture(this, 'atmosphere-sky', 'ffc07b')).setScale(4.6, 2.2);
      const mistKey = lightTexture(this, 'atmosphere-mist', 'e5f5e9');
      this.mist = [
        this.add.image(0, 201, mistKey).setScale(2.8, .24),
        this.add.image(0, 247, mistKey).setScale(3.7, .21),
        this.add.image(0, 113, mistKey).setScale(2.2, .18),
      ];
      this.waterGlints = this.add.graphics();
      this.fireflies = this.add.graphics();
      this.weather = createWeather(this);
      this.backgroundKey = '';
      this.lastClockUpdate = 0;
      this.nextFootfall = 0;
      this.createFarmBeds();
      this.visibleCrops = '';
      this.idleSince = this.time.now;
      this.drawLandmarks();
      this.people = this.createPeople();
      this.spirits = this.createSpirits();
      this.sceneAction = null;
      this.rumorProp = null;
      options.onRumorLandmarkProp(null);
      this.targetMarker = this.add.graphics().setDepth(8)
        .fillStyle(0xf0dab2, .24).fillEllipse(0, 0, 36, 15)
        .lineStyle(2, 0x203c44, .8).strokeEllipse(0, 0, 36, 15)
        .lineStyle(1.5, 0xffe7b5, .95).strokeEllipse(0, 0, 24, 10).setVisible(false);
      this.entranceRing = this.add.graphics().setDepth(9)
        .fillStyle(0x354d3c, .21).fillEllipse(0, 0, 42, 17)
        .lineStyle(1.4, 0xf5dfa5, .82).strokeEllipse(0, 0, 42, 17).setVisible(false);
      const saved = options.position();
      const start = this.nearestWalkable(this.limitPosition(saved.x, saved.y));
      if (start.x !== saved.x || start.y !== saved.y) {
        options.move(start);
        options.stop();
      }
      this.shadow = this.add.ellipse(1, -1, 31, 11, 0x192f2d, .46);
      this.direction = 'down';
      this.gaitDistance = 0;
      this.isMoving = false;
      this.figure = this.add.image(0, 0, characterAtlas(this), villagerFrame(this.direction, 'idle'));
      this.drawPlayer('idle');
      this.mountArt = this.add.image(0, 0, '__DEFAULT').setOrigin(52 / 110, 65 / 72).setVisible(false);
      this.seedBag = this.add.image(22, -18, '__DEFAULT').setOrigin(.5, .72).setVisible(false);
      this.player = this.add.container(start.x, start.y, [this.shadow, this.mountArt, this.figure, this.seedBag]).setDepth(start.y);
      this.followPlayer(start);
      this.drillCaption = this.add.text(0, 0, '严格的训练几乎要了我的命', {
        fontFamily: 'Microsoft YaHei UI, sans-serif', fontSize: '17px', color: '#f8ecd2',
        backgroundColor: '#152e39', padding: { x: 9, y: 5 },
      }).setOrigin(.5, 1).setDepth(800).setVisible(false);
      this.activeMount = null;
      this.input.on('pointerup', this.onPointer);
      window.addEventListener('keydown', this.onKeyDown);
      window.addEventListener('keyup', this.onKeyUp);
      window.addEventListener('blur', this.stopMovement);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        this.stopMovement();
        this.nearby = null;
        this.input.off('pointerup', this.onPointer);
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('blur', this.stopMovement);
      });
      options.onSceneReady(true);
      this.refreshStory();
    }

    refreshStory(): void {
      const mount = options.mount();
      if (mount !== this.activeMount) {
        this.activeMount = mount;
        if (mount) {
          this.mountArt.setTexture(spiritTexture(this, mount, 0));
          this.mountArt.setScale(MOUNTS[mount].width / this.mountArt.width);
        }
        this.mountArt.setVisible(mount !== null);
        this.animateRide(this.time.now);
      }
      this.figure.scaleX = this.figure.scaleY * (options.graceful() ? .85 : 1);
      this.refreshBackground();
      this.refreshCrop();
      const area = options.area();
      const bagKey = artKey('seed-delivery-bag');
      const carrying = area === 'farm' && options.carryingSeeds() && this.textures.exists(bagKey);
      if (carrying) this.seedBag.setTexture(bagKey).setDisplaySize(29, 29).setY(mount ? -38 : -18);
      this.seedBag.setVisible(carrying);
      for (const person of this.people) person.group.setVisible(person.area === area);
      for (const spirit of this.spirits) spirit.group.setVisible(area === 'ranch' && options.ownedMount(spirit.mount) && spirit.mount !== mount);
      const atConstruction = area === 'build';
      if (atConstruction && ((!this.sectGate && this.textures.exists(artKey('sect-gate')))
        || (this.clueStone instanceof Phaser.GameObjects.Graphics && this.textures.exists(artKey('relic'))))) this.drawLandmarks();
      const showGate = atConstruction && options.sectRaised() && this.sectGate !== undefined;
      this.sectGate?.setVisible(showGate);
      this.clueStone.setVisible(atConstruction && !showGate);
      this.clueLight.setVisible(atConstruction && !showGate && options.entranceAvailable('clue'));
      this.updateNearby(this.player);
    }

    refreshArea(): void {
      this.stopMovement();
      const position = options.position();
      const { x, y } = this.nearestWalkable(this.limitPosition(position.x, position.y));
      if (x !== position.x || y !== position.y) {
        options.move({ x, y });
        options.stop();
      }
      this.direction = 'down';
      this.player.setPosition(x, y).setDepth(y);
      this.followPlayer({ x, y });
      this.animateRide(this.time.now);
      this.refreshStory();
    }

    private refreshBackground(): void {
      const area = options.area();
      const teahouses = area === 'build' ? Math.min(6, options.teahouses()) : 0;
      const key = `${area}-${teahouses}-${area === 'farm' ? options.farmSeason() : ''}`;
      if (this.backgroundKey === key) return;
      this.backgroundKey = key;
      const scale = area === 'farm' ? 1 : 1 / MAP_RESOLUTION;
      this.dayMap.setTexture(mapTexture(this, 'day', area, teahouses)).setScale(scale);
      this.nightMap.setTexture(mapTexture(this, 'night', area, teahouses)).setScale(scale);
      this.updateDaylight(this.time.now, true);
    }

    private updateDaylight(time: number, updateHud = false): void {
      const now = Date.now();
      const elapsed = Math.max(0, now - (options.clockStartedAt() ?? now));
      const hour = (6 + elapsed / DAY_DURATION_MS * 24) % 24;
      const twilight = hour < 7 ? (7 - hour) / 2 : (hour - 17) / 2;
      const blend = Phaser.Math.Clamp(twilight, 0, 1);
      const night = blend * blend * (3 - 2 * blend);
      this.dayMap.setVisible(night < 1);
      this.nightMap.setVisible(night > 0).setAlpha(night);
      this.animateAtmosphere(hour, night, time);
      this.weather(time, night, options.area());
      this.animateFarm(time, night);
      this.animateAction(time);
      this.animateRumor(time);
      this.animateResidents(time, night);
      if (!updateHud) return;
      const period = hour < 5 || hour >= 19 ? '夜间' : hour < 7 ? '清晨' : hour < 17 ? '白昼' : '黄昏';
      const clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor(hour % 1 * 12) * 5).padStart(2, '0')}`;
      options.onClock(period, clock, night);
      this.refreshCrop();
    }

    private animateAtmosphere(hour: number, night: number, time: number): void {
      const seconds = reducedMotion() ? 0 : time / 1000;
      const dawn = Math.exp(-(((hour - 6) / .95) ** 2));
      const dusk = Math.exp(-(((hour - 17.8) / 1.12) ** 2));
      this.horizonLight.setPosition(dawn > dusk ? 300 : 975, 141).setAlpha(.27 * Math.max(dawn, dusk));
      for (const [index, layer] of this.mist.entries()) {
        layer.x = ((index * 570 + 290 + seconds * (11 + 3 * index)) % 2060) - 390;
        layer.alpha = (.14 + .13 * dawn - .08 * night) * (1 + index * .11);
      }
      const water = this.waterGlints.clear();
      for (let index = 0; index < 8; index++) {
        const pulse = .5 + .5 * Math.sin(seconds * (1.35 + index * .08) + index * 2.1);
        const x = 80 + index * 161 + Math.sin(seconds * .45 + index) * 19;
        const y = 671 + (index * 19) % 62;
        water.fillStyle(night > .5 ? 0xaacdca : 0xffe9ba, (.025 + pulse * .13) * (1 - night * .46))
          .fillEllipse(x, y, 14 + pulse * 43, 1 + pulse * 1.4);
      }
      this.fireflies.clear();
      if (night < .18) return;
      for (let index = 0; index < 12; index++) {
        const pulse = Math.max(0, Math.sin(seconds * (1.35 + index * .06) + index * 1.85));
        const glow = pulse * night;
        if (glow < .12) continue;
        const x = 42 + index * 104 + Math.sin(seconds * .65 + index) * 25;
        const y = 600 + (index * 17) % 45 + Math.cos(seconds * .95 + index) * 12;
        this.fireflies.fillStyle(0xd5e69a, glow * .19).fillCircle(x, y, 5.5)
          .fillStyle(0xffe4a0, glow * .85).fillCircle(x, y, 1.75);
      }
    }

    private createFarmBeds(): void {
      this.farmBeds = FARM_BEDS.map(({ x, y, rx }, index) => ({
        day: this.add.image(x, y, '__DEFAULT').setDepth(3).setVisible(false),
        night: this.add.image(x, y, '__DEFAULT').setDepth(4).setVisible(false),
        effects: this.add.graphics().setDepth(y + 22),
        plants: [-.52, -.15, .22, .55, -.68, -.23, .24, .67].map((offset, plantIndex) => {
          const base = y + (plantIndex < 4 ? -11 + plantIndex % 2 * 2 : 13 + plantIndex % 2 * 2);
          return this.add.image(x + rx * offset + Math.sin(index * 3 + plantIndex) * 3, base, '__DEFAULT')
            .setOrigin(.5, .88).setDepth(base).setVisible(false);
        }),
      }));
      const objects = [
        { kind: 'well', x: 655, y: 430 }, { kind: 'scarecrow', x: 309, y: 346 },
        { kind: 'farmFence', x: 184, y: 559 }, { kind: 'farmFence', x: 396, y: 565 },
      ] as const;
      this.farmProps = objects.map(({ kind, x, y }) => ({
        kind,
        day: this.add.image(x, y, farmPropTexture(this, kind, false)).setOrigin(.5, 106 / 120).setDepth(y).setVisible(false),
        night: this.add.image(x, y, farmPropTexture(this, kind, true)).setOrigin(.5, 106 / 120).setDepth(y + .01).setVisible(false),
      }));
    }

    private refreshCrop(): void {
      const farm = options.area() === 'farm';
      const plots = farm ? options.cropPlots() : [];
      const fence = farm && options.farmFence();
      const key = JSON.stringify([farm, fence, plots]);
      if (this.visibleCrops === key) return;
      this.visibleCrops = key;
      this.plotStates = plots;
      for (const [index, bed] of this.farmBeds.entries()) {
        bed.effects.clear();
        const plot = plots[index];
        const unlocked = index < plots.length;
        for (const [image, night] of [[bed.day, false], [bed.night, true]] as const) {
          image.setVisible(farm);
          if (farm) image.setTexture(farmBedTexture(this, index, Boolean(plot?.watered), unlocked, night));
        }
        for (const [plantIndex, image] of bed.plants.entries()) {
          image.setVisible(Boolean(plot));
          if (!plot) continue;
          const perspective = 1.02 + Math.floor(index / 2) * .08;
          image.setTexture(worldCropTexture(this, plot.id, plot.stage))
            .setScale((plantIndex < 4 ? .79 : .94) * perspective * (.86 + (plantIndex * 3 % 5) / 22));
        }
      }
      const backdropHasWell = hasFarmBackdrop(this);
      for (const prop of this.farmProps) {
        const visible = farm && (prop.kind !== 'farmFence' || fence) && (prop.kind !== 'well' || !backdropHasWell);
        prop.day.setVisible(visible);
        prop.night.setVisible(visible);
      }
    }

    private animateFarm(time: number, night: number): void {
      if (options.area() !== 'farm') return;
      const still = reducedMotion();
      for (const prop of this.farmProps) prop.night.setAlpha(night);
      const lightBand = Math.round(night * 6);
      for (const [index, bed] of this.farmBeds.entries()) {
        const effects = bed.effects.clear();
        bed.night.setAlpha(night);
        const plot = this.plotStates[index];
        if (!plot) continue;
        const { x, y, rx } = FARM_BEDS[index];
        const mature = plot.stage === 'mature';
        const texture = worldCropTexture(this, plot.id, plot.stage, lightBand);
        for (const [plantIndex, image] of bed.plants.entries()) {
          const sway = still || plot.stage === 'sown' ? 0 : Math.sin(time / (mature ? 440 : 565) + index * 1.8 + plantIndex * .83);
          if (image.texture.key !== texture) image.setTexture(texture);
          image.setAngle(sway * (mature ? 3.6 : 1.3));
        }
        if (plot.fertilized) {
          for (let pellet = 0; pellet < 7; pellet++) effects.fillStyle(0xefd396, .83).fillEllipse(x - 52 + pellet * 18, y + 17 + pellet % 3 * 2, 3.2, 1.8);
        }
        if (plot.trouble === 'weed') {
          for (const offset of [-.72, .8]) {
            const px = x + rx * offset;
            const base = y + 17;
            effects.fillStyle(0x3c6038, .8).fillEllipse(px, base + 1, 14, 5)
              .lineStyle(2, 0x729447).lineBetween(px, base, px - 6, base - 13).lineBetween(px, base, px + 1, base - 18)
              .lineBetween(px, base, px + 7, base - 11).fillStyle(0xb1ad50, .87).fillEllipse(px - 5, base - 11, 4, 7);
          }
        } else if (plot.trouble === 'pest') {
          const bugX = x + rx * .72 + (still ? 0 : Math.sin(time / 530) * 7);
          const bugY = y + 13;
          effects.lineStyle(1.4, 0x4a3025).lineBetween(bugX - 6, bugY + 2, bugX + 7, bugY - 2)
            .lineBetween(bugX - 6, bugY - 3, bugX + 7, bugY + 3)
            .fillStyle(0x322e2a).fillEllipse(bugX, bugY, 10, 10).fillCircle(bugX + 5, bugY - 2, 2.8)
            .fillStyle(0xc5673c).fillEllipse(bugX - 1, bugY, 7, 8).fillStyle(0xffcf87).fillCircle(bugX - 2, bugY - 2, 1.3);
        }
        if (mature) {
          for (let mote = 0; mote < 3; mote++) {
            const phase = still ? .43 : (time / 2100 + .33 * mote + .12 * index) % 1;
            const px = x + (mote - 1) * rx * .61 + 4 * Math.sin(phase * Math.PI);
            const py = y - 14 - phase * (16 + 9 * mote);
            const alpha = .85 * Math.sin(phase * Math.PI);
            effects.fillStyle(0xffd186, alpha * .22).fillCircle(px, py, 7)
              .lineStyle(1.3, 0xffe7a0, alpha).lineBetween(px - 3.5, py, px + 3.5, py).lineBetween(px, py - 4, px, py + 4);
          }
        }
      }
    }

    showPlotEffect(index: number, effect: PlotEffect): void {
      if (options.area() !== 'farm' || reducedMotion()) return;
      const { x, y } = FARM_BEDS[index];
      const art = this.add.container(x, y).setDepth(552);
      const marks = this.add.graphics();
      art.add(marks);
      const color = { sow: 0xd2a268, water: 0xa4e6e6, fertilizer: 0xf8d28b, weed: 0xa6d078, pest: 0xd8eb9b }[effect];
      for (let dot = 0; dot < 9; dot++) {
        marks.fillStyle(color, .9).fillEllipse(-49 + dot * 12, -9 + (dot * 13) % 20, 4, effect === 'water' ? 7 : 4);
      }
      const splash = effect === 'water' ? this.cueImage('water-splash', 0, -3, 74) : null;
      const earth = effect === 'sow' ? this.cueImage('earth-puff', 0, 3, 79) : null;
      const seeds = effect === 'sow' ? this.cueImage('sow-seeds', 2, -43, 52) : null;
      for (const part of [splash, earth, seeds]) if (part) art.add(part);
      this.tweens.addCounter({
        from: 0, to: 1, duration: 620,
        onUpdate: (tween) => {
          if (reducedMotion() || options.area() !== 'farm') {
            tween.stop();
            art.destroy();
            return;
          }
          const phase = tween.getValue() ?? 0;
          const fade = 1 - Phaser.Math.Clamp((phase - .42) / .58, 0, 1);
          marks.setY((effect === 'water' ? 9 : -12) * phase).setAlpha(fade);
          if (splash) splash.setDisplaySize(53 + phase * 33, (53 + phase * 33) * splash.height / splash.width).setAlpha(fade);
          earth?.setAlpha(Math.min(1, phase * 4) * fade);
          seeds?.setY(-43 + 45 * Math.min(1, phase * 2.6)).setAngle(phase * 29 - 14)
            .setAlpha(1 - Phaser.Math.Clamp((phase - .27) * 3.7, 0, 1));
        },
        onComplete: () => art.destroy(),
      });
    }

    private cueImage(effect: string, x: number, y: number, width: number): Phaser.GameObjects.Image | null {
      const key = artKey(effect);
      if (!this.textures.exists(key)) return null;
      const sprite = this.add.image(x, y, key);
      return sprite.setScale(width / sprite.width);
    }

    private createPeople() {
      return residentIds.map((id, index) => {
        const { x, y, area, role } = residents[id];
        const shade = this.add.ellipse(2, -1, 35, 10, 0x243e36, .4);
        const image = this.add.image(0, 0, characterAtlas(this, index), villagerFrame('down', 'idle'))
          .setOrigin(.5, CELL.foot / CELL.height).setScale(role === 'dealer' ? .82 : .73);
        const group = this.add.container(x, y, [shade, image]).setDepth(y).setVisible(false);
        return { id, group, image, x: Number(x), y: Number(y), area, role };
      });
    }

    private createSpirits() {
      return ranchMounts.map(({ mount, x, y, frequency }) => {
        const shadow = this.add.ellipse(0, 0, 65, 14, 0x31463c, .38);
        const image = this.add.image(0, 0, spiritTexture(this, mount, 0)).setOrigin(52 / 110, 65 / 72).setScale(.74);
        const group = this.add.container(x, y, [shadow, image]).setDepth(y).setVisible(false);
        return { group, image, shadow, mount, x, y, frequency };
      });
    }

    private animateResidents(time: number, night: number): void {
      const still = reducedMotion();
      const market = options.area() === 'market';
      const sale = this.sceneAction?.action.kind === 'sale' ? Math.min(1, (time - this.sceneAction.at) / 1370) : null;
      for (const [index, person] of this.people.entries()) {
        if (!person.group.visible) continue;
        const cycle = still ? 0 : (time + index * 937) % 9800;
        const visit = index === 2 && sale !== null && !still ? Math.sin(sale * Math.PI) : 0;
        const roaming = person.role === 'buyer' && cycle > 6500 ? (cycle - 6500) / 3300 : 0;
        const offset = visit > 0 ? -visit * 103 : Math.sin(roaming * Math.PI) * 34;
        const facing = visit > 0 ? sale! < .5 ? 'left' : 'right' : roaming > .5 ? 'left' : 'right';
        const frame = offset ? villagerFrame(facing, Math.floor(time / 105) % STEP_FRAMES)
          : villagerFrame('down', cycle > 5150 && cycle < 5290 ? 'blink' : 'idle');
        const addressed = this.target?.entrance === person.id;
        const pose = addressed ? villagerFrame('down', 'idle') : frame;
        if (person.image.frame.name !== pose) person.image.setFrame(pose);
        if (!addressed && person.group.x !== person.x + offset) {
          person.group.setX(person.x + offset);
          options.onResidentMove(person.id, person.group.x);
        }
        person.image.setAlpha(1 - night * (market ? .07 : .16));
      }
      for (const spirit of this.spirits) {
        if (!spirit.group.visible) continue;
        const interaction = this.sceneAction?.action;
        const responding = interaction?.kind === 'ranch' && interaction.cue !== 'mount' && interaction.mount === spirit.mount;
        const rumor = this.rumorProp;
        const joinedRumor = rumor?.mount === spirit.mount && rumor.action;
        const respondingAt = (joinedRumor ? rumor.at : undefined) ?? (responding ? this.sceneAction?.at : undefined);
        const greeting = respondingAt !== undefined && time - respondingAt < 1050;
        const phase = still ? 0 : time / spirit.frequency;
        const hasFrames = this.textures.exists(`meme-${spirit.mount}-frames`);
        const actionAge = greeting ? time - respondingAt : time % (spirit.frequency * 5);
        const gait = still ? 0 : hasFrames ? actionAge < 220 ? 1 : actionAge < 440 ? 2 : 0
          : Math.floor(phase * (greeting ? 5 : 1.15)) % 3;
        const wander = still ? 0 : Math.sin(phase / 3) * (spirit.mount === 'dog' ? 26 : 15);
        const rise = greeting && !still ? Math.abs(Math.sin(actionAge / 145)) * Math.max(0, 8 - actionAge / 140)
          : Math.abs(Math.sin(phase)) * 2.2;
        spirit.group.setX(spirit.x + wander);
        const texture = spiritTexture(this, spirit.mount, gait);
        if (texture !== spirit.image.texture.key) spirit.image.setTexture(texture);
        const keepProps = spirit.mount === 'dog' && this.textures.exists('meme-dog');
        spirit.image.setY(-rise).setFlipX(!keepProps && !still && Math.cos(phase / 3) < 0).setAlpha(1 - night * .22);
        spirit.shadow.setScale(1 - rise / 65, 1 - rise / 60);
      }
    }

    showAction(action: SceneAction): void {
      this.sceneAction?.art.destroy();
      this.sceneAction = null;
      if (reducedMotion()) return;
      const area = options.area();
      const bed = action.kind === 'harvest' ? FARM_BEDS[action.plot] : null;
      const pen = action.kind === 'ranch' ? ranchMounts.find((entry) => entry.mount === action.mount)! : null;
      const site = action.kind === 'build' ? [[340, 397], [583, 383], [799, 358], [170, 350], [478, 315], [674, 305]][action.count - 1] : null;
      const riding = action.kind === 'ranch' && action.cue === 'mount';
      const rider = action.kind === 'ranch' && (riding || options.mount() === action.mount) ? options.position() : null;
      const x = rider?.x ?? bed?.x ?? pen?.x ?? site?.[0] ?? ENTRANCES.stall.x;
      const y = rider?.y ?? bed?.y ?? pen?.y ?? site?.[1] ?? ENTRANCES.stall.y - 34;
      const art = this.add.container(x, y).setDepth(750);
      const marks = this.add.graphics();
      art.add(marks);
      for (let index = 0; index < 13; index++) {
        const px = (index * 43) % 123 - 60;
        const py = (index * 29) % 34 - 17;
        const color = index % 2 ? 0xecd29a : action.kind === 'harvest' ? 0x93ad65 : 0xc98e53;
        marks.fillStyle(color, .9).fillEllipse(px, py, 3 + index % 3, 2.2);
      }
      const label = action.kind === 'harvest' ? `+${action.quantity}` : action.kind === 'sale' ? `+${action.coins} 下品` : action.kind === 'build' ? '茶肆落成'
        : { greet: '回应了你', mount: '骑乘', party: '已编入出战' }[action.cue];
      const text = this.add.text(0, -29, label, {
        fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '18px', color: '#fff2c9',
        stroke: '#354538', strokeThickness: 4, fontStyle: 'bold',
      }).setOrigin(.5, 1);
      art.add(text);
      if (action.kind === 'harvest') {
        const glint = this.cueImage('harvest-glint', 2, -18, 100);
        if (glint) art.addAt(glint, 1);
        for (let index = 0; index < Math.min(5, action.quantity); index++) {
          const picture = this.add.image((index - 1) * 22, 4 - index % 2 * 6, worldCropTexture(this, action.crop, 'mature'))
            .setScale(.77).setOrigin(.5, .88).setAngle((index - 1) * 15);
          art.addAt(picture, 1);
        }
      } else if (action.kind === 'ranch') {
        const badge = this.cueImage(`spirit-${action.cue}`, 0, riding ? 5 : -48, riding ? 113 : 47);
        if (badge) art.addAt(badge, 1);
      } else if (action.kind === 'sale') {
        for (let index = 0; index < 5; index++) {
          const offset = 16 * (index - 2);
          marks.fillStyle(0x88613d).fillEllipse(offset, -4 - index % 3 * 5, 14, 9)
            .fillStyle(0xe3b66e).fillEllipse(offset - 1, -6 - index % 3 * 5, 13, 8)
            .fillStyle(0x9d794d).fillRect(offset - 3, -7 - index % 3 * 5, 4, 3);
        }
      }
      this.sceneAction = { action, art, area, at: this.time.now };
    }

    showRumor(event: RumorEvent, action: RumorAction | null): void {
      const { category, prop, trigger } = event;
      this.rumorProp?.art.destroy();
      options.onRumorLandmarkProp(null);
      const area = options.area();
      const landmarks = { farm: 'keeper', stall: 'stall', village: 'gate', build: 'construction', spirit: 'ranch' } as const;
      const mount = rumorSpirit(trigger);
      const spirit = this.spirits.find((entry) => entry.mount === mount);
      const spiritPosition = spirit && (options.mount() === mount ? this.player : spirit.group);
      const siteName = (Object.keys(RUMOR_LANDMARKS) as RumorLandmark[])
        .find((name) => RUMOR_LANDMARKS[name].trigger === trigger);
      const site = siteName && RUMOR_LANDMARKS[siteName];
      const anchor = site || (spiritPosition ? { x: spiritPosition.x, y: spiritPosition.y, area: 'ranch' }
        : prop === 'chalk-ring' ? { x: 410, y: 535, area: 'market' }
        : trigger === 'street-steps' ? { x: this.entrancePoint('traveler').x, y: ENTRANCES.traveler.y, area: 'market' }
        : trigger === 'workshop-chat' ? { x: this.entrancePoint('carpenter').x, y: ENTRANCES.carpenter.y, area: 'build' }
        : trigger === 'harvest-feature' && area === 'farm' ? { x: this.player.x, y: this.player.y, area }
        : category === 'limited' ? { x: this.player.x, y: this.player.y, area }
        : ENTRANCES[landmarks[category]]);
      if (anchor.area !== area) {
        this.rumorProp = null;
        return;
      }
      const atLandmark = Boolean(site && site.prop === prop);
      const art = this.add.container(anchor.x + (atLandmark ? 0 : 29), anchor.y + (atLandmark ? -5 : 15))
        .setDepth(anchor.y + 17);
      if (prop && prop !== 'watering-can') {
        let trinket = this.cueImage(prop, 0, prop === 'chalk-ring' ? 0 : -26, prop === 'chalk-ring' ? 119 : 54);
        const drawing = !trinket && rumorDrawing(prop);
        if (drawing) {
          const key = `rumor-drawing-${prop}`;
          if (!this.textures.exists(key)) this.textures.addCanvas(key, drawing);
          trinket = this.add.image(0, -26, key).setDisplaySize(58, 58);
        }
        if (trinket) {
          art.add(trinket);
          if (atLandmark && siteName) options.onRumorLandmarkProp(siteName);
          this.rumorProp = { area, art, action, mount, at: this.time.now, x: art.x, y: art.y };
          return;
        }
      }
      const g = this.add.graphics();
      art.add(g.fillStyle(0x415344, .35).fillEllipse(0, 1, 38, 10));
      g.fillStyle(0x754e55).fillRoundedRect(-18, -13, 36, 15, 7)
        .fillStyle(0xffcd8e).fillRoundedRect(-16, -17, 32, 14, 6);
      if (prop === 'watering-can') {
        g.lineStyle(5, 0x776199).strokeEllipse(-18, -25, 18, 23)
          .fillStyle(0x776199).fillTriangle(5, -16, 37, -46, 42, -37)
          .fillStyle(0x8bdbc4).fillRoundedRect(-19, -39, 34, 28, 9)
          .fillEllipse(-2, -39, 33, 11).fillCircle(40, -42, 7)
          .fillStyle(0x5a9e9d).fillEllipse(-2, -39, 24, 6)
          .lineStyle(2, 0xe7ffe1).lineBetween(-13, -30, -11, -19);
      } else if (category === 'farm') {
        for (const x of [-10, 9]) art.add(this.add.image(x, -17, worldCropTexture(this, 0, 'mature')).setOrigin(.5, .77).setScale(.65));
      } else if (category === 'stall') {
        g.lineStyle(3, 0xa76150).strokeCircle(0, -26, 11).fillStyle(0xe9ab63).fillRoundedRect(-13, -22, 26, 14, 5)
          .lineStyle(2, 0xca864f).lineBetween(-11, -16, 11, -16);
      } else if (category === 'village') {
        g.fillStyle(0x975d52).fillRoundedRect(-3, -55, 6, 42, 2).fillStyle(0x6cb9ac).fillRoundedRect(-14, -54, 24, 12, 3)
          .fillTriangle(9, -56, 21, -48, 9, -40).lineStyle(2, 0xfff0c0).lineBetween(-9, -48, 12, -48);
      } else if (category === 'build') {
        g.lineStyle(2, 0x7d5572).lineBetween(-14, -45, 9, -21).fillStyle(0x817dc7).fillTriangle(9, -24, 2, -10, 16, -10);
      } else if (category === 'spirit') {
        if (options.ownedMount('duck')) art.add(this.add.image(0, -11, spiritTexture(this, 'duck', action === 'hop' ? 1 : 0)).setOrigin(.5, .9).setScale(.63));
        g.fillStyle(0xf6bc53).fillRoundedRect(-8, -35, 16, 13, 6).fillCircle(0, -20, 3);
      } else {
        g.lineStyle(3, 0x89676d).lineBetween(0, -11, 0, -39).fillStyle(0xf58e9f)
          .fillTriangle(0, -37, -17, -45, -11, -30).fillTriangle(0, -37, 17, -29, 11, -44)
          .fillStyle(0xf5cd72).fillTriangle(0, -37, 8, -54, -9, -51).fillTriangle(0, -37, -8, -20, 9, -23);
      }
      this.rumorProp = { area, art, action, mount, at: this.time.now, x: art.x, y: art.y };
    }

    private animateRumor(time: number): void {
      const cue = this.rumorProp;
      if (!cue) return;
      const elapsed = time - cue.at;
      if (cue.area !== options.area() || elapsed > (cue.action ? 9500 : 60000)) {
        cue.art.destroy();
        this.rumorProp = null;
        options.onRumorLandmarkProp(null);
        return;
      }
      const progress = Math.max(0, Math.min(1, elapsed / 1130));
      const slide = cue.action === 'slide' ? 28 * progress : 0;
      const turn = cue.action === 'turn' ? 21 * progress : 0;
      if (reducedMotion()) {
        cue.art.setPosition(cue.x + (slide ? 28 : 0), cue.y).setAngle(turn ? 21 : 0).setScale(1);
        return;
      }
      const bounce = Math.sin(progress * Math.PI);
      const swing = Math.sin(progress * Math.PI * 4) * (1 - progress);
      const lift = cue.action === 'lift' ? bounce * 15 : cue.action === 'hop' ? Math.abs(swing) * 27 : 0;
      cue.art.setPosition(cue.x + slide, cue.y - lift).setDepth(cue.y + 2)
        .setAngle(turn + (cue.action === 'sway' ? 16 * swing : 0)).setScale(1 + (cue.action === 'tap' ? Math.abs(swing) * .16 : 0));
    }

    private animateAction(time: number): void {
      const cue = this.sceneAction;
      if (!cue) return;
      const phase = Math.max(0, (time - cue.at) / 1370);
      if (phase >= 1 || reducedMotion() || options.area() !== cue.area) {
        cue.art.destroy();
        this.sceneAction = null;
        return;
      }
      const lift = 1 - (1 - phase) ** 2;
      const marks = cue.art.getAt<Phaser.GameObjects.Graphics>(0);
      marks.setScale(1 + lift * .7).setY(-lift * 23);
      for (let index = 1; index < cue.art.length; index++) {
        const object = cue.art.getAt<Phaser.GameObjects.Image | Phaser.GameObjects.Text>(index);
        const label = index === cue.art.length - 1;
        object.setY(label ? -29 - lift * 31 : 2 - lift * 28 - index % 2 * 4);
        if (object instanceof Phaser.GameObjects.Image && cue.action.kind === 'harvest') {
          if (object.texture.key === artKey('harvest-glint')) object.setY(-14 - lift * 28).setAlpha(1 - phase);
          else object.setX((index - 1) * 22 * (1 + lift * .23) - lift * 7);
        }
        if (object instanceof Phaser.GameObjects.Image && cue.action.kind === 'ranch') {
          if (cue.action.cue === 'mount') object.setY(5).setScale((98 + lift * 32) / object.width);
          else object.setY(-49 - lift * 20).setAngle(Math.sin(phase * 12) * (1 - phase) * 16);
        }
      }
      cue.art.setAlpha(1 - Math.max(0, (phase - .63) / .37));
    }

    private animateRide(time: number): void {
      const still = reducedMotion();
      if (!this.activeMount) {
        const pose = this.isMoving ? Math.floor(this.gaitDistance * (STEP_FRAMES / 2) / STRIDE_LENGTH) % STEP_FRAMES
          : !still && time % 4300 > 4140 ? 'blink' : 'idle';
        this.drawPlayer(pose);
        this.figure.setY(0);
        this.shadow.setScale(1).setAlpha(.42);
        return;
      }
      const moving = this.isMoving && !still;
      const { lift, gait, saddle } = MOUNTS[this.activeMount];
      const bounce = moving ? (1 - Math.cos(time / gait)) * lift / 2 : still ? 0 : (1 + Math.sin(time / 410)) * 1.5;
      const pose = moving ? 1 + Math.floor(time / (gait * 1.7)) % 2 : still ? 0 : Math.floor(time / 830) % 3;
      const texture = spiritTexture(this, this.activeMount, pose);
      const left = this.direction === 'left';
      if (texture !== this.mountArt.texture.key) this.mountArt.setTexture(texture);
      const keepProps = this.activeMount === 'dog' && this.textures.exists('meme-dog');
      this.mountArt.setY(-bounce).setAngle(moving ? Math.sin(time / gait) * (left ? -4 : 4) : 0).setFlipX(left && !keepProps);
      this.drawPlayer('ride');
      this.figure.setY(-saddle * .78 - bounce);
      this.shadow.setScale(1.55 - bounce / 19, 1.2).setAlpha(.48);
    }

    private clearDrill(): void {
      this.drillCaption.setVisible(false);
    }

    private animateDrill(time: number): void {
      const idle = time - this.idleSince;
      if (this.activeMount || reducedMotion() || idle < 12_000 || (idle - 12_000) % 24_000 >= 4500) {
        this.clearDrill();
        return;
      }
      this.drawPlayer(Math.floor(time / 160) % 2 ? 'stretch' : 6, 'down');
      this.drillCaption.setPosition(Phaser.Math.Clamp(this.player.x, 136, sceneWidth(options.area()) - 136), this.player.y - 93).setVisible(true);
    }

    private drawLandmarks(): void {
      this.sectGate?.destroy();
      this.sectGate = undefined;
      this.clueStone?.destroy();
      this.clueLight?.destroy();
      const { x, y } = ENTRANCES.clue;
      const gate = artKey('sect-gate');
      if (this.textures.exists(gate)) {
        const image = this.add.image(x, y - 12, gate);
        this.sectGate = image.setOrigin(.5, 1).setScale(116 / image.width).setDepth(y - 12).setVisible(false);
      }
      const relic = artKey('relic');
      const generated = this.textures.exists(relic);
      if (generated) {
        this.clueStone = this.add.image(x, y - 12, relic).setOrigin(.5, 1).setScale(.32).setDepth(y - 12);
      } else {
        const stone = this.add.graphics({ x, y: y - 16 });
        this.clueStone = stone;
        stone.fillStyle(0x3d4f50, .24).fillEllipse(-5, 4, 58, 15);
        stone.fillStyle(0x596e69).fillRoundedRect(-16, -34, 30, 35, 4);
        stone.fillStyle(0x7c9181).fillTriangle(-16, -28, -7, -37, 12, -32);
        stone.fillStyle(0x435e5e).fillRect(8, -31, 6, 31).fillRect(-21, -5, 43, 9);
        stone.lineStyle(2, 0xd2cf9f).lineBetween(-8, -25, 4, -25).lineBetween(-5, -20, 5, -20).lineBetween(-7, -15, 1, -15);
      }
      this.clueLight = this.add.graphics({ x, y: y - (generated ? 100 : 53) }).setDepth(y - 11);
      this.clueLight.fillStyle(0xeed8a0, .5).fillCircle(0, 1, 9).fillStyle(0xffe9ba).fillTriangle(0, -7, -4, 0, 4, 0).fillTriangle(-4, 0, 4, 0, 0, 7);
    }

    private drawPlayer(pose: Pose, direction = this.direction): void {
      const frame = villagerFrame(direction, pose);
      if (this.figure.frame.name !== frame) this.figure.setFrame(frame);
      const riding = pose === 'ride';
      const scale = riding ? .71 : .85;
      this.figure.setOrigin(.5, riding ? .72 : CELL.foot / CELL.height)
        .setScale(scale * (options.graceful() ? .85 : 1), scale);
    }

    approach(entrance: Entrance): void {
      if (options.inputBlocked() || ENTRANCES[entrance].area !== options.area() || !options.entranceAvailable(entrance)) return;
      this.heldKeys.clear();
      if (this.nearby === entrance) {
        this.stopMovement();
        options.onEnter(entrance);
        return;
      }
      const point = this.entrancePoint(entrance);
      this.setTarget(isResident(entrance) ? { x: point.x, y: point.y + 16 } : point, entrance);
    }

    walkTo(position: Position): void {
      if (options.inputBlocked()) return;
      this.heldKeys.clear();
      this.setTarget(position);
    }

    private entrancePoint(entrance: Entrance): Position {
      return this.people.find((person) => person.id === entrance)?.group ?? ENTRANCES[entrance];
    }

    private onPointer = (pointer: Phaser.Input.Pointer): void => {
      if (options.inputBlocked() || (!pointer.wasTouch && pointer.button !== 0)) return;
      const dx = pointer.x - pointer.downX;
      const dy = pointer.y - pointer.downY;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        options.onSwipe(dx < 0 ? 1 : -1);
        return;
      }
      if (Math.hypot(dx, dy) > 18) return;
      options.parent.focus({ preventScroll: true });
      this.heldKeys.clear();
      const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.setTarget(this.limitPosition(point.x, point.y));
    };

    private onKeyDown = (event: KeyboardEvent): void => {
      if (options.inputBlocked() || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      const element = event.target;
      if (element instanceof HTMLElement && (element.isContentEditable || element.matches('input, textarea, select'))) return;
      if (event.code === 'KeyE' && this.nearby && !event.repeat) {
        event.preventDefault();
        this.approach(this.nearby);
      }
      if (!MOVE_KEYS.has(event.code)) return;
      event.preventDefault();
      this.heldKeys.add(event.code);
      this.clearTarget();
    };

    private onKeyUp = (event: KeyboardEvent): void => {
      this.heldKeys.delete(event.code);
    };

    private setTarget(position: Position, entrance?: Entrance): void {
      const goal = this.nearestWalkable(this.limitPosition(position.x, position.y));
      const path = this.walkRoute(this.player, goal);
      const first = path.shift();
      if (!first) {
        this.clearTarget();
        return;
      }
      this.target = { position: first, remaining: path, entrance };
      this.targetMarker.setPosition(goal.x, goal.y).setVisible(true);
    }

    private walkable(x: number, y: number): boolean {
      const area = options.area();
      if (area === 'market') return marketWalkable(x, y);
      if (area !== 'farm') return true;
      if (x < WALK_AREA.left || x > WALK_AREA.right || y < WALK_AREA.top || y > WALK_AREA.bottom) return false;
      if (x > 823 && x < 1078 && y < 389) return false;
      const generated = hasFarmBackdrop(this);
      if (Math.hypot((x - (generated ? 635 : 655)) / 30, (y - (generated ? 465 : 430)) / 16) < 1) return false;
      if (Math.hypot((x - 687) / 15, (y - 472) / 9) < 1) return false;
      if (Math.hypot((x - 309) / 9, (y - 346) / 8) < 1) return false;
      if (options.farmFence() && [184, 396].some((center, index) => Math.abs(x - center) < 66 && Math.abs(y - (559 + index * 6)) < 7)) return false;
      return FARM_BEDS.every((bed) => {
        const depth = (y - bed.y) / bed.ry;
        const width = bed.rx * (.89 + .11 * depth) + 6;
        return depth < -1.02 || depth > 1.03 || Math.abs(x - bed.x) >= width;
      });
    }

    private nearestWalkable(point: Position): Position {
      if (this.walkable(point.x, point.y)) return point;
      for (let radius = 8; radius <= 144; radius += 8) {
        for (let direction = 0; direction < 8; direction++) {
          const angle = direction * Math.PI / 4;
          const position = this.limitPosition(point.x + radius * Math.cos(angle), point.y + radius * Math.sin(angle));
          if (this.walkable(position.x, position.y)) return position;
        }
      }
      return options.area() === 'market' ? MARKET_STREETS[0].waypoint : { x: 620, y: 490 };
    }

    private clearPath(from: Position, to: Position): boolean {
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const segments = Math.ceil(distance / 7);
      for (let step = 1; step <= segments; step++) {
        const fraction = step / segments;
        if (!this.walkable(from.x + (to.x - from.x) * fraction, from.y + (to.y - from.y) * fraction)) return false;
      }
      return true;
    }

    private walkRoute(from: Position, goal: Position): Position[] {
      if (this.clearPath(from, goal)) return [goal];
      const step = 14;
      const nudges = [[step, 0], [0, step], [-step, 0], [0, -step], [step, step], [-step, step], [step, -step], [-step, -step]];
      const nodes: { position: Position; parent: number }[] = [{ position: { x: from.x, y: from.y }, parent: -1 }];
      const checked = new Set(['0,0']);
      for (let head = 0; head < nodes.length; head++) {
        const position = nodes[head].position;
        if (this.clearPath(position, goal)) {
          const route = [goal];
          for (let node = head; node > 0; node = nodes[node].parent) route.unshift(nodes[node].position);
          return route;
        }
        for (const [dx, dy] of nudges) {
          const next = { x: position.x + dx, y: position.y + dy };
          const key = `${Math.round((next.x - from.x) / step)},${Math.round((next.y - from.y) / step)}`;
          if (checked.has(key) || !this.clearPath(position, next)) continue;
          checked.add(key);
          nodes.push({ position: next, parent: head });
        }
      }
      return [];
    }

    private clearTarget(): void {
      this.target = null;
      this.targetMarker.setVisible(false);
    }

    stopMovement = (): void => {
      this.heldKeys.clear();
      this.clearTarget();
      this.idleSince = this.time.now;
      this.clearDrill();
      if (!this.isMoving) return;
      this.isMoving = false;
      this.animateRide(0);
      options.stop();
    };

    private arrival(): void {
      const waypoint = this.target?.remaining.shift();
      if (this.target && waypoint) {
        this.target.position = waypoint;
        return;
      }
      const entrance = this.target?.entrance;
      this.stopMovement();
      if (entrance) options.onEnter(entrance);
    }

    private updateNearby(position: Position): void {
      let closest: Entrance | null = null;
      let radius = APPROACH_RADIUS;
      for (const entrance of entranceNames) {
        if (ENTRANCES[entrance].area !== options.area() || !options.entranceAvailable(entrance)) continue;
        const point = this.entrancePoint(entrance);
        const distance = Math.hypot(position.x - point.x, position.y - point.y);
        if (distance > radius) continue;
        radius = distance;
        closest = entrance;
      }
      this.entranceRing.setVisible(closest !== null);
      if (closest) {
        const point = this.entrancePoint(closest);
        this.entranceRing.setPosition(point.x, point.y);
      }
      if (this.nearby === closest) return;
      this.nearby = closest;
      options.onApproach(closest);
    }

    private limitPosition(x: number, y: number): Position {
      const area = options.area();
      const bounds = area === 'market' ? MARKET_WALK : WALK_AREA;
      return {
        x: Phaser.Math.Clamp(x, bounds.left, bounds.right),
        y: Phaser.Math.Clamp(y, area === 'market' || area === 'farm' ? bounds.top : 407, area === 'market' || area === 'farm' ? bounds.bottom : 568),
      };
    }

    update(time: number, delta: number): void {
      const updateHud = time - this.lastClockUpdate >= CLOCK_UPDATE_MS;
      if (updateHud) this.lastClockUpdate = time;
      this.updateDaylight(time, updateHud);
      if (!this.isMoving) this.animateRide(time);
      if (options.inputBlocked()) return;
      this.updateNearby(this.player);
      const down = (keys: string[]) => Number(keys.some((key) => this.heldKeys.has(key)));
      let x = down(DIRECTION_KEYS.right) - down(DIRECTION_KEYS.left);
      let y = down(DIRECTION_KEYS.down) - down(DIRECTION_KEYS.up);
      if (this.target) {
        x = this.target.position.x - this.player.x;
        y = this.target.position.y - this.player.y;
      }
      const distance = Math.hypot(x, y);
      if (!distance) {
        if (this.isMoving || this.target) this.arrival();
        this.animateDrill(time);
        return;
      }
      this.idleSince = time;
      this.clearDrill();

      const speed = this.activeMount ? MOUNTS[this.activeMount].speed : MOVE_SPEED;
      const start = Phaser.Math.Clamp(this.gaitDistance / START_DISTANCE, .48, 1);
      const destinationIsNear = this.target && this.target.remaining.length === 0;
      const approach = destinationIsNear ? Phaser.Math.Clamp(distance / STOP_DISTANCE, .37, 1) : 1;
      const pace = this.activeMount ? 1 : Math.min(this.isMoving ? start : .48, approach);
      const step = speed * pace * Math.min(delta, 40) / 1000;
      const travel = this.target ? Math.min(step, distance) : step;
      const current = { x: this.player.x, y: this.player.y };
      let next = this.limitPosition(current.x + x / distance * travel, current.y + y / distance * travel);
      if (!this.clearPath(current, next)) {
        const horizontal = { x: next.x, y: current.y };
        const vertical = { x: current.x, y: next.y };
        if (horizontal.x !== current.x && this.clearPath(current, horizontal)) next = horizontal;
        else if (vertical.y !== current.y && this.clearPath(current, vertical)) next = vertical;
        else next = current;
      }
      if (next.x !== current.x || next.y !== current.y) {
        this.player.setPosition(next.x, next.y).setDepth(next.y);
        this.followPlayer(next);
        const dx = next.x - current.x;
        const dy = next.y - current.y;
        const wasHorizontal = this.direction === 'left' || this.direction === 'right';
        const ratio = this.isMoving ? wasHorizontal ? 1 / TURN_RATIO : TURN_RATIO : 1;
        const horizontal = Math.abs(dx) >= Math.abs(dy) * ratio;
        this.direction = horizontal ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down';
        if (!this.isMoving) {
          this.gaitDistance = 0;
          options.onWalkStart();
        }
        const previousStride = Math.floor(this.gaitDistance / STRIDE_LENGTH);
        this.gaitDistance += Math.hypot(dx, dy);
        if (this.activeMount && time >= this.nextFootfall) {
          options.onFootfall(this.activeMount);
          this.nextFootfall = time + (this.activeMount === 'dog' ? 305 : 410);
        } else if (!this.activeMount && Math.floor(this.gaitDistance / STRIDE_LENGTH) > previousStride) {
          options.onFootfall(null);
        }
        this.isMoving = true;
        this.animateRide(time);
        options.move(next);
        this.updateNearby(next);
      } else if (this.isMoving) {
        this.isMoving = false;
        this.animateRide(time);
        options.stop();
      }
      if (this.target && distance <= step) this.arrival();
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    autoFocus: false,
    backgroundColor: '#142b36',
    scale: {
      parent: options.parent,
      mode: Phaser.Scale.NONE,
      width: Math.max(1, Math.floor(options.parent.getBoundingClientRect().width)),
      height: Math.max(1, Math.floor(options.parent.getBoundingClientRect().height)),
    },
    input: { keyboard: false },
    audio: { noAudio: true },
    scene: options.villageEntered() ? [VillageScene, OpeningScene] : [OpeningScene, VillageScene],
  });
  const resize = new ResizeObserver(([entry]) => {
    const width = Math.floor(entry.contentRect.width);
    const height = Math.floor(entry.contentRect.height);
    const size = game.scale.gameSize;
    if (game.isBooted && width && height && (size.width !== width || size.height !== height)) {
      game.scale.resize(width, height);
    }
  });
  resize.observe(options.parent);
  const village = () => game.scene.getScene<VillageScene>('village');
  const landscapes = new Map<string, string>();

  return {
    prepareArea: (area: Area, onReady: () => void) => village().prepareArea(area, onReady),
    refreshFarmSeason: () => {
      landscapes.delete('farm-day');
      landscapes.delete('farm-night');
      const scene = village();
      if (scene.scene.isActive() && options.area() === 'farm') {
        scene.prepareArea('farm', () => {});
        if (hasFarmBackdrop(scene)) scene.refreshStory();
      }
    },
    landscape: (area: Area, phase: 'day' | 'night') => {
      const key = `${area}-${phase}`;
      const previous = landscapes.get(key);
      if (previous) return previous;
      const scene = village();
      const texture = scene.textures.get(mapTexture(scene, phase, area, area === 'build' ? options.teahouses() : 0));
      const image = document.createElement('canvas');
      image.width = 800;
      image.height = 380;
      const scale = area === 'farm' ? 1 : MAP_RESOLUTION;
      image.getContext('2d')!.drawImage(texture.getSourceImage() as HTMLCanvasElement,
        MAP_BLEED.x * scale, (MAP_BLEED.y + 75) * scale, WORLD.width * scale, 610 * scale, 0, 0, image.width, image.height);
      const result = `url("${image.toDataURL('image/webp', .82)}")`;
      if (area !== 'build') landscapes.set(key, result);
      return result;
    },
    enterVillage: () => game.scene.getScene('opening').scene.start('village'),
    restart: () => village().scene.start('opening'),
    approach: (entrance: Entrance) => {
      if (village().scene.isActive()) village().approach(entrance);
    },
    walkTo: (position: Position) => {
      if (village().scene.isActive()) village().walkTo(position);
    },
    stopMovement: () => {
      if (village().scene.isActive()) village().stopMovement();
    },
    refreshStory: () => {
      if (village().scene.isActive()) village().refreshStory();
    },
    refreshArea: () => {
      if (village().scene.isActive()) village().refreshArea();
    },
    showPlotEffect: (plot: number, effect: PlotEffect) => {
      if (village().scene.isActive()) village().showPlotEffect(plot, effect);
    },
    showAction: (action: SceneAction) => {
      if (village().scene.isActive()) village().showAction(action);
    },
    showRumor: (event: RumorEvent, action: RumorAction | null) => {
      if (village().scene.isActive()) village().showRumor(event, action);
    },
  };
}
