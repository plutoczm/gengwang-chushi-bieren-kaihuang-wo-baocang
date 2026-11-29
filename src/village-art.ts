import { WORLD, type Area } from './save';

export const MAP_BLEED = { x: 480, y: 900 };

export const FARM_BEDS = [
  { x: 225, y: 365, rx: 80, ry: 24 },
  { x: 415, y: 358, rx: 82, ry: 24 },
  { x: 207, y: 431, rx: 87, ry: 26 },
  { x: 412, y: 426, rx: 86, ry: 27 },
  { x: 190, y: 510, rx: 89, ry: 28 },
  { x: 402, y: 506, rx: 91, ry: 29 },
] as const;

const TAU = Math.PI * 2;
const LEFT = -MAP_BLEED.x;
const RIGHT = WORLD.width + MAP_BLEED.x;
const TOP = -MAP_BLEED.y;
const BOTTOM = WORLD.height + MAP_BLEED.y;
const WIDTH = RIGHT - LEFT;

type Ink = string | CanvasGradient;
type Point = readonly [number, number];
type Wash = readonly [number, string];

const RIDGES: readonly (readonly Point[])[] = [
  [[-.82,.79],[-.55,.57],[-.43,.33],[-.32,.28],[-.28,.13],[-.19,.06],[-.07,.07],[.02,0],[.13,.035],[.19,.15],[.27,.22],[.3,.4],[.5,.66],[.71,.75],[.87,.94]],
  [[-.8,.81],[-.63,.72],[-.48,.49],[-.34,.46],[-.27,.23],[-.21,.2],[-.15,.08],[-.055,0],[.06,.018],[.12,.13],[.23,.16],[.29,.28],[.32,.49],[.47,.61],[.69,.86],[.83,.91]],
  [[-.85,.87],[-.64,.68],[-.5,.63],[-.4,.37],[-.28,.31],[-.21,.16],[-.14,.21],[-.06,.18],[.03,.04],[.13,0],[.24,.09],[.27,.25],[.39,.38],[.44,.54],[.65,.68],[.82,.83]],
  [[-.81,.85],[-.65,.66],[-.57,.54],[-.43,.5],[-.36,.3],[-.27,.24],[-.19,.27],[-.1,.14],[-.025,.13],[.055,0],[.17,.04],[.24,.125],[.27,.3],[.4,.46],[.54,.73],[.73,.79],[.87,.93]],
];

function brush(context: CanvasRenderingContext2D, seed: number) {
  function random(min = 0, max = 1): number {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return min + (max - min) * seed / 4294967296;
  }

  function choose<T>(colors: readonly T[]): T {
    return colors[Math.floor(random(0, colors.length))];
  }

  function vertical(top: number, bottom: number, ...stops: Wash[]): CanvasGradient {
    const gradient = context.createLinearGradient(0, top, 0, bottom);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  }

  function path(data: string, fill?: Ink, stroke?: Ink, weight = 1): void {
    const shape = new Path2D(data);
    if (fill) {
      context.fillStyle = fill;
      context.fill(shape);
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = weight;
      context.stroke(shape);
    }
  }

  function oval(x: number, y: number, rx: number, ry: number, fill: Ink, angle = 0): void {
    context.beginPath();
    context.ellipse(x, y, rx, ry, angle, 0, TAU);
    context.fillStyle = fill;
    context.fill();
  }

  function wash(x: number, y: number, rx: number, ry: number, color: string, angle = 0): void {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(rx, ry);
    const tint = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    tint.addColorStop(0, color);
    tint.addColorStop(.08, color);
    tint.addColorStop(1, `${color.slice(0, 7)}00`);
    oval(0, 0, 1, 1, tint);
    context.restore();
  }

  function line(x: number, y: number, dx: number, dy: number, color: Ink, weight: number): void {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + dx, y + dy);
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  return { random, choose, vertical, path, oval, wash, line };
}

// Short quadratics round the cuts in the ridge while retaining the changes in rock strata.
function contour(points: readonly Point[], move = true): string {
  let result = move ? `M${points[0][0]} ${points[0][1]}` : '';
  for (let index = 1; index < points.length - 1; index++) {
    const [x, y] = points[index];
    const [nextX, nextY] = points[index + 1];
    result += `Q${x} ${y} ${(x * 3 + nextX) / 4} ${(y * 3 + nextY) / 4}`;
  }
  const [x, y] = points[points.length - 1];
  return `${result}L${x} ${y}`;
}

export function paintFarmBed(context: CanvasRenderingContext2D, index: number, watered: boolean, unlocked: boolean, night: boolean): void {
  const bed = FARM_BEDS[index];
  if (!bed) return;
  const { rx, ry } = bed;
  const { random, choose, vertical, path, oval, line } = brush(context, 3819 + index * 71);
  const lean = [.045, -.055, -.07, .04, .055, -.04][index];
  const dry = night ? ['#ad825e', '#8a614d', '#604741', '#493944'] : ['#e4af72', '#bf8856', '#925836', '#714734'];
  const wet = night ? ['#8e7366', '#68534e', '#433946', '#36303e'] : ['#bb8f69', '#94684f', '#6c4b40', '#553b38'];
  const fallow = night ? ['#969e72', '#76865f', '#52664e', '#434e44'] : ['#bac284', '#9ca56e', '#74845a', '#57694d'];
  const [light, soil, furrow, bank] = unlocked ? (watered ? wet : dry) : fallow;
  const wetSoil = unlocked && watered;
  const flecks = unlocked
    ? [wetSoil ? '#d9bfa06a' : '#f2c68b91', '#392b255e', '#d6a47772']
    : ['#ced09680', '#505d407f', '#d6bd786d'];

  // Each successive terrace widens toward the player. The side cuts stay inside the bed's usual footprint.
  const backShift = random(-.065, .075);
  const courses: Point[][] = [];
  for (let row = 0; row <= 4; row++) {
    const depth = row / 4;
    const width = rx * (.79 + depth * .18);
    const center = rx * backShift * (1 - depth);
    const y = ry * (-.88 + depth * 1.56);
    courses.push([-1, -.91, -.64, -.35, -.08, .22, .51, .79, 1].map((u, point): Point => [
      center + width * u,
      y + u * lean * ry + random(-1.6, 1.6) + (point === 0 || point === 8 ? 1.5 : 0),
    ]));
  }
  const front = courses[4];
  const rear = courses[0];
  const last = front.length - 1;
  const topRight = courses.slice(1).map((edge): Point => edge[last]);
  const topLeft = courses.slice(1).reverse().map((edge): Point => edge[0]);
  const top = `${contour(rear)}${contour([rear[last], ...topRight], false)}${contour([...front].reverse(), false)}${contour(topLeft, false)}Z`;
  const foot = front.map(([x, y], i): Point => [x * .97, y + ry * (i === 0 || i === last ? .17 : .25)]);
  context.save();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  oval(2, ry * .85, rx * .96, ry * .16, '#35564259');
  path(`${contour(front)}L${foot[last].join(' ')}${contour([...foot].reverse(), false)}Z`,
    vertical(ry * .56, ry, [0, furrow], [1, bank]), bank, 1.4);
  for (let i = 0; i < 38; i++) {
    const segment = Math.floor(random(0, last));
    const [x1, y1] = front[segment];
    const [x2, y2] = front[segment + 1];
    const t = random();
    line(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + random(2.4, ry * .17), random(.6, 4.8), random(-1.2, .7), choose(['#291f2556', '#cf9c714f']), .68);
  }
  path(top, soil, bank, 1.7);
  context.clip(new Path2D(top));
  for (let row = 0; row < 4; row++) {
    const back = courses[row];
    const edge = courses[row + 1];
    const centerY = ry * (-.88 + (row + .5) * .39);
    const ridge = `${contour(back)}L${edge[last].join(' ')}${contour([...edge].reverse(), false)}Z`;
    context.save();
    path(ridge, vertical(centerY - ry * .27, centerY + ry * .23, [0, furrow], [.34, light], [.64, soil], [1, furrow]));
    path(contour(back), undefined, bank, .95);
    context.clip(new Path2D(ridge));
    const crest = back.map(([x, y], i): Point => [(x + edge[i][0]) / 2, y * .61 + edge[i][1] * .39]);
    path(contour(crest), undefined, flecks[0], .85);
    for (let grain = 0; grain < 61; grain++) {
      const x = random(-rx, rx);
      const y = centerY + random(-.26, .27) * ry;
      line(x, y, random(.35, 4.4), random(-.65, .4), choose(flecks), random(.45, 1.35));
    }
    context.restore();
    if (wetSoil) {
      for (let i = 0; i < 4; i++) {
        const segment = Math.floor(random(1, last - 1));
        const [x, y] = edge[segment];
        line(x + random(-3, 2), y - .5, random(3, 11), -.3, choose(['#bdd1be86', '#80a49b88', '#d4c4a26c']), random(.65, 1.1));
      }
    }
    if (!unlocked) {
      for (let i = 0; i < 6; i++) {
        const [x, y] = crest[Math.floor(random(1, last))];
        const sx = x + random(-9, 7);
        const tone = choose(['#d1c483', '#bbc280', '#566f4c']);
        path(`M${sx} ${y + 2}q0-2-2-3m2 3q1-3 3-4`, undefined, tone, .85);
      }
    }
  }
  path(contour(rear), undefined, flecks[0], 1.6);
  path(contour(front), undefined, flecks[0], 1.15);
  context.restore();
}

/** The caller places local (0, 0) at the prop's depth-sorted feet. */
export function paintFarmForeground(context: CanvasRenderingContext2D, object: 'well' | 'scarecrow' | 'farmFence', night = false): void {
  const { random, choose, vertical, path, oval, wash, line } = brush(context, 54329);
  const wood = night ? '#443c40' : '#62483b';
  const lightWood = night ? '#9a8067' : '#bf9469';
  const seam = night ? '#39454b' : '#5a665f';
  context.save();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  if (object === 'well') {
    wash(6, -2, 51, 10, '#213d4465');
    path('M-34-21Q-31-37 0-37Q29-36 35-22L34-10Q32 0 2 1Q-24 2-34-9Z',
      vertical(-35, 1, [0, night ? '#819491' : '#b2b6a0'], [.6, night ? '#607578' : '#8d9990'], [1, night ? '#3c505b' : '#576e70']), seam, 1.3);
    path('M-33-15Q-16-5 3-6Q25-6 34-15M-21-15v8m15-5v9m22-11v8m13-14v8M-24-7l1 5m27-4v6m20-10v6', undefined, seam, 1.15);
    path('M-28-12q16 7 29 6m12-1 9-2m-34 6 8 1', undefined, '#e1d5ad7d', 1);
    oval(0, -23, 34, 13.5, night ? '#99aaa0' : '#d0c9aa');
    oval(0, -23, 26.8, 8.7, '#233d49');
    path('M-24-21Q-13-26 8-25Q20-24 24-21Q13-16 0-16Q-16-16-24-21Z', night ? '#407079' : '#58958c');
    path('M-17-21q13-3 27 0m-13 4 12-1m4-5 6 1', undefined, '#c6e2be93', 1);
    path('M-33-24q2-9 19-11m25 0q14 1 20 7M-24-16l-5 3m22 0-1 4m25-7 4 4', undefined, seam, .95);
    for (let mark = 0; mark < 27; mark++) {
      const x = random(-26, 27);
      const y = random(-13, -3) - Math.abs(x) * .18;
      oval(x, y, random(.65, 2.05), .62, choose(['#c1ceaa70', '#547b677f', '#344f5257']));
    }
    path('M-27-22l-1-54 7-1 1 52Z M22-25l1-52 7 2-1 48Z', wood, '#39373e', 1.25);
    path('M-25-73l2 46m49-44-1 42M-25-65l10-12m41 11-11-11', undefined, lightWood, 1.45);
    path('M-30-51h55l9-2v5l-8 1h-56Z', lightWood, wood, 1.15);
    oval(1, -49, 8, 4.6, wood);
    path('M-5-50q2 4 0 7m3-7q2 4 0 8m3-8q2 4 0 8m3-8q2 4 0 7M0-46v15', undefined, '#d9b588', 1.05);
    path('M-5-32q6-10 12-1m-13 1h14l-2 8h-10Z', '#946f51', '#3a373b', 1.15);
    path('M-48-66Q-34-72-25-81L-17-95Q0-91 18-96Q31-77 47-70L42-63Q1-55-43-61Z',
      vertical(-96, -58, [0, '#91d3ad'], [.5, '#4caaa0'], [1, '#286977']), '#285d62', 1.6);
    for (let rib = -5; rib <= 5; rib++) {
      path(`M${rib * 3.35} -93Q${rib * 4.25} -75 ${rib * 8.2} ${-59 - Math.abs(rib) * .8}`, undefined, '#264555ad', 1.35);
      path(`M${rib * 3.35 - 1} -92Q${rib * 4.25 - 1} -75 ${rib * 8.2 - 1} ${-60 - Math.abs(rib) * .8}`, undefined, '#b5c6a581', .82);
    }
    path('M-48-66Q-20-57 11-59Q32-60 47-70M-20-97Q-4-91 19-98', undefined, night ? '#91aca3' : '#adc8ac', 2);
    path('M-40-2q-4-3-6-8m8 7-1-7m74 6 6-6m-2 6 5-2', undefined, night ? '#72916e' : '#82934f', 1.4);
  } else if (object === 'scarecrow') {
    wash(4, 0, 25, 6, '#273b465d');
    path('M-3 0L-1-60l5 1L2 0Z', wood);
    path('M0-1l2-58m-29 24 53-8', undefined, lightWood, 2.6);
    path('M-29-33q-4 6-11 7m11-11-10 2m64-5 10-3m-8 1 9 2m-34 14-7 4m17-5 4 5', undefined, '#cfaa65', 1.55);
    path('M-11-48q12 4 21-5l21 10-5 8-15-4 5 15q-11 9-28 3l2-19-14 8-6-5Z',
      vertical(-53, -20, [0, night ? '#bd8178' : '#d38b73'], [.63, night ? '#8b5b64' : '#af645c'], [1, '#654854']), '#614b54', 1.4);
    path('M-10-46q7 6 19 0l5 4q-4 3-13 2l-3 10-6-3 3-8-8-2Z', night ? '#8ba6a1' : '#7faeaa');
    path('M-11-25q12 3 19 0m16-14 3-3m-51 7 4-2', undefined, '#dfab966b', 1.1);
    oval(1, -56, 10, 11, night ? '#b49a77' : '#dcb981', -.13);
    path('M-19-61Q-11-65-9-68L-3-78 9-77 14-67 24-64Q18-59 2-59Q-14-57-19-61Z',
      vertical(-78, -59, [0, '#d7b87d'], [.6, '#b18a55'], [1, '#816346']), wood, 1.15);
    path('M-9-67q10 3 23 0m-27 5q16 1 30-1m-21-11-4 7m13-9 3 9', undefined, '#e4c58c', .9);
    path('M-5-56h2m8-1h2m-8 6q3 2 5-1', undefined, '#6e523f', 1.1);
  } else {
    wash(2, 0, 64, 6, '#273b465d');
    path('M-58-19Q-1-22 58-20M-58-9Q-4-11 58-9', undefined, wood, 5);
    path('M-58-20Q-1-23 58-21M-58-10Q-4-12 58-10', undefined, lightWood, 2.2);
    for (let post = -56; post <= 56; post += 28) {
      const tip = -29 + random(-2, 2);
      path(`M${post - 2.5} 0l1 ${tip + 3} 3-3 3 2-1 27Z`, night ? '#9b8766' : '#b88f5a', wood, 1);
      line(post, tip + 4, -1, 21, '#e3c593a6', 1);
      path(`M${post - 3} -21l6 4m-6 0 6-5m-6 10 6 5m-6-1 6-6`, undefined, night ? '#c2ac8c' : '#e4c58c', 1.25);
    }
  }
  context.restore();
}

export function paintVillage(context: CanvasRenderingContext2D, phase: 'day' | 'night', area: Area, teahouses = 0): void {
  const daylight = phase === 'day';
  const { random, choose, vertical, path, oval, wash, line } = brush(context, 38664);

  function mountain(x: number, foot: number, width: number, height: number, ridge: number,
    tones: readonly [string, string, string], texture: number): void {
    const rise = height * .73;
    const top = foot - rise;
    const points = RIDGES[ridge].map(([u, v]): Point => [x + u * width, top + v * rise]);
    const [lx, ly] = points[0];
    const [rx, ry] = points[points.length - 1];
    const [tx, ty] = points[7];
    const [sx, sy] = points[11];
    const outline = `M${x - width} ${foot + 28}Q${lx} ${ly} ${x - width * .47} ${top + rise * .48}C${x - width * .29} ${top + rise * .33} ${tx - width * .19} ${ty} ${tx} ${ty}C${tx + width * .18} ${ty - 8} ${sx - width * .14} ${sy - 5} ${sx} ${sy}Q${x + width * .56} ${top + rise * .65} ${rx} ${ry}L${x + width} ${foot + 28}Z`;
    path(outline, vertical(top, foot, [0, tones[0]], [.49, tones[1]], [1, tones[2]]));
    context.save();
    context.clip(new Path2D(outline));
    context.globalAlpha = texture;
    path(`M${tx} ${ty - 3}Q${tx - width * .021} ${ty + rise * .3} ${x - width * .34} ${foot + 7}H${x - width}V${top - 10}Z`,
      vertical(top, foot, [0, daylight ? '#f3f8ce80' : '#cee7dc54'], [1, '#cee7dc00']));
    path(`M${tx + 5} ${ty}Q${tx + width * .15} ${ty + rise * .31} ${x + width * .05} ${foot + 10}Q${x + width * .47} ${foot - rise * .06} ${x + width * .68} ${foot + 10}L${x + width} ${top}Z`,
      vertical(top, foot, [0, daylight ? '#467c975f' : '#1b3b695e'], [1, '#467c9700']));
    path(`M${tx - width * .07} ${ty + rise * .06}q${-width * .07} ${rise * .08} ${-width * .12} ${rise * .15}m${-width * .12} ${rise * .17}q${-width * .036} ${rise * .052} ${-width * .082} ${rise * .095}`,
      undefined, daylight ? '#e4f3d575' : '#9dcac665', 2.2);
    context.globalAlpha = 1;
    wash(x + width * .07, foot - rise * .035, width * .95, rise * .33, daylight ? '#ecf2cc73' : '#b3d4c759');
    context.restore();
  }

  function sky(): void {
    context.fillStyle = daylight
      ? vertical(TOP, 375, [0, '#67a9d6'], [.4, '#8bcddd'], [.62, '#a5e0df'], [.76, '#c4ece3'], [.9, '#eaf5d2'], [1, '#fff1c6'])
      : vertical(TOP, 375, [0, '#101c39'], [.4, '#192c4f'], [.62, '#29476c'], [.76, '#537c8e'], [.9, '#a0c4bc'], [1, '#d3d8af']);
    context.fillRect(LEFT, TOP, WIDTH, 380 - TOP);
    wash(567, 135, 915, 456, daylight ? '#c7f0db76' : '#8ccccc68', -.13);
    wash(584, 74, 464, 241, daylight ? '#fff0bfa0' : '#e0e7bd88', -.19);
    wash(216, -410, 1070, 225, daylight ? '#d5f2f364' : '#326d8c76', -.27);
    wash(1260, -395, 720, 240, daylight ? '#e4f6f44f' : '#5c94ad47', .2);
    wash(418, -114, 330, 235, daylight ? '#fff0b475' : '#d6efd25e', -.08);
    wash(430, -104, 110, 97, daylight ? '#ffe199c9' : '#f1edd9a8');
    oval(430, -104, 40, 40, daylight
      ? vertical(-144, -64, [0, '#fffbe6'], [.5, '#fff0b8'], [1, '#ffce73'])
      : vertical(-144, -64, [0, '#fff0ca'], [.5, '#e4efda'], [1, '#bcd8c5']));
    if (!daylight) {
      context.save();
      const moon = new Path2D();
      moon.arc(430, -104, 39.5, 0, TAU);
      context.clip(moon);
      wash(444, -98, 28, 10, '#77979467', -.32);
      wash(420, -112, 25, 15, '#aac2ab70', -.47);
      wash(420, -72, 26, 9, '#699d9e71', -.18);
      context.restore();
    }
    // Sample the stars in both phases so every later detail stays in place.
    const starTones = ['#d3e3db64', '#a7ccca3a', '#d8dfc926'];
    for (let i = 0; i < 400; i++) {
      const x = random(LEFT, RIGHT);
      const y = random(TOP, -93);
      const size = random(.3, 1.45);
      const tone = choose(starTones);
      if (!daylight) oval(x, y, size, size * .77, tone);
    }
    // Feathered bands cross the whole panorama, including the upper camera margins.
    for (const [x, y, width, angle] of [[-90,-225,680,-.09],[1190,-188,590,.07],[455,-46,614,-.04],[1350,12,492,-.11],[100,-510,790,-.17],[1070,-654,800,.12]]) {
      wash(x, y, width, 29, daylight ? '#fff7df81' : '#accbd05c', angle);
      for (let mark = 0; mark < 17; mark++) {
        const offset = random(-width * .78, width * .78);
        wash(x + offset, y + offset * angle + random(-17, 17), random(65, 210), random(2, 10), daylight ? '#fff8e447' : '#bed7d526', angle);
      }
    }
  }

  function storyClouds(): void {
    const cloud = 'M-122 4Q-103-12-80-9Q-64-31-37-23Q-21-45 4-32Q31-40 48-18Q77-18 86-3Q108-5 124 8Q42 16-49 13Q-98 12-122 4Z';
    for (const [x, y, size] of [[-146,40,1.23],[119,107,.85],[362,41,.67],[650,93,1],[890,53,.67],[1187,96,1.1],[1506,59,.85]]) {
      context.save();
      context.translate(x, y);
      context.scale(size, size);
      path(cloud, vertical(-34, 15, [0, daylight ? '#fff8d9' : '#acc7c3'], [1, daylight ? '#ebf7dc' : '#829dab']));
      path('M-90 5Q-61-4-38 1Q9 12 57 5Q87 2 110 7Q64 14-9 13Q-62 13-90 5Z', daylight ? '#a9dcd347' : '#506f913a');
      context.restore();
    }
  }

  function mist(x: number, y: number, width: number, depth: number, color: string): void {
    wash(x, y, width, depth, color, -.035);
    for (let i = 0; i < 19; i++) {
      const offset = random(-width * .8, width * .8);
      wash(x + offset, y - offset * .035 + random(-depth * .42, depth * .42), width * random(.1, .39), depth * random(.065, .23), daylight ? '#fff5d144' : '#d9ead72e', -.04);
    }
  }

  function mountains(): void {
    const distant: readonly [string, string, string] = daylight ? ['#a1c7d7', '#b5dad3', '#dceec8'] : ['#668f9e', '#8fb4b4', '#b5ccc2'];
    const middle: readonly [string, string, string] = daylight ? ['#70a6bc', '#90c7be', '#c9e4bc'] : ['#345f76', '#5e9396', '#8db6af'];
    const near: readonly [string, string, string] = daylight ? ['#5c95a6', '#76b8a7', '#afd39b'] : ['#224b60', '#3e797f', '#78a69c'];
    const crag: readonly [string, string, string] = daylight ? ['#54899e', '#65aa9c', '#92c995'] : ['#17384e', '#315f6c', '#5b8e87'];
    for (const [x, base, w, h, ridge] of [[-440,280,315,445,2],[-185,256,150,337,1],[35,264,185,339,3],[290,256,164,277,0],[529,266,139,202,2],[704,268,169,225,1],[913,285,174,331,2],[1158,293,169,326,3],[1401,274,199,371,0],[1645,303,226,381,1],[1820,280,157,387,2]]) {
      mountain(x, base, w, h, ridge, distant, .24);
    }
    mist(585, 181, 970, 106, daylight ? '#fff2c7af' : '#dae6cd9c');
    for (const [x, base, w, h, ridge] of [[-411,324,238,425,0],[-174,334,175,301,1],[102,322,192,424,2],[345,316,154,286,3],[500,330,128,196,1],[783,324,125,210,0],[973,337,149,305,2],[1201,331,218,422,1],[1451,344,159,357,3],[1698,330,224,446,0]]) {
      mountain(x, base, w, h, ridge, middle, .53);
    }
    mist(194, 144, 578, 52, daylight ? '#f2f5d9af' : '#d0e8d39f');
    mist(1098, 186, 558, 62, daylight ? '#e4f2d9b4' : '#cce4d1a6');
    mountain(-255, 373, 224, 478, 0, crag, .84);
    mountain(27, 349, 176, 314, 1, near, .74);
    mountain(270, 330, 156, 206, 2, near, .65);
    mountain(893, 329, 136, 180, 1, near, .69);
    mountain(1320, 390, 222, 363, 3, near, .8);
    mountain(1645, 430, 241, 481, 2, crag, .84);
    // A thin fall follows the left face of the high karst.
    path('M117 100Q111 127 112 151Q108 177 91 196Q82 211 78 243Q73 269 59 295', undefined, daylight ? '#c5f1e480' : '#a6d6cb4e', 5);
    path('M117 100Q113 132 114 148Q108 176 95 193M91 200Q84 214 81 239Q76 271 65 286', undefined, daylight ? '#fff8daca' : '#e0edcf95', 1.6);
    mist(572, 249, 986, 58, daylight ? '#e9f0c7ba' : '#bed9c5ad');
    mist(-124, 295, 471, 70, daylight ? '#cfebc6ae' : '#a8cec4a0');
    mist(1365, 306, 490, 62, daylight ? '#d5ebc5ae' : '#b4d9c4a4');
    for (const [x, y, size] of [[473,20,6],[491,16,8],[508,28,5],[528,25,5],[546,34,4]]) {
      path(`M${x - size} ${y - 2}q${size * .6} -1 ${size} 3q${size * .44} -5 ${size} -4`, undefined, '#304f666f', 1.2);
    }
  }

  function water(): void {
    context.fillStyle = daylight
      ? vertical(575, BOTTOM, [0, '#a4c6a3'], [.078, '#7eafa7'], [.19, '#539b9d'], [.4, '#438891'], [.71, '#367388'], [1, '#2f607d'])
      : vertical(575, BOTTOM, [0, '#719c92'], [.078, '#537f87'], [.19, '#2c6575'], [.4, '#224b65'], [.71, '#152f4c'], [1, '#111f3a']);
    context.fillRect(LEFT, 575, WIDTH, BOTTOM - 575);
    wash(630, 642, 770, 100, daylight ? '#fff0b4ae' : '#b6d8b587', -.016);
    wash(605, 778, 355, 205, daylight ? '#ffeab6a3' : '#96c9b277', -.13);
    wash(543, 942, 458, 254, daylight ? '#b1dbb78d' : '#408b9880', .19);
    wash(1190, 881, 440, 139, daylight ? '#73bcb973' : '#328f9b6c', -.15);
    wash(-24, 893, 385, 202, daylight ? '#3a7f86a5' : '#225262bd', .21);
    wash(1096, 1251, 728, 271, daylight ? '#65a9b77a' : '#38718b70', -.2);
    wash(402, 1200, 419, 117, daylight ? '#aedcc74d' : '#78aaab33', -.12);
    path('M-480 725C-228 684-65 746 119 759C308 773 337 725 459 717C356 743 313 791 133 785C-109 778-248 723-480 770Z',
      vertical(702, 795, [0, '#b1cfb400'], [.66, daylight ? '#d6eec878' : '#87bdb34f'], [1, '#7cb2a800']));
    path('M1760 712C1534 688 1387 743 1243 765C1095 788 1001 766 856 800C1054 783 1111 816 1260 791C1417 767 1550 723 1760 748Z',
      vertical(707, 815, [0, '#acd7c400'], [.68, daylight ? '#cae9ce79' : '#79afad50'], [1, '#75b0ac00']));
    path('M703 688C800 725 749 766 616 790C494 811 392 838 396 874C399 899 460 907 530 915C396 916 328 890 374 850C424 806 553 788 624 769C716 745 744 726 703 688Z',
      vertical(688, 915, [0, '#c8dfc204'], [.45, daylight ? '#fff1b7a0' : '#a4d2b35b'], [.8, daylight ? '#d9eabf78' : '#7ebcb356'], [1, '#79b9b000']));
    const reflectionTones = daylight
      ? ['#fff1bc84', '#fff5d0ba', '#e0ecc05a', '#34777d59']
      : ['#d1eac040', '#aed7c574', '#cee9d428', '#153d5268'];
    const waterTones = daylight
      ? ['#bfe5cc45', '#ace2d15e', '#c9ebd540', '#23647463']
      : ['#97cfcc29', '#86bec443', '#9dd2cf24', '#0a324c6c'];
    const glintTones = daylight
      ? ['#fff7d5df', '#f9e6aead', '#e5f1c58c']
      : ['#d6ead498', '#a9d3b66d', '#cce6c457'];
    for (let i = 0; i < 1500; i++) {
      const x = random(LEFT - 80, RIGHT);
      const y = i < 950 ? random(595, 1020) : random(982, BOTTOM);
      const length = random(6, 65) * (1 + (y - 595) / 890);
      const bend = random(-3, 4);
      const inReflection = Math.abs(x - (655 - (y - 600) * .28)) < 125 + (y - 600) * .38;
      const tones = inReflection ? reflectionTones : waterTones;
      path(`M${x} ${y}q${length * .27} ${bend} ${length * .54} ${bend * .25}t${length * .46} ${bend * -.4}`, undefined, choose(tones), random(.45, 1.9));
    }
    for (let i = 0; i < 53; i++) {
      const y = random(641, 963);
      const x = 666 - (y - 641) * .42 + random(-175, 225);
      const length = random(8, 76);
      line(x, y, length, random(-1.2, .5), choose(glintTones), random(.65, 2));
    }
    path('M-480 815C-349 788-235 805-90 844Q10 873 128 864M1760 874Q1552 915 1444 909T1216 933M-480 1108Q-257 1059 26 1119T425 1142M1760 1192Q1552 1234 1385 1219', undefined, '#abd9d127', 2.4);
    path('M-480 922C-239 869-147 886-16 902Q68 910 170 951Q54 951-32 980Q-234 1003-480 994ZM1760 906C1497 864 1431 938 1281 927Q1199 922 1112 956C1291 956 1409 997 1549 983L1760 1007Z',
      vertical(868, 1009, [0, '#224d6040'], [.53, '#193b535e'], [1, '#335e630a']));
    for (const [x, y, width, height] of [[-38,939,96,31],[33,947,70,21],[104,953,39,13],[1190,966,63,21],[1268,951,86,32],[1351,945,119,38]]) {
      wash(x, y + 2, width * .95, height * .58, '#172f495d');
      rock(x, y, width, height, true);
      path(`M${x - width * .82} ${y + 3}q${width * .48} 1 ${width * .62} 0m${width * .28} 4q${width * .43} 0 ${width * .73} -4`, undefined, '#a2c8b775', 1.1);
    }
  }

  function rock(x: number, y: number, width: number, height: number, moss = false): void {
    context.save();
    context.translate(x, y);
    context.scale(width, height);
    const shoulder = random(-.43, -.19);
    const crown = random(-.28, .05);
    const silhouette = `M-.58 -.04L-.52 -.32 ${shoulder} -.67 ${crown} -.99 .19 -.88 .36 -.63 .56 -.38 .61 -.05 .28 .09 -.33 .08Z`;
    path(silhouette, daylight
      ? vertical(-1, .1, [0, '#bfcca5'], [.37, '#7fa29a'], [1, '#466b73'])
      : vertical(-1, .1, [0, '#85a797'], [.37, '#527982'], [1, '#213c50']));
    context.save();
    context.clip(new Path2D(silhouette));
    path(`M-.66 -.19L${shoulder} -.67 ${crown} -.99 .09 -.81 -.008 -.54 -.25 -.42 -.33 .08Z`, daylight ? '#e0dbab70' : '#91b5a95b');
    path('M.19-.89L.27-.59 .56-.38 .61-.04 .27 .09 .10-.22 .19-.49Z', '#142e485e');
    path(`M${crown} -.95L.10 -.82 .01 -.56-.24 -.43M-.48 -.31L-.27 -.32-.09 -.43 .07 -.42M.19 -.82L.14 -.59 .18 -.48 .07 -.28 .16 -.12`, undefined, daylight ? '#fff1c480' : '#b3caba70', .018);
    path('M-.3-.69L-.2-.63-.25-.54M.24-.47L.37-.33 .31-.28 .43-.15M-.57-.14L-.31-.22-.2-.15', undefined, '#203c4d9e', .025);
    for (let i = 0; i < 22; i++) {
      const sx = random(-.51, .5);
      const sy = random(-.92, .06);
      line(sx, sy, random(.015, .19), random(-.12, .03), choose(['#c4d5bd63', '#213b4a70', '#608389aa']), random(.006, .018));
    }
    if (moss) {
      const mossTones = daylight
        ? ['#a5b669db', '#67945fd9', '#dfd68ca1', '#497c63bf']
        : ['#789666c0', '#497a64cc', '#b3bc766e', '#365b59ad'];
      for (let i = 0; i < 24; i++) {
        const sx = random(-.48, .36);
        oval(sx, -.83 + Math.abs(sx) * 1.05 + random(-.10, .08), random(.02, .11), random(.008, .038), choose(mossTones), -.18);
      }
    }
    context.restore();
    context.restore();
  }

  function grass(x: number, y: number, size: number): void {
    for (let blade = 0; blade < 7; blade++) {
      const dx = random(-size, size);
      const h = random(.27, 1) * size;
      path(`M${x + random(-3, 3)} ${y}q${dx * .38} ${-h * .65} ${dx} ${-h}`, undefined,
        choose(['#345d56bc', '#537c61c7', '#a1a9758d', '#b6bf8a93']), random(.55, 1.8));
    }
  }

  function tree(x: number, y: number, size: number, blossom: boolean, lean: number): void {
    context.save();
    context.translate(x, y);
    context.scale(size * lean, size);
    wash(9, 1, 61, 13, '#1b3e495e');
    const bark = vertical(-135, 5, [0, daylight ? '#ac8262' : '#786373'], [.58, daylight ? '#8d6650' : '#645564'], [1, daylight ? '#634a43' : '#433f52']);
    path('M-21 3Q-9-7-9-33Q-12-61 6-86Q14-100 3-126L11-137Q34-118 29-89Q47-101 57-124L65-119Q49-90 26-77Q10-63 12-34Q12-11 20-3L31 3Q17 8 4 2Q-8 7-21 3Z', bark, daylight ? '#705240' : '#474754', 2.3);
    path('M-4-43Q-16-66-35-73Q-55-82-65-108L-56-114Q-45-89-25-86Q-35-99-37-114L-29-115Q-24-92-8-82Q4-70 2-61M19-74Q43-88 60-84Q77-87 89-100L96-96Q82-75 62-75Q41-75 20-61', bark);
    path('M-14 1Q-5-7-5-27Q-7-57 12-77Q30-103 13-121M3-63Q-13-78-32-81Q-45-86-53-101M31-78Q51-81 61-79', undefined, daylight ? '#e1b27a' : '#9c8583', 2.7);
    const palette = blossom
      ? (daylight ? ['#995b7a', '#d77e97', '#f6a6a8', '#ffd2b8'] : ['#655273', '#ab749a', '#d69bad', '#efbcae'])
      : (daylight ? ['#4c825f', '#77b460', '#aed378', '#d4e99e'] : ['#396d66', '#57945f', '#86ae79', '#b4cea0']);
    const crown = 'M-99-86Q-116-103-103-117Q-97-130-78-129Q-76-147-56-149Q-45-165-23-158Q-7-181 18-171Q36-177 49-161Q72-165 83-147Q107-146 111-126Q126-115 115-97Q121-83 103-75Q89-62 69-72Q53-61 30-72Q9-58-11-70Q-32-59-50-74Q-78-64-99-86Z';
    path(crown, vertical(-175, -66, [0, palette[2]], [.56, palette[1]], [1, palette[0]]), palette[0], 2.6);
    path('M-102-103Q-105-116-87-120Q-79-131-69-126Q-65-150-42-147Q-34-158-20-149Q-8-170 17-165Q36-171 47-151Q70-159 82-137Q101-139 104-123Q89-131 79-118Q63-129 49-116Q26-132 6-116Q-15-125-37-108Q-51-121-65-107Q-83-116-102-103Z', palette[2]);
    path('M-92-89Q-80-84-62-86Q-50-91-41-87Q-25-73-7-79Q11-87 24-82Q44-72 59-78Q66-89 82-84Q98-80 112-95Q110-79 96-74Q83-65 69-73Q53-61 30-72Q9-58-11-71Q-31-60-50-74Q-76-66-92-89Z', `${palette[0]}87`);
    path('M-82-120q7-9 17-8m19-15q10-9 22-5m14-5q12-13 26-12m18 26q13-6 27 0m-96 24q16-7 29-4m69 3q11-7 21-4m-72 15q11-6 23-3', undefined, palette[3], 3.2);
    for (let i = 0; i < 23; i++) {
      const px = random(-88, 96);
      const py = random(-126, -90) + Math.abs(px) * .13;
      const width = random(1.1, 4.1);
      oval(px, py, width, width * .5, choose([`${palette[3]}ad`, `${palette[1]}a6`, `${palette[0]}4d`]), random(-.54, .15));
      if (blossom && i % 3 === 0) oval(px + 2, py + 13 + random(0, 26), 1.65, .83, palette[3], -.55);
    }
    context.restore();
  }

  function paving(x: number, y: number, width: number, depth: number, rows: number): void {
    for (let row = 0; row < rows; row++) {
      const py = y + row * depth / rows;
      const spread = width * (.68 + .32 * (row + 1) / rows);
      const pieces = row % 2 ? 4 : 3;
      for (let piece = 0; piece < pieces; piece++) {
        const px = x - spread / 2 + piece * spread / pieces + random(-1.5, 1.5);
        const w = spread / pieces - random(2, 4);
        const h = depth / rows - random(1.6, 3.7);
        path(`M${px} ${py + h * .35}l${w * .19} ${-h * .35} ${w * .68} ${random(-.7, 1.4)} ${w * .13} ${h * .7} ${-w * .23} ${h * .3} ${-w * .71} ${h * .03}Z`,
          choose(['#a2a99b', '#b4b5a2', '#979f94', '#afb1a0']), '#626e665b', .75);
        line(px + w * .23, py + .8, w * .49, .6, '#e0d5b482', .85);
      }
    }
  }

  function fence(x1: number, y1: number, x2: number, y2: number, posts: number): void {
    path(`M${x1} ${y1 - 16}L${x2} ${y2 - 16}M${x1} ${y1 - 7}L${x2} ${y2 - 7}`, undefined, '#4a5551', 4);
    path(`M${x1} ${y1 - 17.5}L${x2} ${y2 - 17.5}M${x1} ${y1 - 8}L${x2} ${y2 - 8}`, undefined, '#a8a28a', 1.5);
    for (let i = 0; i <= posts; i++) {
      const x = x1 + (x2 - x1) * i / posts;
      const y = y1 + (y2 - y1) * i / posts;
      path(`M${x - 3} ${y}v-22l3-4 3 3v22Z`, '#55615a');
      line(x - 1.6, y - 21, 0, 17, '#c0b294', 1.1);
    }
  }

  function farmSky(): void {
    const halo = daylight ? '#fff1bc7d' : '#a8d5cc63';
    wash(624, 55, 272, 113, halo, -.12);
    if (daylight) {
      wash(625, 72, 86, 81, '#fff2b6a7');
      oval(625, 72, 34, 34, vertical(38, 107, [0, '#fff6cc'], [1, '#ffda8c']));
      return;
    }
    // The moon sits in the valley opening between the two central karsts.
    wash(627, 62, 55, 51, '#def2c479');
    oval(627, 62, 19, 19, vertical(43, 81, [0, '#ffffd7'], [.67, '#edecc1'], [1, '#b9cdb7']));
    wash(632, 66, 12, 4, '#809f9c58', -.31);
    wash(620, 54, 7, 5, '#9cb4a561', .29);
    for (const [x, y, size] of [[195,36,1.2],[367,20,1.1],[413,50,.7],[532,23,1.1],[576,48,.9],[709,25,1.45],[740,50,.85],[824,15,1.15],[1047,37,1.2]]) {
      oval(x, y, size, size, '#f3ebc193');
    }
  }

  function farmTerrain(): void {
    const shore = `M${LEFT} 693C-250 704-102 643 44 672C182 703 248 655 382 678C471 693 587 667 691 667C834 659 873 688 997 669C1082 653 1154 673 1247 682C1446 704 1555 672 ${RIGHT} 680`;
    const bank = `${shore}V311C1586 325 1406 241 1243 262C1075 273 1045 250 899 265C769 284 693 239 557 264C449 280 365 237 235 258C107 275-21 267-146 295Q-316 305 ${LEFT} 375Z`;
    path(shore, undefined, daylight ? '#315b623d' : '#172f4b47', 55);
    path(shore, undefined, daylight ? '#4b79766b' : '#35596770', 41);
    path(shore, undefined, daylight ? '#7da49387' : '#628f886b', 24);
    path(shore, undefined, daylight ? '#d1cba38f' : '#a8b39589', 8);
    path(bank, daylight
      ? vertical(245, 694, [0, '#79ac70'], [.23, '#8db96f'], [.49, '#acd17a'], [.82, '#a8cc72'], [.94, '#8ab76d'], [1, '#659b6a'])
      : vertical(245, 694, [0, '#365b57'], [.23, '#4d7163'], [.49, '#687d68'], [.82, '#6c8168'], [.94, '#557368'], [1, '#394f56']));
    context.save();
    context.clip(new Path2D(bank));
    const meadow = 'M46 382C131 331 246 326 340 320Q444 311 500 343C513 398 500 452 518 510Q466 572 324 553C213 544 171 572 104 540C48 506 26 456 46 382Z';
    path(meadow, vertical(325, 562, [0, daylight ? '#929c665a' : '#68836a55'], [.5, daylight ? '#cfbd824f' : '#a1a08450'], [1, '#c6ad7d00']));
    wash(269, 422, 238, 122, daylight ? '#d9c88985' : '#b0ab7971', -.045);
    wash(277, 540, 223, 18, daylight ? '#667e4f72' : '#3d5d537a', -.11);
    wash(659, 382, 196, 84, daylight ? '#a9b178a5' : '#82997992', -.1);
    wash(1015, 472, 270, 86, daylight ? '#bdb980a0' : '#85957993', -.09);
    wash(781, 593, 296, 62, daylight ? '#c6c78f8a' : '#a0ad8178', .04);
    wash(1205, 619, 245, 39, daylight ? '#6e8b587b' : '#44706673', -.06);
    wash(133, 633, 238, 26, daylight ? '#c1b58470' : '#8c9d7a70', .03);
    wash(383, 297, 362, 47, daylight ? '#395f5475' : '#28484c86', -.015);
    wash(1194, 318, 229, 50, daylight ? '#40694e80' : '#24474d8c', .14);
    const marks = daylight ? ['#5b9b5f50', '#dae48883', '#f3eeaa72', '#78b27468'] : ['#3c62546e', '#a8ae7990', '#c6bd9252', '#3e635c7b'];
    for (let mark = 0; mark < 1450; mark++) {
      const x = mark < 1150 ? random(0, 1280) : random(LEFT, RIGHT);
      const y = random(258, 692);
      const scale = y > 560 ? 1.28 : 1;
      oval(x, y, scale * random(.35, 5.9), scale * random(.2, 1.45), choose(marks), random(-.34, .22));
    }
    for (const sweep of [
      'M-60 350C66 315 166 325 255 299M380 297Q446 279 567 302',
      'M97 534Q214 557 336 544Q410 560 474 539M90 546Q168 576 275 554',
      'M535 366Q602 347 688 362M719 357Q791 327 840 335',
      'M742 638Q871 648 971 626Q1067 612 1126 627M1083 638Q1140 626 1207 648',
    ]) {
      path(sweep, undefined, daylight ? '#d7cc8c67' : '#a8b78e64', 2.8);
    }
    context.restore();
  }

  function farmRoad(): void {
    const road = `M${LEFT} 611C-276 629-162 615-48 594C18 582 72 568 146 576C300 592 387 580 486 558C567 540 614 520 689 513C788 511 877 509 968 504C1097 502 1122 513 1229 530Q1492 583 ${RIGHT} 517V567Q1512 637 1229 580C1138 564 1060 552 970 554C867 553 799 565 702 562C617 560 561 594 503 610C386 642 287 639 152 627C47 620-6 628-66 637Q-238 671 ${LEFT} 658Z`;
    const field = 'M446 586C479 562 503 537 502 501C501 472 511 456 510 427C507 393 511 354 527 328Q539 323 537 339C528 374 537 402 536 437C536 470 521 494 530 514C544 540 544 557 523 575Q490 607 446 586Z';
    const aisle = 'M132 490Q152 476 191 474Q261 466 328 474C368 479 405 464 449 465Q476 464 509 477L510 491Q478 477 458 475C415 470 369 491 328 487C278 481 265 481 217 482Q174 472 132 490Z';
    const footpaths = 'M289 578C285 550 279 516 286 491C294 457 303 435 298 412C294 394 303 377 312 362C304 394 306 401 312 414C322 442 310 473 299 493C291 513 295 546 305 574Z M120 404C163 390 205 398 238 397C284 395 329 391 368 392Q420 392 462 388Q423 400 372 400C331 400 279 405 236 404C191 403 153 401 120 404Z';
    const wellLane = 'M585 563C619 539 614 509 618 477C619 450 630 422 653 413C671 409 678 431 705 439C750 452 764 437 789 422L831 450C798 469 745 472 698 465C662 460 651 474 651 497C651 527 674 527 704 545Z';
    const drive = 'M854 543C898 529 906 484 914 463C921 443 913 431 920 411L980 408Q980 449 981 464C982 498 1007 520 1043 535Q947 558 854 543Z';
    const yard = 'M745 405C765 376 808 372 832 362Q928 346 1003 357C1072 359 1119 376 1130 406Q1147 441 1105 454C1040 472 995 461 952 467C888 475 851 463 816 467Q758 461 745 434Z';
    const warmEarth = daylight
      ? vertical(343, 638, [0, '#e6c783'], [.35, '#f4d69a'], [.64, '#f4d99c'], [.86, '#f7dca2'], [1, '#e8bc7f'])
      : vertical(343, 638, [0, '#7d826a'], [.35, '#92947b'], [.64, '#9e997e'], [.86, '#a6a086'], [1, '#878e76']);
    const mainTracks = `${road} ${field} ${wellLane} ${drive} ${yard}`;
    path(mainTracks, undefined, daylight ? '#84ae6550' : '#9b99764a', 12);
    path(mainTracks, undefined, daylight ? '#b98a5a75' : '#87917273', 5);
    context.save();
    // Shared winding keeps the overlapping branches and courtyard on one surface.
    const surface = new Path2D(`${mainTracks} ${aisle} ${footpaths}`);
    context.fillStyle = warmEarth;
    context.fill(surface);
    context.clip(surface);
    wash(264, 599, 265, 20, daylight ? '#f9dca080' : '#d8c9a155', .02);
    wash(692, 538, 273, 20, daylight ? '#f8dfa471' : '#c5bb9f59', -.11);
    wash(1026, 525, 248, 19, daylight ? '#f5dba474' : '#cfbea762', .071);
    wash(952, 415, 163, 50, daylight ? '#f6d59f7c' : '#d4ad7975', -.025);
    wash(516, 489, 16, 88, daylight ? '#efe0a576' : '#c6bc9455', .18);
    const grit = daylight ? ['#a08b6260', '#f0d4a381', '#8c7e5859', '#b392674e'] : ['#5d6b645d', '#c8c2a385', '#68695168', '#d0b78a43'];
    for (let mark = 0; mark < 1850; mark++) {
      const x = random(LEFT, RIGHT);
      const y = random(318, 654);
      const width = random(.4, 4.9);
      oval(x, y, width, width * random(.12, .38), choose(grit), random(-.19, .21));
    }
    for (const rut of [
      'M-48 623C26 611 92 601 156 609Q339 633 471 588M499 584Q533 576 572 563T689 536',
      'M93 589q43-2 92 4m31 2q118 15 237-16m289-54q128-7 222-11t200 11',
      'M790 548q71-2 104-5m138-2q77 1 158 18m28 5q69 14 138 18',
      'M512 530q7-27 8-59m-7-16q4-23 3-43m118 119q-7-21-5-40m291-9q5-12 6-30',
    ]) {
      path(rut, undefined, daylight ? '#997b4a47' : '#5d68534d', 1.75);
    }
    context.restore();

    function cobbles(cx: number, cy: number, rx: number, ry: number, count: number): void {
      const stones = daylight ? ['#b9b097', '#a9aa92', '#c4b69a', '#a6a38b', '#a6ad9a'] : ['#8b9386', '#839087', '#a19780', '#758881', '#95978b'];
      for (let mark = 0; mark < count; mark++) {
        const angle = random(0, TAU);
        const radius = Math.sqrt(random());
        const x = cx + Math.cos(angle) * radius * rx;
        const y = cy + Math.sin(angle) * radius * ry;
        const w = random(2.9, 10.1);
        const h = random(1.35, 3.95);
        path(`M${x - w} ${y}l${w * .28} ${-h * .82} ${w * 1.28} ${-h * .18} ${w * .52} ${h * .84} ${-w * .3} ${h * 1.1} ${-w * 1.35} ${h * .18}Z`, choose(stones), '#646c5f70', .66);
        line(x - w * .56, y - h * .54, w * .78, -h * .09, '#f0dcb477', .7);
      }
    }
    cobbles(648, 433, 54, 17, 36);
    cobbles(950, 411, 104, 29, 91);
    cobbles(951, 457, 38, 17, 25);
    cobbles(518, 475, 20, 15, 13);
    cobbles(1173, 536, 40, 12, 15);
  }

  function farmFlowers(x: number, y: number, span: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const px = x + random(-span, span);
      const py = y + random(-7, 7);
      const height = random(3.5, 12);
      const bend = random(-4, 5);
      path(`M${px} ${py}q${bend * .26} ${-height * .7} ${bend} ${-height}`, undefined, daylight ? '#546f4a' : '#466b60', .9);
      oval(px + bend * .36 - 1.4, py - height * .42, 2.2, .78, daylight ? '#698848' : '#5b8064', .45);
      oval(px + bend, py - height, random(1.1, 2.5), random(.8, 1.7), choose(daylight ? ['#e3ba5f', '#eee0bc', '#d7a58c'] : ['#b1a96e', '#bec2a0', '#b6918a']), -.25);
    }
  }

  function waterwheel(): void {
    context.save();
    context.translate(1098, 678);
    context.scale(.88, .88);
    wash(1, 22, 79, 16, daylight ? '#346c756d' : '#173a574e');
    path('M-54-20l32-26 33 6-12 10-20-2-28 24Z', '#584d42', '#3e4141', 1.5);
    path('M-54-20l31-26 34 6-7 6-25-3-31 23Z', daylight ? '#b18f63' : '#8b7e67', '#584d43', 1.1);
    path('M-48-19l26-22 27 4m-30-1-1 21', undefined, '#dbbe846e', 1.25);
    path('M-8-34q-7 15-3 31l-6 29 4 7 8-28q-3-18 5-35Z', daylight ? '#91c7aeab' : '#77b0af8a');
    path('M-50-7l23-16 11 1-24 22-6 18-9-1Z M43-21l5 5-2 34-7 1Z', '#5b5546', '#434944', 2);
    path('M-46-8l-5 20m95-25-1 27', undefined, '#ccb38780', 1.6);
    path('M-37-8C-35-30-12-46 11-42C34-39 45-20 41 3C36 29 18 39-4 36C-26 34-41 20-37-8ZM-28-7C-30 12-18 25-3 27C15 30 29 18 33 0C35-17 24-32 9-34C-10-36-24-24-28-7Z',
      vertical(-44, 38, [0, '#b5986b'], [.47, '#8a7054'], [1, '#64594b']), '#544940', 1.3);
    for (let spoke = 0; spoke < 10; spoke++) {
      const angle = spoke * TAU / 10 - .07;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      line(1, -3, x * 33, y * 35, '#725c46', 4.8);
      line(0, -4, x * 31, y * 33, '#baa173', 1.3);
      context.save();
      context.translate(2 + x * 39, -3 + y * 39);
      context.rotate(angle);
      path('M-4-5H7L8 4-4 6Z', daylight ? '#af8e64' : '#8f8169', '#544b43', 1);
      line(-2, -2, 7, -.6, '#d2b888', .8);
      context.restore();
    }
    oval(1, -3, 8, 6.5, '#5d5047');
    oval(1, -5, 4.5, 3.4, '#ba9e75');
    path('M-38-10C-32-35-15-45 12-42Q34-37 40-16', undefined, '#dbbd858f', 1.7);
    path('M-63 29q20-5 37-2m36 11q29 3 51-7m-18 10 18-2m-95-4q14-4 30-2', undefined, daylight ? '#d9eadab3' : '#b0d8caab', 1.5);
    for (const [x, y] of [[-18,22],[-12,28],[-5,31],[9,34],[17,31],[24,27]]) {
      oval(x, y, random(1, 3.7), random(.6, 1.5), '#d1e5d0aa');
    }
    context.restore();
  }

  function farm(): void {
    farmTerrain();
    // Low brush softens the distant terrace into the mountain haze.
    for (const [cx, cy, span] of [[29,280,87],[226,265,79],[400,275,67],[611,266,83],[800,281,81],[1103,273,82],[1267,281,96]]) {
      wash(cx, cy - 4, span, 23, daylight ? '#95a87d85' : '#70908972', -.065);
      for (let i = 0; i < 31; i++) {
        const x = cx + random(-span, span);
        const y = cy + random(-13, 9) + Math.abs(x - cx) * .085;
        const r = random(4, 16);
        oval(x, y, r, r * random(.23, .57), choose(daylight ? ['#6d9a7866', '#8baf887d', '#a8b58169'] : ['#4f817559', '#63907768', '#8ba5905e']), -.15);
      }
    }
    farmRoad();
    // Vegetation follows rises and boundaries, leaving the working yards open.
    for (const [x, y, w, h] of [[-137,367,182,74],[-25,338,106,47],[87,328,46,22],[544,326,59,23],[586,313,38,17],[754,326,64,24],[808,325,42,21],[1147,371,72,29],[1276,419,122,67],[1450,427,133,59],[-26,683,76,35],[97,677,45,19],[338,683,43,16],[708,673,52,18],[994,675,52,21],[1164,692,54,23],[1273,696,78,32],[1450,703,93,41]]) {
      wash(x, y - 1, w * .78, h * .32, '#2e4a4e69');
      rock(x, y, w, h, true);
    }
    for (const [x, y, span, count] of [[77,346,31,17],[91,508,27,17],[127,553,35,19],[238,551,35,16],[455,551,24,14],[560,418,20,13],[577,486,28,17],[714,408,24,13],[757,459,25,14],[1088,469,24,15],[1122,398,35,21],[1161,502,30,17],[875,626,63,25],[371,661,50,29],[946,661,33,16],[1206,660,37,19]]) {
      for (let blade = 0; blade < count; blade++) grass(x + random(-span, span), y + random(-9, 9), random(2.6, 9));
      farmFlowers(x, y, span * .83, Math.round(count / 2));
    }
    for (let i = 0; i < 100; i++) {
      const x = random(LEFT, RIGHT);
      const y = random(650, 674);
      grass(x, y, random(3, 12));
    }
    tree(-85, 367, 1.24, false, -1);
    tree(62, 335, .72, true, -1);
    tree(527, 318, .76, false, 1);
    tree(754, 327, .91, true, -1);
    tree(1117, 357, .77, false, 1);
    tree(1261, 426, 1.14, true, 1);
    tree(1458, 417, 1.18, false, -1);
    tree(-58, 682, .67, true, -1);
    tree(1322, 691, .72, false, 1);

    fence(85, 342, 132, 315, 2);
    fence(132, 315, 280, 306, 6);
    fence(280, 306, 462, 308, 7);
    fence(462, 308, 495, 324, 1);
    fence(85, 342, 93, 397, 3);
    fence(92, 433, 81, 487, 3);
    fence(74, 518, 111, 543, 2);
    fence(1100, 380, 1149, 400, 3);
    fence(1149, 400, 1138, 434, 2);

    // Courtyard step faces and a warm threshold lead to the interactive feet at (955, 420).
    wash(955, 396, 84, 29, daylight ? '#94765a5c' : '#daa56c69');
    for (let step = 4; step >= 0; step--) {
      const width = 58 + step * 5;
      const y = 384 + step * 6;
      const edge = 955 - width / 2;
      path(`M${edge} ${y}l4-6h${width - 8}l4 6v4h${-width}Z`,
        vertical(y - 6, y + 4, [0, daylight ? '#ccc3a7' : '#aaa390'], [.58, daylight ? '#a8ac9d' : '#83968f'], [.61, daylight ? '#848e86' : '#667e7a'], [1, daylight ? '#657977' : '#536c70']), '#63726d', .9);
      const joint = 955 + (step % 2 ? -9 : 11);
      path(`M${joint} ${y - 5}v8m${-width * .28} -5 0 5`, undefined, '#5e6a62a8', .8);
      line(edge + 4, y - .5, width - 8, 0, '#e5d9b3a6', 1);
      path(`M${edge + 7} ${y - 3}l${10 + step * 2} -.6m${width * .51} 1.4 8-.3m-7 3 5 .4`, undefined, '#546d675e', .75);
    }
    context.save();
    context.translate(955, 381);
    context.scale(1.13, 1);
    building(0, 0, .83, true);
    context.restore();
    farmYardProps();
    waterwheel();
  }

  function farmYardProps(): void {
    function jar(x: number, y: number, size: number): void {
      context.save();
      context.translate(x, y);
      context.scale(size, size);
      wash(3, 1, 14, 5, '#324b475f');
      path('M-5-19Q-11-16-12-10Q-12-3-7 0Q0 3 7 0Q13-5 11-12Q10-16 5-19Z',
        vertical(-19, 1, [0, '#bf9b77'], [.48, '#946f5d'], [1, '#645455']), '#5e4e4d', 1.15);
      oval(0, -19, 6.6, 2.2, '#bd9b78');
      oval(0, -19, 4.2, 1, '#4d4746');
      path('M-9-13Q-1-8 9-13m-18 3q8 4 18 0', undefined, '#ddaa80a3', 1);
      context.restore();
    }
    jar(872, 388, 1);
    jar(854, 392, .67);
    jar(1060, 389, 1.2);
    jar(1078, 393, .76);
    jar(570, 353, .67);
    wash(552, 354, 32, 8, '#31484564');
    path('M530 345l12-9 26 1 1 13-10 7-28-1Z', '#715642', '#4c463e', 1.2);
    path('M530 345l12-9 26 1-10 9Z', '#c4a06c', '#554a42', 1);
    path('M531 347l28 1 9-7m-37 10 27 1m1-6v10m-23-9 1 9m17-9v9', undefined, '#ae8e65', 1);
    // A rake and a spade lean against the tool box at the field's back edge.
    path('M540 344l14-48m0 51 22-37', undefined, '#665748', 3.8);
    path('M539 344l14-47m0 50 22-37', undefined, '#c1a572', 1.25);
    path('M543 296l22 6m-21-6-2 5m8-3-2 5m8-3-2 5m9-4-2 6', undefined, '#5d7774', 2);
    path('M570 312l7-13 8 4-3 8-5 4Z', '#7d9089', '#505f5f', 1.2);
    path('M578 301l5 3-3 7', undefined, '#c2c3a8', .9);

    // Stone lantern by the eastern exit, just behind the road shoulder.
    context.save();
    context.translate(1173, 513);
    wash(2, 0, 22, 6, '#354f465e');
    path('M-10 0l2-5h16l3 5Z M-4-5l1-20h6l2 20Z M-9-37h18v13H-9Z', '#77887d', '#526560', 1.25);
    path('M-10-24h20l2 4h-24Z M-14-36q7-3 12-11h4q4 7 12 11-4 5-14 4-10 1-14-4Z', '#9caa91', '#546c66', 1.25);
    path('M-5-32h4v7h-4Zm7 0h3v7H2Z', daylight ? '#b69956' : '#f8c275');
    if (!daylight) wash(0, -28, 19, 14, '#ffb9604f');
    context.restore();
  }

  const roofEdge = 'M-130-105Q-115-95-99-110Q-75-135-68-154Q-32-145 0-147Q35-145 68-154Q76-128 99-109Q116-94 131-105Q130-85 110-80Q65-69 0-74Q-68-70-115-81Q-128-86-130-105Z';

  function roof(tint: 'jade' | 'slate' | 'plum'): void {
    const tones = {
      jade: daylight ? ['#86cda9', '#45a99a', '#277985', '#265b65'] : ['#6eb0a4', '#3e8c8a', '#285e76', '#244b62'],
      slate: daylight ? ['#8ccbc9', '#429eaa', '#2b6f84', '#2b596e'] : ['#649aae', '#387686', '#2a506d', '#283f5d'],
      plum: daylight ? ['#c29bc2', '#9d74a8', '#6b517e', '#574062'] : ['#a186b2', '#825f99', '#593e73', '#483656'],
    }[tint];
    path(roofEdge, vertical(-153, -75, [0, tones[0]], [.45, tones[1]], [.85, tones[2]], [1, tones[3]]), tones[3], 2.8);
    context.save();
    context.clip(new Path2D(roofEdge));
    path('M-114-84Q-79-119-68-151Q-40-143-6-148L-20-73Z', '#e4f0b934');
    path('M22-148Q47-141 69-152Q86-116 117-81L64-74Z', '#38476535');
    for (let rafter = -8; rafter <= 8; rafter++) {
      const top = rafter * 8.4;
      const end = rafter * 15.3;
      const tipY = -73 - rafter ** 2 * .19;
      path(`M${top} -152Q${top * 1.04} -114 ${end} ${tipY}`, undefined, `${tones[3]}ba`, 3.15);
      path(`M${top - 2.15} -149Q${top * 1.04 - 1.8} -114 ${end - 2.1} ${tipY}`, undefined, '#d7edbe85', 1.4);
    }
    for (let row = 0; row < 5; row++) {
      const y = -141 + row * 13.9;
      const w = 72 + row * 12;
      path(`M${-w} ${y - 7}Q0 ${y + 6} ${w} ${y - 7}`, undefined, `${tones[3]}a0`, 1.8);
    }
    context.restore();
    path('M-128-101Q-119-86-105-88M129-102Q123-88 109-88M-114-80Q-67-70 0-74Q65-70 111-80', undefined, tones[0], 3.1);
    path('M-73-155Q-34-142 0-146Q39-143 73-156', undefined, tones[3], 5);
    path('M-73-157Q-34-146 0-149Q39-146 72-158', undefined, daylight ? '#f7e8ad' : '#b3c8af', 2.4);
    path('M-70-154q-7-4-5-9q3 7 10 7M69-155q7-5 6-10q-4 7-10 8M-4-148l4-10 5 10', tones[0], tones[3], 1.65);
  }

  function lantern(x: number, y: number, size: number): void {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    wash(0, 0, 32, 34, '#f6a6536b');
    path('M0-26v18m0 17v8m-2 0h4', undefined, '#c59762', 1);
    path('M-4-10Q-10-5-8 3Q-8 9-4 10H4Q9 8 9 1Q9-6 4-10Z', vertical(-10, 10, [0, '#f6bd70'], [.44, '#ffc67a'], [.8, '#df783e'], [1, '#963f35']), '#743d3c');
    path('M-3-9Q-6 0-3 9M3-9Q6 0 3 9', undefined, '#ad5d3b91', .8);
    path('M-5-10h10m-10 20h10', undefined, '#e5ba77', 1.8);
    context.restore();
  }

  function lattice(x: number, y: number, w: number, h: number): void {
    wash(x + w / 2, y + h / 2, w * .92, h * .92, '#ed9f5352');
    path(`M${x} ${y}h${w}v${h}h${-w}Z`, vertical(y, y + h, [0, '#9c603f'], [.35, '#df9d5e'], [.78, '#f3bc78'], [1, '#a66244']), '#382f35', 3.4);
    path(`M${x + 3} ${y + 3}h${w - 6}v${h - 6}h${6 - w}Z`, undefined, '#f6cd89a1', 1);
    for (let column = 1; column < 4; column++) line(x + w * column / 4, y, 0, h, '#624238', 1.35);
    for (let row = 1; row < 5; row++) line(x, y + h * row / 5, w, 0, '#624238', row === 2 ? 2.1 : .9);
  }

  function building(x: number, y: number, scale: number, main: boolean): void {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    wash(9, -5, 147, 24, '#263f476e');
    if (main) {
      context.save();
      context.translate(21, -116);
      context.scale(.69, .77);
      path('M-92-92H91V-15H-92Z', vertical(-93, -12, [0, '#9d7861'], [.52, daylight ? '#e9b67e' : '#c0896c'], [1, '#966957']), '#795649', 2.4);
      path('M-82-90v71m29-71v71m105-71v71m29-71v71M-90-71H89', undefined, '#8b604c', 5);
      lattice(-38, -64, 30, 31);
      lattice(9, -64, 30, 31);
      roof('slate');
      context.restore();
    }
    path('M-96-87H94L115-98V-14L96-1H-96Z', vertical(-92, -1, [0, '#a67861'], [.29, daylight ? '#e8b17c' : '#bb8973'], [.64, daylight ? '#f5d89f' : '#dab792'], [1, '#ba8866']), '#765648', 2.8);
    path('M95-85l20-13v82L95-2Z', daylight ? '#b77756' : '#8b5e56', '#79574b', 1.25);
    path('M-99-12H99l18-9v10L100 1H-100Z', '#8b6453');
    path('M-106-4H102L116-13v7L103 6H-106Z', vertical(-5, 7, [0, '#d3c49d'], [1, '#8d9b86']), '#617c70', 1.7);
    path('M-102-2H102m-84 7h33m-110 0h28m113 0h18', undefined, '#f6e0a9a0', 2);
    path('M-100-83H98v11h-198Z M-97-79h9v67h-9Z M88-79h9v67h-9Z M-52-79h7v66h-7Z M45-79h7v66h-7Z M-96-18h190v6H-96Z', '#a66b50', '#775348', 1.4);
    path('M-94-72v55m46-53v53m96-53v53m43-53v53M-95-76H93', undefined, '#efbd82', 1.8);
    lattice(-85, -65, 31, 33);
    lattice(54, -65, 31, 33);
    path('M-31-13v-36Q-30-74 0-75Q30-74 31-49v36Z', '#795148', '#694b41', 2.6);
    path('M-24-13v-35Q-23-68 0-68Q23-68 24-48v35Z', vertical(-67, -13, [0, '#d39c70'], [.6, '#b3775f'], [1, '#9e6055']), '#6f504a', 1.5);
    path('M-18-27v-20Q-17-60-4-62v35Zm22 0v-35q13 2 14 15v20ZM-18-22h14v8h-14Zm22 0h14v8H4Z', undefined, '#825147', 1.6);
    path('M0-65v50m-13-38v23m25-24v24', undefined, '#edb279', 1.8);
    path('M-17-58q3 4 1 12m8-11-1 13m17-14q-2 4 0 10m9-4-1 8m-34 20v6m35-7 1 6', undefined, '#d8aa774f', .8);
    oval(-4, -31, 1.5, 1.7, '#e6b677');
    oval(4, -31, 1.5, 1.7, '#e6b677');
    for (let i = 0; i < 44; i++) {
      const px = random(-94, 91);
      const py = random(-27, -19);
      line(px, py, random(1, 6), 0, '#c9aa8a56', .62);
    }
    roof(main ? 'slate' : 'jade');
    if (!main) {
      path('M-20-78H20l-2 11h-36Z', '#795146', '#d0ac76', 1);
      path('M-10-73h6m4 0h2m3 0h4', undefined, '#e4c58b', 1);
    }
    lantern(-37, -47, 1);
    lantern(36, -47, 1);
    wash(-35, 2, 34, 9, '#f9bc7165');
    wash(34, 2, 32, 8, '#f9bc715c');
    context.restore();
  }

  const ink = '#243c36';
  const stone = '#344e54';
  const celadon = '#446e61';
  const clay = '#845a43';
  const wheat = '#d8ab69';
  const cinnabar = '#9d4636';

  function districtSkyline(peaks: readonly (readonly [number, number, number, number, number])[]): void {
    const far: [string, string, string] = daylight ? ['#8eacaa', '#aac8b9', '#e4e6c7'] : ['#5c8592', '#80a3a1', '#bed0be'];
    const near: [string, string, string] = daylight ? ['#577e78', '#7fa68e', '#b9ca9e'] : ['#355e69', '#588682', '#91ad99'];
    for (const [x, base, width, height, profile] of peaks) {
      mountain(x, base - 23, width * 1.45, height * 1.26, (profile + 1) % RIDGES.length, far, .26);
    }
    mist(542, 155, 1110, 75, daylight ? '#fff0caaf' : '#d1e6cf83');
    for (const [x, base, width, height, profile] of peaks) {
      mountain(x, base, width, height, profile, near, .46);
    }
    mist(638, 251, 1020, 56, daylight ? '#f7ebbd8e' : '#bcd7c48a');
  }

  function terrain(horizon: string, day: readonly string[], night: readonly string[], bottomEdge = ''): void {
    const colors = daylight ? day : night;
    const ground = `${horizon}${bottomEdge || `V${BOTTOM}H${LEFT}`}Z`;
    path(ground, vertical(232, 797, [0, colors[0]], [.32, colors[1]], [.62, colors[2]], [1, colors[3]]));
    context.save();
    context.clip(new Path2D(ground));
    wash(438, 350, 560, 160, daylight ? '#f1dc9f63' : '#d1c79b4f', -.08);
    wash(1220, 595, 455, 225, daylight ? '#2b535465' : '#263f566e', -.19);
    for (let i = 0; i < 1500; i++) {
      const x = i < 1220 ? random(0, WORLD.width) : random(LEFT, RIGHT);
      const y = random(235, 760);
      const w = random(.45, 5.8);
      oval(x, y, w, w * random(.14, .32), choose(['#f2dfaa60', '#d7c89266', '#243c3641', '#446e6145']), -.13);
    }
    context.restore();
  }

  function slabs(outline: string, x: number, y: number, width: number, depth: number, hue: 'warm' | 'jade' | 'slate'): void {
    const colors = {
      warm: daylight ? ['#cbb694', '#dbc5a0', '#b9a480'] : ['#8d887b', '#a49a87', '#797d73'],
      jade: daylight ? ['#a8b3a4', '#bec5af', '#97a89b'] : ['#718484', '#869891', '#667a7e'],
      slate: daylight ? ['#a19c91', '#b7b1a1', '#8c918a'] : ['#6b7380', '#848a8c', '#616d77'],
    }[hue];
    path(outline, colors[2], '#344e5478', 3);
    context.save();
    context.clip(new Path2D(outline));
    const rows = 10;
    for (let row = 0; row < rows; row++) {
      const t = row / rows;
      const py = y + depth * t ** 1.29;
      const h = y + depth * ((row + 1) / rows) ** 1.29 - py;
      const w = width / 17 * (.76 + t * .46);
      for (let px = x - width * .65 + (row % 2) * w / 2; px < x + width * .59; px += w) {
        const skew = (px - x) * .012;
        const chip = random(.8, 2.8);
        path(`M${px + 2} ${py + 1}l${w - 7} ${random(-1.2, .6)} 3 ${chip} 1 ${h - chip - 3} ${5 - w} .7-2-2Z`, choose(colors), '#344e543c', .7);
        line(px + 5, py + 2, w * random(.35, .74), skew * .1, '#fff0c763', .85);
        line(px + w * .34, py + h * .61, w * random(.09, .45), -.55, '#344e543f', .65);
        for (let grain = 0; grain < 9; grain++) {
          const gx = px + w * random(.09, .91);
          const gy = py + h * random(.17, .88);
          oval(gx, gy, random(.6, 3.6), .55, choose(['#fff0ca54', '#344e5439', '#fff0ca39']), -.14);
        }
      }
    }
    wash(x - width * .22, y + depth * .47, width * .52, depth * .57, daylight ? '#ffe5b64f' : '#c5cbc235', -.07);
    wash(x + width * .44, y + depth * .8, width * .39, depth * .63, '#344e5457', -.1);
    context.restore();
  }

  function timber(x: number, y: number, dx: number, dy: number, width: number, tone = clay): void {
    line(x + 1, y + 1, dx, dy, '#413935', width + 1.7);
    line(x, y, dx, dy, tone, width);
    const lift = Math.abs(dx) > Math.abs(dy) ? [0, -width * .27] : [-width * .25, 0];
    line(x + lift[0], y + lift[1], dx * .98, dy * .98, '#efc38b85', Math.max(.75, width * .12));
    for (let i = 0; i < 3; i++) {
      const t = random(.08, .76);
      line(x + dx * t, y + dy * t, dx * .13, dy * .13, '#3c353563', .8);
    }
  }

  function shelf(x: number, y: number, width: number, rows: number, spacing: number, tone: string): void {
    const height = rows * spacing + 7;
    path(`M${x} ${y}h${width}v${-height}h${-width}Z`, vertical(y - height, y, [0, '#243c36'], [1, '#596359']), '#243c36', 1.6);
    for (let row = 0; row < rows; row++) {
      const level = y - 7 - row * spacing;
      timber(x + 1, level, width - 2, 0, 3.8, tone);
    }
    timber(x, y, 0, -height - 3, 4.2, tone);
    timber(x + width, y, 0, -height - 3, 4.2, tone);
  }

  function vessel(x: number, y: number, size: number, glaze: string, lid = false): void {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    oval(2, 0, 10, 2.7, '#202f3058');
    path('M-5-16Q-5-13-8-12Q-13-7-8-1Q0 3 7-1Q12-5 9-10Q7-12 5-13L5-16Z',
      vertical(-16, 1, [0, glaze], [.68, glaze], [1, '#374b49']), '#35413d', 1);
    oval(0, -16, 5.8, 2.2, lid ? wheat : glaze);
    oval(0, -16.2, 3.9, .95, lid ? '#ab885f' : ink);
    path('M-7-11q-3 3-2 6m2-5q6 4 13 2m-12 3q6 3 12 1', undefined, '#ecdfb47f', .8);
    context.restore();
  }

  function crate(x: number, y: number, width: number, height: number): void {
    const bevel = width * .19;
    path(`M${x} ${y - height}l${bevel} ${-height * .45}h${width}l${-bevel} ${height * .45}Z`, '#b69361', '#54463b', 1.1);
    path(`M${x} ${y}v${-height}h${width}v${height}Z`, vertical(y - height, y, [0, '#a57c56'], [1, '#71533f']), '#54463b', 1.1);
    path(`M${x + width} ${y}l${bevel} ${-height * .45}v${-height}l${-bevel} ${height * .45}Z`, '#60493d', '#54463b', 1.1);
    for (let i = 1; i < 3; i++) line(x + 1, y - i * height / 3, width - 1, 0, '#553f35a5', .95);
    line(x + 3, y - 2, 0, -height + 4, '#dfbd8385', 1.6);
    line(x + width - 4, y - 2, 0, -height + 4, '#dfbd8385', 1.6);
  }

  function produce(x: number, y: number, width: number, colors: readonly string[]): void {
    path(`M${x - width / 2} ${y - 6}q${width / 2} 8 ${width} 0l-5 9q${5 - width / 2} 6 ${10 - width} 0Z`,
      vertical(y - 6, y + 7, [0, '#b49a62'], [1, '#6c5e43']), '#5a523d', 1.15);
    oval(x, y - 6, width / 2, 5.7, '#58583e');
    for (let i = 0; i < width * .61; i++) {
      const px = x + random(-width * .43, width * .43);
      const py = y - 6 - random(1, 10) * (1 - Math.abs(px - x) / width);
      const size = random(1.8, 4.7);
      oval(px, py, size, size * .78, choose(colors), -.38);
      oval(px - size * .32, py - 1, size * .41, .65, '#fff2b874', -.3);
      if (i % 4 === 0) line(px, py - 2, 1.7, -2, '#476749', .85);
    }
    path(`M${x - width / 2} ${y - 6}q${width / 2} 9 ${width} 0m${5 - width} 7q${width / 2 - 5} 7 ${width - 10} 0`, undefined, '#ddbb79', 1.2);
    for (let offset = -width / 2 + 6; offset < width / 2 - 5; offset += 4) line(x + offset, y, 1, 4, '#edc88863', .75);
  }

  function marketBooth(x: number, y: number, size: number, goods: 'fruit' | 'pots' | 'cloth', stripe: string): void {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    wash(11, -2, 121, 17, '#243c366f');
    const backdrop = 'M-82-101H87V-12H-82Z';
    path(backdrop, vertical(-103, -15, [0, '#49463e'], [1, '#8a7356']), '#514f43', 1.4);
    if (goods === 'pots') {
      shelf(-68, -27, 133, 3, 20, '#a98b63');
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 7; i++) vessel(-57 + i * 18.6, -36 - row * 20, random(.5, .87), choose(['#aeb99b', '#75a199', '#c48d66', '#e0cba0']), i % 3 === 0);
      }
    } else if (goods === 'cloth') {
      timber(-70, -88, 132, 0, 4.2, '#b08a5d');
      const cloth = ['#b28767', '#a45340', '#47786b', '#b6915d', '#66858d'];
      for (let i = 0; i < cloth.length; i++) {
        const px = -65 + i * 26;
        const hem = -39 + i % 3 * 6;
        path(`M${px} -87q10 2 22-1l1 ${hem + 88}q-13 4-24 0Z`, cloth[i], '#463f38', 1);
        path(`M${px + 4} -84v${hem + 80}m14 ${-hem - 80}v${hem + 80}m-14-5h14`, undefined, '#efcf9b93', 1.05);
        for (let py = -76; py < hem - 7; py += 9) path(`M${px + 8} ${py}l4-3 4 3-4 3Z`, undefined, '#ebc79577', .7);
      }
    } else {
      timber(-68, -56, 131, 0, 5, '#956f52');
      produce(-41, -59, 45, ['#738c4e', '#aab564', '#54724b']);
      produce(10, -59, 43, ['#bf9051', '#d5b565', '#875e43']);
      produce(51, -59, 34, ['#c56d4d', '#e7a65e', '#9d4636']);
    }
    path('M-91-29H90V-8L80-2H-86Z', vertical(-30, 0, [0, '#a07954'], [1, '#59473c']), '#514237', 1.45);
    path('M-97-28l11-12H88l8 12Z', '#bd9967', '#55483a', 1.2);
    for (let i = -79; i < 83; i += 11) line(i, -25, random(-1, 1.4), 17, '#deb8806e', .9);
    if (goods === 'fruit') {
      produce(-56, -36, 49, ['#aa5141', '#c56a48', '#e29661']);
      produce(0, -36, 51, ['#c28a43', '#e2b66b', '#d9a254']);
      produce(55, -36, 48, ['#60845b', '#8fa963', '#b4b86b']);
    } else if (goods === 'pots') {
      vessel(-59, -34, 1.45, '#9ead90', true);
      vessel(-28, -34, 1.1, '#598781');
      for (let i = 0; i < 4; i++) oval(11 + i * 19, -36, 8, 3.1, i % 2 ? '#c5b480' : '#719a90');
    } else {
      for (let i = 0; i < 6; i++) {
        const px = -71 + i * 26;
        const tone = choose(['#b47b63', '#6e9681', '#d4b982', '#597980']);
        path(`M${px} -34l12-13 12 2-11 14Z`, tone, '#484840', 1.1);
        oval(px + 7, -32, 6, 3, '#dbb884');
        oval(px + 7, -32, 3, 1.4, tone);
      }
    }
    for (const px of [-87, 87]) timber(px, -2, 0, -102, 5.6, '#7f6146');
    const canopy = 'M-113-88Q-100-106-77-129Q2-125 74-131Q97-110 112-88L111-78q-14 5-28-1q-14 7-28 0q-14 6-27 0q-15 5-28-1q-13 6-28 0q-13 6-28 0q-14 6-28 1q-16 5-29-1Z';
    path(canopy, vertical(-131, -78, [0, '#ebd5a6'], [.72, '#c6aa7f'], [1, '#97836a']), '#5d5447', 1.5);
    context.save();
    context.clip(new Path2D(canopy));
    for (let panel = -4; panel <= 3; panel++) {
      const px = panel * 27.8;
      const top = panel * 19.4;
      if (panel % 2 === 0) path(`M${top} -132Q${top * 1.18} -106 ${px} -88v12h28v-12Q${(top + 19.4) * 1.18} -106 ${top + 19.4} -132Z`, stripe);
      path(`M${top} -130Q${top * 1.15} -108 ${px} -88v11`, undefined, '#594e47a6', .9);
      path(`M${top + 3} -126Q${top * 1.13 + 3} -104 ${px + 3} -89`, undefined, '#f2ddae86', 1.15);
    }
    for (let mark = 0; mark < 69; mark++) line(random(-110, 109), random(-130, -80), random(.8, 5), .28, '#f9e4b445', .6);
    context.restore();
    path('M-111-88Q0-83 110-88', undefined, '#5b4e44', 1.25);
    if (!daylight) lantern(74, -67, .62);
    context.restore();
  }

  function market(): void {
    districtSkyline([[-175,321,247,269,1],[96,290,224,168,3],[623,269,344,104,0],[1103,298,258,192,2],[1540,303,270,238,1]]);
    water();
    const shore = `V653Q1328 647 1134 664T755 666T416 659T135 669T${LEFT} 661`;
    terrain(`M${LEFT} 310Q-160 295 48 286T496 278T961 274T${RIGHT} 309`,
      ['#819777', '#b4ae89', '#c8af83', '#8a876b'], ['#4c756f', '#7d8e7c', '#8d8c79', '#546c68'], shore);
    path(`M${LEFT} 664Q-25 659 126 669T416 659T755 666T1134 664T${RIGHT} 657`, undefined, '#344e5499', 7);
    tree(43, 341, .92, false, -1);
    tree(611, 321, .84, true, 1);
    tree(1175, 354, 1.03, false, -1);
    const plaza = 'M-64 373Q369 350 721 354Q1060 348 1263 365L1410 594Q1139 615 699 604Q267 619-141 600Z';
    slabs(plaza, 636, 344, 1430, 278, 'warm');
    path('M-18 582Q388 594 734 581Q1044 594 1305 575M-18 588Q388 600 734 587Q1044 600 1305 581', undefined, '#856e546a', 2);
    wash(257, 454, 127, 144, daylight ? '#fff0c251' : '#e8bd8352', -.19);
    // An inlaid spur runs from the produce booth to the stall's interaction point.
    path('M191 405Q183 469 175 525L184 551Q236 562 290 550L300 525Q283 468 284 405Z', '#e3cfa85a', '#8e775265', 1.1);
    for (let i = 0; i < 8; i++) {
      const y = 409 + i * 15;
      const w = 76 + i * 3.5;
      line(237 - w / 2, y, w, 0, '#f5dfb187', 1.35);
    }
    oval(237, 538, 24, 8, '#8b776055');
    oval(237, 537, 19, 5.6, '#d8bb8b');
    marketBooth(914, 366, .74, 'cloth', '#a47c48');
    marketBooth(1082, 384, .75, 'pots', '#718d79');
    marketBooth(704, 388, .94, 'cloth', '#a56557');
    marketBooth(449, 395, .88, 'pots', celadon);
    marketBooth(237, 405, 1, 'fruit', cinnabar);
    crate(101, 398, 25, 16);
    produce(105, 378, 32, ['#8c9b5c', '#c9af6e', '#d49b5d']);
    crate(341, 402, 31, 13);
    for (const [x, y] of [[49, 631], [456, 642], [864, 634], [1227, 626]]) flowerBorder(x, y, 48, 19);
  }

  function foundation(x: number, y: number, width: number, depth: number): void {
    const left = x - width / 2;
    const right = x + width / 2;
    wash(x + 7, y + 2, width * .73, 17, '#63493865');
    path(`M${left} ${y - 10}l${width * .12} ${-depth}h${width * .76}l${width * .12} ${depth}v11H${left}Z`,
      vertical(y - depth - 10, y + 1, [0, '#b4ab91'], [.76, '#a69d86'], [1, '#746f65']), '#5a5950', 1.5);
    path(`M${left + 11} ${y - 13}l${width * .09} ${4 - depth}h${width * .83 - 22}l${width * .08} ${depth - 4}Z`, '#baa389', '#6d6a5c91', 1.15);
    for (let px = left + 7; px < right - 9; px += 13) {
      line(px, y - 9, 1, 9, '#545a527f', 1.1);
      line(px + 2, y - 8, 8, -.4, '#edce9d77', .85);
    }
    for (let px = left + width * .17; px <= right - width * .13; px += width * .13) {
      line(px, y - depth - 8, (px - x) * .09, 6, '#635d52a6', .95);
    }
  }

  function scaffold(x: number, y: number, width: number, height: number): void {
    const top = y - height;
    timber(x + 5, y - 12, width - 10, -height + 24, 3.4, '#a27c58');
    timber(x + 5, top + 17, width - 12, height - 29, 3.1, '#926d4e');
    for (const px of [x, x + width * .52, x + width]) timber(px, y, -3, -height, 5, '#b99265');
    for (const py of [top + 11, y - 29]) {
      timber(x - 8, py, width + 15, 0, 4.1, '#ac865b');
      for (const px of [x, x + width * .52, x + width]) {
        path(`M${px - 4} ${py - 3}l6 6m-6-2 7-4`, undefined, '#ebcd8e', 1.35);
      }
    }
  }

  function planTable(x: number, y: number): void {
    context.save();
    context.translate(x, y);
    wash(8, 1, 71, 9, '#543c3c5d');
    timber(-40, -28, 1, 29, 5.2);
    timber(39, -29, -1, 28, 5.2);
    timber(49, -46, -1, 34, 4.5, '#705442');
    timber(-40, -12, 79, 0, 4.2);
    path('M-52-31l13-23H62L47-30v6H-52Z', '#7e5b41', '#534137', 1.5);
    path('M-52-31l13-23H62L47-30Z', '#c49862', '#64513e', 1.1);
    path('M-37-34l10-17 52 1-12 16Z', '#eed6a5', '#a5885a', .8);
    path('M-25-37l5-10 31-1-5 11Zm7-4 23-1m-13-6-5 12m23-4 7-7', undefined, '#6b867e', .9);
    path('M34-37l8-14 6 1-8 14Z', '#8c6144', '#5c5443', .85);
    path('M24-34l26-7m-13 4 16-5', undefined, '#503f35', 1.5);
    for (const px of [-45, -32, -10, 10, 33, 40]) line(px, -28, 9, .4, '#efc0857f', .8);
    context.restore();
  }

  function workshop(): void {
    districtSkyline([[-48,315,240,297,2],[289,293,200,175,0],[646,280,197,123,1],[945,302,197,230,3],[1323,327,256,277,0],[1650,317,200,179,2]]);
    terrain(`M${LEFT} 316Q-119 285 135 279Q320 244 526 279T930 258Q1180 280 ${RIGHT} 286`,
      ['#778b70', '#bd9c70', '#b29166', '#785d4e'], ['#526d66', '#947f69', '#847360', '#544b4c']);
    const yard = `M${LEFT} 467Q-87 388 260 386Q565 356 788 401Q1032 359 1245 412L${RIGHT} 442V611Q1351 583 1049 595T576 589Q191 620 ${LEFT} 597Z`;
    path(yard, vertical(369, 607, [0, daylight ? '#bba27d' : '#857c68'], [.56, daylight ? '#d6b180' : '#aa9276'], [1, daylight ? '#b68f68' : '#8d7967']), '#9e7c5470', 4);
    for (const rut of ['M-80 505Q230 434 510 478T1050 486Q1240 471 1430 516','M-70 519Q243 444 514 490T1057 498Q1240 488 1428 529','M95 569Q261 541 383 551T711 547','M805 556Q964 569 1174 542']) {
      path(rut, undefined, '#865e4352', 2.1);
    }
    for (let i = 0; i < 460; i++) {
      const x = random(0, 1280);
      const y = random(406, 589);
      line(x, y, random(1, 9), random(-1, .7), choose(['#f5cf9076', '#845d443a', '#f7c9896c']), .85);
    }
    tree(15, 350, .94, false, -1);
    tree(1131, 319, .93, false, 1);
    tree(1292, 377, .69, true, -1);
    for (const [x, y, w, h] of [[904, 369, 64, 36], [1203, 369, 73, 49], [1235, 377, 49, 22], [84, 379, 36, 24]]) rock(x, y, w, h, true);
    const sites = [[340, 398], [583, 383], [799, 358], [170, 350], [478, 315], [674, 305]];
    // Paint from the rear terrace forward. The build count still addresses the original plot order.
    for (let index = sites.length - 1; index >= 0; index--) {
      if (index > teahouses) continue;
      const [x, y] = sites[index];
      const scale = index === 0 ? 1.03 : .65;
      paving(x, y + 5, 86 * scale, (index === 0 ? 43 : 27) * scale, 6);
      if (index < teahouses) {
        building(x, y, scale, true);
      } else {
        foundation(x, y + 4, 178 * scale, 39 * scale);
        scaffold(x - 76 * scale, y - 4, 48 * scale, 69 * scale);
        scaffold(x + 39 * scale, y - 10, 30 * scale, 55 * scale);
        timber(x - 40 * scale, y - 19, 77 * scale, 0, 3.6 * scale);
        timber(x + 8 * scale, y - 18, 0, -38 * scale, 4.3 * scale, '#ae8057');
      }
    }
    // The plan table and timber stacks flank the entrance. The right-hand frame previews a roof under assembly.
    planTable(476, 403);
    foundation(1016, 377, 203, 47);
    scaffold(935, 367, 151, 100);
    path('M915 289l64-38 110 8 22 40-93-17-73 22Z', vertical(251, 305, [0, '#c4a97b'], [1, '#8c7151']), '#665542', 1.5);
    const roofFrame = new Path2D('M915 289l64-38 110 8 22 40-93-17-73 22Z');
    context.save();
    context.clip(roofFrame);
    for (let i = 0; i < 23; i++) {
      const x = 915 + i * 9;
      line(x, 315, 44 - i * 3.3, -68, '#735842a4', 1.7);
      line(x + 2, 315, 43 - i * 3.3, -68, '#eac18b9c', .85);
    }
    path('M909 286l68-34 119 11m-177 31 66-34 117 12m-172 28 61-31 116 12m-168 26 69-31 105 15', undefined, '#5b4c3c75', 1.2);
    context.restore();
    path('M918 288l61-37 110 8m-142 44 71-21 91 17', undefined, '#e5c2989c', 1.25);
    timber(961, 353, 93, -12, 6, '#a27d59');
    crate(1031, 356, 25, 14);
    crate(1065, 363, 18, 12);
    crate(1071, 349, 15, 11);
    for (const [x, y, w, h] of [[209, 391, 17, 10], [220, 397, 21, 10], [228, 388, 18, 9], [894, 386, 32, 15], [911, 391, 19, 13], [896, 376, 21, 8]]) {
      rock(x, y, w, h);
    }
    timber(107, 387, 16, -31, 3.2, '#a67e54');
    path('M117 353l15 5-2 5-15-5Z', '#6f7c75', '#4f534c', 1);
    for (const [x, y] of [[116, 403], [711, 385], [1095, 400]]) {
      wash(x + 19, y, 53, 9, '#644d4354');
      for (let i = 0; i < 7; i++) {
        const px = x + (i % 4) * 10;
        const py = y - (i < 4 ? 2 : 8);
        timber(px, py, 31, -14, 5.5, '#b38659');
        oval(px, py, 3.1, 2.5, '#d2a976');
        path(`M${px - 1.4} ${py}q1-2 2.8 0`, undefined, '#735844', .75);
      }
    }
    crate(1116, 374, 25, 16);
    path('M710 509l19-9 27 4-9 18-31 1Z M721 510l13-3 13 2-9 8-15 1Z', '#a9a28b7a', '#625d526e', 1);
    for (const [x, y] of [[64, 620], [477, 612], [1024, 619], [1215, 625]]) flowerBorder(x, y, 59, 17);
  }

  function shop(): void {
    districtSkyline([[-194,327,226,316,2],[120,284,248,181,0],[513,263,302,123,1],[911,304,236,247,3],[1167,309,176,228,1],[1516,323,241,287,2]]);
    terrain(`M${LEFT} 336Q-91 307 94 283Q329 254 565 280Q776 265 1011 282T${RIGHT} 312`,
      ['#67857b', '#859982', '#a0a48a', '#516f6b'], ['#3e6266', '#627f78', '#7d8b81', '#374f5c']);
    const court = 'M155 367Q549 343 875 368L1316 544 1136 622H294L-49 572Z';
    slabs(court, 595, 344, 1490, 282, 'jade');
    path('M260 392L75 542l204 61h856l122-56-395-156M272 392L91 541l191 58h853l110-52-397-157', undefined, '#456d5c7c', 1.35);
    wash(448, 419, 171, 86, daylight ? '#f2deb188' : '#c9b88f65', -.09);
    tree(107, 351, 1.14, false, -1);
    tree(871, 345, 1.16, false, 1);
    tree(1224, 368, .91, true, -1);
    path('M698 339Q814 321 939 336L1059 374 1002 387 834 355 713 365Z', '#687f74', stone, 1.4);
    path('M707 365L834 352l168 30 14 5-14 12-171-28-124 11Z', '#a2aa92', '#46625c', 1.2);
    for (let i = 0; i < 15; i++) {
      const x = 706 + i * 23;
      const y = x < 834 ? 367 - (x - 706) * .09 : 355 + (x - 834) * .17;
      line(x, y, 0, 10, '#5a746d9c', 1);
    }
    for (const [x, y] of [[749, 362], [829, 347], [914, 369], [1037, 402]]) {
      vessel(x, y, 1.43, '#92a595', true);
      flowerBorder(x + 28, y - 5, 26, 12);
    }
    context.save();
    context.translate(450, 399);
    wash(17, 1, 247, 31, '#263e425f');
    path('M-174-128H174L198-141V-18L175-3H-174Z', vertical(-134, 0, [0, '#293e3b'], [.66, '#526c5e'], [1, '#446e61']), '#273d3b', 2.3);
    path('M174-128l24-13V-18L175-3Z', '#334e4a');
    path('M-176-22H175L198-30l8 14-23 18H-185Z', vertical(-28, 3, [0, '#bfc5ad'], [.72, '#a0ae9c'], [1, '#617875']), stone, 1.3);
    path('M-184-4H185M-168-11H163M-57-22l-14 14m110-14L58-8M-108-1h23m136 0h24', undefined, '#e8dfb994', 1.25);
    path('M-43-113H43V-28H-43Z', vertical(-119, -28, [0, '#374f46'], [1, '#7c8a72']), '#263d38', 2);
    for (const px of [-32, -16, 0, 16, 32]) line(px, -111, 0, 80, '#bacc9f65', 1.5);
    for (const py of [-106, -89, -71, -52]) line(-43, py, 86, 0, '#243c3699', 1.35);
    for (const rack of [-164, 61]) {
      shelf(rack, -25, 101, 3, 26, '#769381');
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 6; i++) {
          const px = rack + 9 + i * 16.5;
          const py = -34 - row * 26;
          if (row === 0 && rack > 0) crate(px - 4, py, 9, 9);
          else vessel(px, py, random(.64, 1.08), choose(['#86a68e', '#c9bb8f', '#a27b5f', '#668f92']), i % 2 === 0);
        }
      }
    }
    for (const [px, w] of [[-164, 103], [67, 91]]) {
      path(`M${px} -35l10-12h${w - 2}l-8 12v20h${-w}Z`, vertical(-48, -14, [0, '#b4bd9e'], [.31, '#91a488'], [1, '#3d6557']), ink, 1.45);
      for (let i = 1; i <= 3; i++) path(`M${px + i * w / 4 - 9} -31h18v12h-18Z`, undefined, '#bfcbad70', .85);
      vessel(px + 23, -39, 1.1, '#b4b395', true);
      vessel(px + 44, -39, .83, '#819e86');
      produce(px + 73, -44, 31, ['#c6a76b', '#a1ad74', '#a56e53']);
    }
    for (const px of [-172, -53, 52, 170]) {
      timber(px, -9, 0, -122, 10, '#4a7567');
      path(`M${px - 7} -19h14v11h-14Z`, '#82968a', stone, 1.05);
      path(`M${px - 3} -114l10 12 14-7m-31-14h20`, undefined, '#bad0ad9d', 1.25);
    }
    context.save();
    context.translate(0, -35);
    context.scale(1.74, 1.15);
    roof('jade');
    context.restore();
    path('M-24-134H25l5 16H-29Z', '#385e52', '#dbbc83', 1.5);
    path('M-13-129h26m-21 5H9', undefined, '#dfc998', 1.3);
    lantern(-123, -101, .67);
    lantern(122, -101, .67);
    context.restore();
    paving(450, 404, 104, 49, 7);
    for (const [x, y] of [[52, 603], [167, 635], [1095, 624], [1233, 609]]) flowerBorder(x, y, 48, 23);
  }

  function redLantern(x: number, y: number, scale: number): void {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    wash(0, 2, 38, 43, daylight ? '#eeaa5344' : '#ffad617d');
    path('M0-31v18m0 24v10m-4-4-1 8m4-6v7m4-8 2 6', undefined, '#d8ab69', 1.15);
    path('M-7-13Q-15-9-15 0Q-15 9-7 12H7Q15 9 15 0Q15-9 7-13Z',
      vertical(-13, 12, [0, '#d88459'], [.42, '#b9573e'], [1, '#783e3c']), '#63383a', 1.25);
    path('M-7-12Q-14 0-7 11M-3-11Q-8 0-3 11M3-11Q8 0 3 11M7-12Q14 0 7 11', undefined, '#f5ae6aa2', .85);
    path('M-8-13h16m-16 25h16', undefined, '#efd198', 2);
    context.restore();
  }

  function gamblingPavilion(): void {
    districtSkyline([[-187,324,225,193,0],[130,303,187,167,1],[387,289,253,95,3],[820,309,249,221,2],[1110,317,225,287,0],[1469,329,246,267,1]]);
    water();
    const bank = `V613Q1419 624 1148 643Q846 645 613 659T100 640T${LEFT} 621`;
    terrain(`M${LEFT} 333Q-147 297 165 290Q600 266 801 287T${RIGHT} 320`,
      ['#797c6a', '#979180', '#a99b86', '#66605a'], ['#4e6770', '#727778', '#7a7c80', '#435966'], bank);
    path(`M${LEFT} 621Q-151 640 100 640T613 659Q846 645 1148 643Q1419 624 ${RIGHT} 613`, undefined, '#374e558f', 9);
    const forecourt = 'M159 375Q450 346 666 368L1310 509 1202 587Q571 612 55 573L-41 499Z';
    slabs(forecourt, 614, 348, 1470, 252, 'slate');
    path('M253 389L75 533l86 30 852 21 225-77M265 390L88 531l75 26 849 21 212-72', undefined, '#72584f9b', 1.75);
    path('M387 398l-32 155 174 7-28-160Z', '#ae79556f', '#b99566a1', 1.05);
    wash(450, 449, 224, 92, daylight ? '#f2c28f78' : '#e79a6373', -.035);
    tree(83, 374, 1.13, true, -1);
    tree(749, 331, .84, true, 1);
    tree(1197, 372, .82, false, -1);
    for (const [x, y] of [[706, 340], [815, 345], [928, 360], [1041, 382], [1152, 398]]) {
      timber(x, y, 0, -65, 5, '#805744');
      timber(x - 14, y - 63, 32, -3, 3.1, '#98664e');
      redLantern(x + 14, y - 42, .71);
    }
    path('M706 277Q767 311 815 282Q871 321 928 297Q983 339 1041 319Q1097 359 1152 335', undefined, '#674947ba', 1.35);
    context.save();
    context.translate(450, 398);
    wash(8, -1, 229, 24, '#29323984');
    path('M-180-136H182V-25H-180Z', vertical(-134, -25, [0, '#453136'], [.56, '#714942'], [1, '#92725b']), '#47353a', 1.75);
    wash(0, -65, 117, 72, '#e6a46380');
    for (const side of [-1, 1]) {
      context.save();
      context.scale(side, 1);
      path('M80-128H177V-24H80Z', '#855c50', '#4c3539', 1.4);
      for (let i = 0; i < 7; i++) {
        const px = 83 + i * 15;
        path(`M${px} -119v91m0-79 12 9-12 9m0 14 12 9-12 9`, undefined, '#c3976987', 1.15);
      }
      context.restore();
    }
    path('M-184-22H184L206-4v8H-206v-8Z', vertical(-22, 4, [0, '#bbb095'], [.72, '#928f81'], [1, '#575c60']), stone, 1.5);
    path('M-204-4H204M-166-12h332m-232 10v6m35-15-4 8m82-8 4 13m76-10v10', undefined, '#d6c2a09c', 1.2);
    for (const px of [-64, 65]) timber(px, -18, 0, -29, 7, '#88533e');
    path('M-76-35l14-28H62l15 28v8H-76Z', '#754b3e', '#463237', 1.5);
    path('M-76-35l14-28H62l15 28Z', vertical(-63, -35, [0, '#7b8a66'], [1, '#496659']), '#ceab6e', 2.4);
    path('M-58-39l9-20h98l9 20ZM-31-59l-4 20m66-20 4 20', undefined, '#e0c99590', .8);
    for (const [px, py] of [[-45, -44], [-33, -49], [37, -44], [29, -54], [8, -45]]) {
      for (let chip = 0; chip < 3; chip++) oval(px, py - chip * 1.55, 4.3, 1.75, chip === 2 ? wheat : '#9f6349');
    }
    path('M-12-56l8-2 5 2-2 5-8 1Zm13 3 6-3 6 3-3 4-6 1Z', '#f2daac', '#796a4d', .8);
    oval(-6, -54, 1.1, .7, '#99664c');
    oval(7, -52, 1.1, .7, '#99664c');
    for (const px of [-175, -104, 104, 175]) {
      timber(px, -10, 0, -128, 10, cinnabar);
      path(`M${px - 7} -24h14v14h-14Z M${px - 9} -106v-7h18v7Z`, '#ac8258', '#67473d', 1.15);
    }
    for (const side of [-1, 1]) {
      context.save();
      context.scale(side, 1);
      path('M77-132H180V-48Q159-53 142-45Q148-73 144-97Q126-78 118-69L95-77Q110-100 107-117L89-105Z',
        vertical(-132, -45, [0, '#c5805f'], [.28, '#a95345'], [1, '#773d40']), '#633940', 1.55);
      path('M105-126q19 14-8 49m31-47q8 11-13 47m28-46q-1 21-16 38m25-37q18 29-2 71m16-70q13 22 2 60', undefined, '#e1a177a1', 1.15);
      path('M94-78q10 7 24 9m23 13q16-1 33 3', undefined, '#e2ba78', 1.6);
      context.restore();
    }
    context.save();
    context.translate(0, -107);
    context.scale(.87, .82);
    path('M-61-84H61v71H-61Z', '#6f4940', '#4e393b', 2);
    lattice(-45, -74, 90, 48);
    roof('slate');
    context.restore();
    context.save();
    context.translate(0, -47);
    context.scale(1.66, 1.04);
    roof('slate');
    context.restore();
    path('M-209-136Q0-112 209-136L185-124Q0-101-185-124Z', vertical(-136, -112, [0, '#ba7054'], [1, '#773b38']), '#693d3b', 1.25);
    path('M-197-132Q0-109 197-132', undefined, '#e7b579aa', 1.65);
    for (const [px, py, scale] of [[-186, -89, .91], [-82, -80, 1], [82, -80, 1], [186, -89, .91]]) redLantern(px, py, scale);
    context.restore();
    paving(450, 403, 126, 44, 7);
    for (const [x, y] of [[67, 618], [358, 632], [819, 625], [1172, 613]]) flowerBorder(x, y, 46, 19);
  }

  function trough(x: number, y: number, width: number): void {
    const left = x - width / 2;
    wash(x + 6, y, width * .69, 9, '#2f544963');
    path(`M${left} ${y - 11}l7-10h${width - 3}l-4 10-5 12h${-width + 9}Z`,
      vertical(y - 21, y, [0, '#a5a48b'], [.5, '#859387'], [1, '#4f6d66']), '#45615b', 1.25);
    path(`M${left + 6} ${y - 12}l4-6h${width - 13}l-4 6Z`, '#75a599', '#385c58', 1);
    line(left + 14, y - 15, width * .58, 0, '#dbdfae9a', 1.1);
    line(left + 4, y - 9, width - 10, 0, '#cec59b9e', 1.1);
    for (let px = left + 9; px < x + width / 2 - 8; px += 13) line(px, y - 7, 0, 6, '#526d6580', .95);
  }

  function hay(x: number, y: number, scale: number): void {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    wash(4, 0, 27, 6, '#40574172');
    path('M-22-3Q-21-15-16-22Q-3-29 16-20Q23-14 23-4Q7 3-22-3Z',
      vertical(-26, 1, [0, '#d4bd7c'], [.43, '#bb9a58'], [1, '#86744a']), '#736445', 1.3);
    for (let i = 0; i < 41; i++) {
      const px = random(-18, 18);
      const high = random(-21, -4) + Math.abs(px) * .14;
      line(px, high + 2, random(-4, 3), random(-4, -1), choose(['#ebd995a6', '#7c6e495f', '#f1d592a1']), .8);
    }
    path('M-12-23q-3 8-5 18m28-17q4 7 6 16', undefined, '#786e4f', 1.55);
    context.restore();
  }

  function paddock(left: number, right: number, top: number, bottom: number, gateX: number): void {
    const farLeft = left + 22;
    const farRight = right - 17;
    const surface = `M${farLeft} ${top}Q${(left + right) / 2} ${top - 12} ${farRight} ${top - 5}L${right} ${bottom - 3}Q${(left + right) / 2} ${bottom + 6} ${left} ${bottom}Z`;
    path(surface, vertical(top, bottom, [0, daylight ? '#799660' : '#527960'], [1, daylight ? '#a7ad71' : '#829672']), '#566f5166', 2);
    wash(gateX, bottom - 11, (right - left) * .35, 21, daylight ? '#d7bf886e' : '#bbad7e60');
    fence(farLeft, top, farRight, top - 5, Math.round((right - left) / 34));
    fence(farLeft, top, left, bottom, 3);
    fence(farRight, top - 5, right, bottom - 3, 3);
    fence(left, bottom, gateX - 29, bottom + 1, Math.max(1, Math.round((gateX - left) / 29)));
    fence(gateX + 29, bottom + 1, right, bottom - 3, Math.max(1, Math.round((right - gateX) / 29)));
    timber(gateX + 29, bottom + 1, 0, -31, 4.8, '#a69870');
    timber(gateX - 29, bottom + 1, 0, -32, 4.8, '#a69870');
    timber(gateX + 29, bottom - 10, 21, -15, 2.5, '#a7946d');
    for (let i = 0; i < 32; i++) {
      const x = random(left + 9, right - 9);
      const y = random(top + 6, bottom - 7);
      oval(x, y, random(1.8, 7), random(.5, 1.35), choose(['#f2d29b65', '#5479598f', '#c3c580b2']), -.16);
      if (Math.abs(x - gateX) > 36 && i % 3 === 0) grass(x, y, random(3, 7));
    }
  }

  function ranch(): void {
    districtSkyline([[-210,321,293,212,3],[194,270,353,142,1],[666,304,287,199,0],[1182,291,316,149,2],[1602,310,293,239,0]]);
    const upperHill = `M${LEFT} 352C-230 274-8 237 206 236C453 235 467 285 662 272Q943 226 1096 249Q1483 251 ${RIGHT} 339`;
    path(`${upperHill}V562H${LEFT}Z`, vertical(236, 470, [0, daylight ? '#91b08a' : '#678c7c'], [1, daylight ? '#b6bb7d' : '#889a73']));
    terrain(`M${LEFT} 379Q-149 324 135 283Q289 255 508 292Q700 329 909 279Q1172 237 1375 284Q1581 305 ${RIGHT} 359`,
      ['#6f9a69', '#9fb27b', '#a7ad72', '#5d855e'], ['#527c69', '#789b78', '#829977', '#3c6c63']);
    wash(242, 278, 344, 51, daylight ? '#d6d69c8e' : '#b8c69a76', -.1);
    wash(1146, 295, 465, 92, daylight ? '#c9d0987a' : '#9cb8936b', -.06);
    const trail = `M${LEFT} 566C-225 541-70 502 80 502C297 504 473 449 650 442C823 435 969 479 1151 457Q1449 414 ${RIGHT} 467V516Q1487 470 1154 506C975 527 806 483 654 487C472 488 316 556 85 553C-76 551-234 601 ${LEFT} 619Z`;
    const lanes = 'M229 507q58-39 61-121h43q-1 65-42 121Zm226-32q26-37 35-92h42q-1 47-16 77Zm199-26q19-23 24-66h42q-1 34 24 73Zm299 25q32-32 33-95h42q-1 62-27 105Z';
    path(`${trail} ${lanes}`, undefined, '#8a986866', 6);
    path(`${trail} ${lanes}`, vertical(378, 602, [0, daylight ? '#c7b581' : '#9ea084'], [.62, daylight ? '#d6c08b' : '#b4ad8c'], [1, daylight ? '#b3ab75' : '#929c7e']));
    path('M-63 535Q152 536 352 492Q595 416 815 470Q1030 517 1329 461M-63 542Q152 545 354 501m500-17q98 24 191 16', undefined, '#9188595a', 1.7);
    for (let i = 0; i < 430; i++) {
      const x = random(0, 1280);
      const y = random(409, 568);
      const w = random(1.2, 7.7);
      oval(x, y, w, w * .19, choose(['#6d89504c', '#cbd08c71', '#f0daad61']), -.08);
    }
    tree(68, 332, .96, false, -1);
    tree(572, 282, .68, false, -1);
    tree(845, 311, .69, false, 1);
    tree(1185, 337, 1.06, false, -1);
    paddock(138, 389, 302, 383, 310);
    paddock(409, 607, 317, 398, 503);
    paddock(850, 1166, 292, 390, 1003);
    path('M177 342Q182 328 207 326Q242 323 264 337Q276 348 250 355Q218 362 191 353Z',
      vertical(325, 355, [0, '#a3b78c'], [1, '#6d987b']), '#6d8159', 2);
    path('M186 341q23-12 56-6q33 10 5 17q-31 8-57-4Z', vertical(331, 354, [0, '#92b69e'], [1, '#537f73']), '#527b6a9e', 1);
    path('M194 342q16-6 35-5m-31 10q16 3 30 1m7 4 15-3', undefined, '#e2dfb18e', 1);
    trough(363, 355, 44);
    trough(569, 368, 58);
    trough(1107, 346, 72);
    timber(466, 353, 0, -18, 3.5, '#ab8b5c');
    timber(487, 347, 0, -18, 3.5, '#ab8b5c');
    timber(466, 338, 21, -6, 3.8, '#ba986a');
    for (const [x, y, size] of [[432, 358, .57], [900, 353, .8], [922, 369, .67], [1070, 368, .74], [789, 395, 1.05]]) hay(x, y, size);
    foundation(700, 404, 175, 31);
    context.save();
    context.translate(700, 395);
    path('M-74-89L-50-119L65-112L91-85V-14L73-3H-74Z', vertical(-111, -4, [0, '#a4915e'], [.3, '#847750'], [1, '#665e44']), '#4d5544', 1.55);
    path('M73-86l18-7v79L73-3Z', '#535747');
    for (let i = -69; i <= 75; i += 9) line(i, -75, random(-1, 1), 67, '#c8b77963', 1.25);
    path('M-32-65Q0-74 29-65L30-7H-33Z', '#384940', '#596048', 1.45);
    timber(-34, -8, 2, -56, 5, '#bc9c65');
    timber(31, -8, -2, -56, 5, '#bc9c65');
    timber(-33, -65, 62, 0, 6, '#ba9b64');
    path('M-27-59h24v49h-24Zm29 0h23v49H2Z', '#706749', '#39453d', 1.2);
    path('M-25-15l20-37m10 37 17-37M-25-30h20m10 0h17', undefined, '#b3a16a', 2.1);
    path('M-68-64h22v27h-22Zm110 0h22v27H42Z', '#384e43', '#b2a16b', 2);
    path('M-63-62v22m7-22v22m7-22v22m96-22v22m7-22v22m7-22v22', undefined, '#9c9265', 1.25);
    context.save();
    context.translate(0, -20);
    context.scale(.79, .7);
    roof('jade');
    context.restore();
    context.restore();
    for (const [x, y, span] of [[27, 587, 38], [170, 618, 65], [406, 599, 63], [712, 626, 90], [1003, 606, 78], [1220, 592, 48]]) flowerBorder(x, y, span, 31);
    for (const [x, y, w, h] of [[72, 630, 62, 37], [1194, 657, 77, 30], [1077, 690, 91, 49], [-55, 600, 99, 43]]) rock(x, y, w, h, true);
  }

  function flowerBorder(x: number, y: number, span: number, count: number): void {
    wash(x, y, span * 1.2, 24, '#3f665158', -.07);
    for (let mark = 0; mark < count; mark++) grass(x + random(-span, span), y + random(-11, 11), random(4.2, 13));
    farmFlowers(x, y, span, Math.round(count * .5));
  }

  context.save();
  context.translate(MAP_BLEED.x, MAP_BLEED.y);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  sky();
  if (area === 'farm') {
    farmSky();
    storyClouds();
    mountains();
    water();
    farm();
  } else {
    // Tall baked scenery stays behind y=407. Approaches are painted flat on the walkable surface.
    const paintDistrict = { market, build: workshop, shop, gamble: gamblingPavilion, ranch };
    paintDistrict[area]();
  }
  context.restore();
}
