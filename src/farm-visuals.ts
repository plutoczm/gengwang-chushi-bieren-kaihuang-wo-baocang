export const FARM_SEASONS = {
  spring: '春日花开',
  summer: '夏日浓荫',
  autumn: '秋日金叶',
  winter: '冬日薄雪',
} as const;

export type FarmSeason = keyof typeof FARM_SEASONS;

export function isFarmSeason(value: string | null): value is FarmSeason {
  return value !== null && Object.hasOwn(FARM_SEASONS, value);
}

export const FARM_EFFECTS = ['sow-seeds', 'earth-puff', 'water-splash', 'harvest-glint'] as const;
export type FarmEffect = typeof FARM_EFFECTS[number];

const effectArt = import.meta.glob<string>('../assets/game/props/farm-effects/*.webp', { eager: true, query: '?url', import: 'default' });

export function farmEffectPicture(effect: FarmEffect): string | undefined {
  return effectArt[`../assets/game/props/farm-effects/${effect}.webp`];
}
