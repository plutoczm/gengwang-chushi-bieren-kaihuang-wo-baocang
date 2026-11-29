import { MARKET_WALK, type Position } from './save';

export const MARKET_STREETS = [
  { title: '吃食街', waypoint: { x: 388, y: 552 } },
  { title: '杂货巷', waypoint: { x: 1350, y: 551 } },
  { title: '灯巷', waypoint: { x: 2190, y: 530 } },
] as const;

export function marketStreetIndex(x: number): number {
  return x < 880 ? 0 : x < 1900 ? 1 : 2;
}

const MARKET_FOOTPRINTS: readonly (readonly Position[])[] = [
  // Low edges of the stalls and planted islands in the day/night panorama.
  [{ x: 0, y: 300 }, { x: 377, y: 300 }, { x: 377, y: 490 }, { x: 299, y: 519 }, { x: 95, y: 534 }, { x: 0, y: 530 }],
  [{ x: 472, y: 300 }, { x: 976, y: 300 }, { x: 965, y: 419 }, { x: 901, y: 466 }, { x: 775, y: 480 }, { x: 576, y: 476 }, { x: 495, y: 449 }],
  [{ x: 976, y: 300 }, { x: 1218, y: 300 }, { x: 1212, y: 371 }, { x: 1130, y: 391 }, { x: 981, y: 410 }],
  [{ x: 1329, y: 300 }, { x: 1818, y: 300 }, { x: 1875, y: 475 }, { x: 1822, y: 503 }, { x: 1643, y: 522 }, { x: 1433, y: 495 }, { x: 1268, y: 453 }],
  [{ x: 1926, y: 300 }, { x: 2520, y: 300 }, { x: 2520, y: 463 }, { x: 2349, y: 477 }, { x: 1998, y: 479 }, { x: 1936, y: 453 }],
  [{ x: 0, y: 560 }, { x: 83, y: 590 }, { x: 137, y: 650 }, { x: 0, y: 650 }],
  [{ x: 2360, y: 634 }, { x: 2466, y: 556 }, { x: 2520, y: 532 }, { x: 2520, y: 650 }],
];

function insideFootprint(x: number, y: number, footprint: readonly Position[]): boolean {
  let inside = false;
  let previous = footprint[footprint.length - 1];
  for (const current of footprint) {
    if ((current.y > y) !== (previous.y > y)
      && x < (previous.x - current.x) * (y - current.y) / (previous.y - current.y) + current.x) inside = !inside;
    previous = current;
  }
  return inside;
}

export function marketWalkable(x: number, y: number): boolean {
  return x >= MARKET_WALK.left && x <= MARKET_WALK.right && y >= MARKET_WALK.top && y <= MARKET_WALK.bottom
    && !MARKET_FOOTPRINTS.some((footprint) => insideFootprint(x, y, footprint));
}
