import type { Area } from './save';

const INK = '#254e30';
const CLOUD = 'M-108 5Q-101-9-81-8Q-74-27-53-23Q-39-51-10-29Q15-39 37-18Q63-20 78-4Q99-5 111 8Q53 15-44 16Q-91 16-108 5Z';
const CROWN = 'M-85-93C-110-103-104-128-83-135Q-88-154-56-159Q-45-186-18-173Q6-198 29-178Q56-183 68-157Q104-154 96-128Q119-111 94-92Q87-74 56-79Q35-61 13-77Q-8-63-35-79Q-65-70-85-93Z';
const AREA_TREES: Record<Area, readonly [number, number, number, boolean][]> = {
  farm: [[-28, 405,1.14,false],[70,338,.78,true],[531,322,.65,false],[765,334,.88,true],[1210,380,.92,false],[1310,452,1.2,true]],
  market: [[31,363,1.04,false],[591,320,.68,true],[1233,376,.94,false]],
  build: [[11,355,.85,false],[566,330,.67,false],[1245,381,.95,true]],
  shop: [[42,359,1,false],[652,325,.88,false],[1241,375,.84,true]],
  gamble: [[31,392,1.02,true],[724,320,.84,true],[1220,390,.96,false]],
  ranch: [[59,377,1.04,false],[527,334,.72,false],[1148,351,.79,true],[1323,396,.97,false]],
};

function painter(ctx: CanvasRenderingContext2D, night: boolean) {
  function shape(d: string, fill: string, outline?: string, width = 2.5) {
    const path = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }
  function oval(x: number, y: number, rx: number, ry: number, fill: string, edge?: string, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function at(x: number, y: number, scale: number, draw: () => void) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }
  function tree(x: number, y: number, size: number, bloom: boolean) {
    at(x, y, size, () => {
      const shades = bloom ? night ? ['#53358c','#9754ad','#ef83ca'] : ['#b53f8d','#f363a4','#ffc1bd']
        : night ? ['#14576b','#328d79','#65c591'] : ['#237946','#56bd3e','#b1ea50'];
      oval(7, -1, 72, 13, night ? '#0c354e94' : '#33783d63');
      shape('M-34-1Q-7-20-14-53L-27-91L-10-97L7-67L23-108L42-104L24-56Q15-24 44-3Q15 9-34-1Z', night ? '#694861' : '#aa5b35', '#633d32', 4);
      shape('M-20-5Q0-10-3-39L-10-67Q9-58 11-40Q9-16 19-5Z', night ? '#976480' : '#e69e4e');
      shape(CROWN, shades[0], bloom ? '#6e3269' : '#225e37', 4);
      shape('M-94-112Q-105-132-79-137Q-82-157-56-156Q-42-176-19-165Q5-187 31-172Q56-174 67-151Q97-153 89-130Q100-124 87-113Q64-103 51-117Q30-99 5-113Q-21-95-39-112Q-69-98-94-112Z', shades[1]);
      shape('M-77-137Q-73-151-53-147Q-42-166-22-157Q-8-174 17-165Q29-168 38-159Q49-159 57-145Q38-141 26-148Q13-145-1-151Q-13-134-33-140Q-49-132-63-140Z', shades[2]);
      for (const [px, py, radius] of [[-69,-123,4],[-42,-139,5],[-25,-124,3],[17,-133,5],[56,-131,4],[72,-110,3],[-2,-159,3],[36,-117,4]]) {
        oval(px, py, radius, radius * .64, shades[2], undefined, -.32);
      }
    });
  }
  function flower(x: number, y: number, size: number, color: string) {
    at(x, y, size, () => {
      shape('M0 3Q-1-3-1-13m1 9q6-7 11-4m-11 6q-5-6-10-5', '', night ? '#15785e' : '#388842', 2);
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;
        oval(-1 + Math.cos(angle) * 4, -13 + Math.sin(angle) * 4, 3.4, 3.4, color);
      }
      oval(-1, -13, 2.6, 2.6, '#f89d33');
    });
  }
  function leaf(x: number, y: number, size: number) {
    at(x, y, size, () => {
      shape('M0 8Q-35 3-40-29Q-37-54-13-38Q-5-30-1-19Q5-51 26-61Q48-60 39-33Q36-13 15 1Z', night ? '#247e78' : '#38ad46', INK, 3.4);
      shape('M2 5Q10-31 31-51M-5 0Q-17-24-31-32', '', night ? '#57b992' : '#aaf34b', 3);
      shape('M-25-34Q-16-43-9-27Q-18-31-20-23M21-31Q27-47 36-46Q34-37 21-31Z', night ? '#47aa8a' : '#7ade43');
    });
  }
  return { shape, oval, at, tree, flower, leaf };
}

export function paintCelLandscape(ctx: CanvasRenderingContext2D, area: Area, night: boolean): void {
  const { shape, oval, at, tree, flower, leaf } = painter(ctx, night);
  const sky = ctx.createLinearGradient(0, 0, 0, 395);
  sky.addColorStop(0, night ? '#242e91' : '#28bbf3');
  sky.addColorStop(.75, night ? '#5e83c3' : '#67e2fc');
  sky.addColorStop(1, night ? '#9badd7' : '#b7fbec');
  ctx.fillStyle = sky;
  ctx.fillRect(-500, -930, 2280, 2550);
  oval(972, 110, night ? 31 : 44, night ? 31 : 44, night ? '#ffeaa8' : '#fff287');
  if (night) {
    oval(986, 98, 29, 29, '#414da0');
    for (let i = 0; i < 18; i++) {
      const x = 66 + i * 73 % 1193;
      const y = 45 + i * 97 % 141;
      oval(x, y, i % 3 ? 1.8 : 3.4, i % 3 ? 1.7 : 3.4, '#fff0c4');
    }
  }
  for (const [x, y, s] of [[4,112,1.43],[276,74,.98],[516,151,.8],[788,72,1.43],[1184,136,1.15],[1414,55,1.65]]) {
    at(x, y, s, () => {
      shape(CLOUD, night ? '#8198d7' : '#f7ffeb');
      shape('M-97 12Q-52 9-17 12Q38 15 88 7Q58 25-94 17Z', night ? '#5974bb' : '#acf0f5');
    });
  }
  shape('M-500 325Q-201 156-50 235Q26 251 117 185Q183 132 253 203Q315 248 433 235Q498 226 581 165Q651 127 731 213Q821 260 911 200Q1018 113 1110 189Q1200 250 1306 197Q1472 128 1780 307V720H-500Z', night ? '#525ea4' : '#79cacc');
  shape('M-500 334Q-110 250 20 265Q112 290 201 229Q248 204 304 249Q360 280 451 274Q608 181 710 249Q778 299 887 254Q1030 179 1152 240Q1249 282 1350 228Q1493 182 1780 283V620H-500Z', night ? '#277896' : '#28a986');
  shape('M-500 367C-168 303-33 297 125 318C228 343 322 254 463 287C620 334 726 285 875 295C1050 308 1171 274 1334 294Q1553 332 1780 296V1620H-500Z', night ? '#3b8f72' : '#8bd52e', night ? '#286473' : '#52a443', 3);
  shape('M-500 450Q-108 370 84 391C273 409 322 346 497 357C709 375 693 339 870 346C1018 354 1152 332 1328 366Q1543 400 1780 354V1620H-500Z', night ? '#62ab71' : '#aee23a');
  shape('M-500 620Q-103 551 70 622Q283 670 472 600Q726 555 900 614Q1113 659 1325 590Q1573 560 1780 617V1620H-500Z', night ? '#438d69' : '#86ca34');
  if (area === 'farm') {
    const road = 'M-120 615Q65 588 172 607Q372 644 540 555Q662 488 817 518Q960 537 1228 550Q1330 565 1430 594';
    const turn = 'M524 561Q522 527 529 479Q525 402 536 367M955 533Q948 480 956 424Q961 407 958 383';
    shape(`${road} ${turn}`, '', night ? '#64995e' : '#79b634', 77);
    shape(`${road} ${turn}`, '', night ? '#b3a27f' : '#c58647', 69);
    shape(`${road} ${turn}`, '', night ? '#c9bc93' : '#ffda83', 59);
    shape(road, '', night ? '#e1c997' : '#fff3b7', 3);
    shape('M551 460Q600 435 652 435Q715 433 761 462M922 409Q953 395 988 408', '', night ? '#b8a67d' : '#ffe5a0', 31);
    shape('M82 350Q180 313 314 315Q427 309 504 339L511 529Q305 569 91 543Z', night ? '#699c62' : '#c4e94b');
    shape('M123 398Q230 397 465 394M105 473Q258 467 479 469M311 327Q306 445 301 552', '', night ? '#a79967' : '#f7d580', 12);
  } else {
    const district = { market: ['#fee49b','#cf8c4c'], build: ['#f9c977','#c89355'], shop: ['#d7e7ae','#80ad6a'], gamble: ['#ebdaa8','#ae8b79'], ranch: ['#ffe6a0','#c78c4f'] }[area];
    const apron = 'M-160 459Q31 394 120 405Q359 368 556 402Q792 385 1031 416Q1211 410 1420 461L1460 556Q1219 593 1089 566Q833 542 609 579Q374 607 174 576Q-13 574-160 603Z';
    shape(apron, night ? '#9d9d89' : district[1], night ? '#4d7465' : '#579e45', 4);
    ctx.translate(0, -7);
    shape(apron, night ? '#b3af9d' : district[0]);
    ctx.translate(0, 7);
    for (const y of [446, 484, 520, 553]) {
      for (let i = 0; i < 20; i++) {
        const x = 47 + i * 62 + (y % 3) * 19;
        if (area === 'ranch' || area === 'build') oval(x, y, 5, 1.55, '#906b4838');
        else shape(`M${x} ${y}l8-6 26 0 6 6-5 4h-35Z`, '#fffbe444', '#8f715e34', 1.1);
      }
    }
  }
  if (area === 'farm' || area === 'ranch') {
    const river = 'M-500 689Q-73 636 77 682Q214 705 340 670Q507 625 642 685Q734 724 896 667Q1090 625 1240 670Q1447 731 1780 652V1650H-500Z';
    shape(river, night ? '#2677a7' : '#28c8eb', night ? '#396c72' : '#5aae69', 17);
    shape('M-60 716Q36 694 126 713M200 716q54-9 103-25m67-9q56-11 101 0m244 52q84-6 157-27m130-23q98-24 186-4m70 20q88 26 190 9', '', night ? '#5faacd' : '#8ffffb', 4);
  }
  for (const [x, y, size, pink] of AREA_TREES[area]) tree(x, y, size, pink);
  for (let i = 0; i < 43; i++) {
    const x = ((i * 239 + 49) % 1459) - 90;
    const y = i % 3 === 0 ? 327 + i * 17 % 58 : 608 + i * 13 % 45;
    flower(x, y, .53 + (i % 6) / 12, [night ? '#d47bce' : '#ff8aa9', '#ffdb43', night ? '#d4ddbf' : '#fff6b3'][i % 3]);
    if (i % 3 === 1) {
      shape(`M${x + 9} ${y + 4}q4-9 11-13m-10 14q-3-6-7-7`, '', night ? '#399674' : '#56ad39', 1.8);
    }
  }
  for (const [x,y,s] of [[-8,665,1.35],[47,691,.85],[-44,616,1.14],[1254,689,1.18],[1301,644,1.45],[1184,690,.65]]) {
    leaf(x, y, s);
    flower(x + 12, y - 28, s * 1.05, night ? '#dfa173' : '#ffe63d');
  }
}

export function paintCelFarm(ctx: CanvasRenderingContext2D, night: boolean): void {
  const { shape, oval, at, flower } = painter(ctx, night);
  const wood = night ? '#9f684d' : '#c87b37';
  const fence = 'M92 348Q106 329 138 321Q270 298 415 309L485 329M93 377L91 405m6 42-7 34m8 44 28 21';
  shape(fence, '', '#633d30', 10);
  shape(fence, '', '#d79a53', 5);
  for (const [x, y] of [[94,348],[139,321],[197,311],[260,303],[323,304],[386,307],[441,315],[484,329],[91,388],[90,455],[97,524]]) {
    shape(`M${x - 4} ${y + 11}l1-22 5-6 5 6-1 22Z`, wood, '#724331', 2.6);
    shape(`M${x} ${y - 11}l-1 15`, '', '#ffd988', 1.6);
  }
  at(955, 391, 1, () => {
    const roof = night ? '#7462b7' : '#6e63d3';
    const roofLit = night ? '#9e91dc' : '#a899fa';
    const edge = '#50364b';
    oval(8, 8, 143, 25, night ? '#58696570' : '#6a883661');
    shape('M-92-1L58 4l37-20 23 10-27 23-186-4Z', night ? '#aa8e83' : '#edbc73', '#96774e', 3.2);
    shape('M-104-107L50-113L106-143L101-20L50 6L-104-8Z', night ? '#ca9a82' : '#ffc880', edge, 4);
    shape('M49-109L108-145L101-18L51 6Z', night ? '#8d6680' : '#e49055', edge, 3);
    shape('M-103-26L52-17L101-39v21L51 6L-104-8Z', night ? '#a56865' : '#c27748', edge, 3);
    shape('M-123-115Q-92-140-65-178Q-50-202-13-199Q20-200 48-171L115-149Q115-129 92-119L64-102Q-22-92-111-102Z', roof, edge, 5);
    shape('M-124-116Q-91-136-65-173Q-42-203-14-194Q20-189 41-163L66-119Q-27-114-124-116Z', roofLit);
    shape('M67-120Q78-128 109-148L116-148Q115-131 89-113L64-102Z', night ? '#3d3b88' : '#4b52ad');
    shape('M-121-107Q-32-92 59-105L99-130M-96-133Q-48-128 38-132M-75-151Q-34-145 29-149M-56-168Q-24-164 16-167M-53-172Q-56-139-78-107M-26-184Q-24-157-30-101M0-180Q7-159 19-103', '', night ? '#53477f' : '#594aa7', 2.6);
    shape('M-109-105Q-30-94 61-105Q97-118 110-135', '', '#ffda72', 4.5);
    shape('M-82-154L-76-187Q-72-194-62-190L-54-161Z', night ? '#ad7185' : '#e47751', edge, 3.3);
    shape('M-82-185l6-9 18 2 1 8Z', '#ffb967', edge, 2.8);
    shape('M-47-5L-47-55Q-47-86-23-86Q0-85 5-55L5-2Z', night ? '#854d54' : '#bb5e38', edge, 4.5);
    shape('M-38-7v-50q0-23 15-23q15 3 15 24v51', '', '#f5a95b', 2.4);
    oval(-7,-32,3.5,3.5,'#ffe682');
    for (const x of [-77, 30]) {
      oval(x,-59,15,17,'#814951',edge);
      oval(x,-59,10.6,12.2,night ? '#ffca68' : '#ffec91');
      shape(`M${x} -71v24m-10-11h20`, '', '#bd773f', 2.25);
      shape(`M${x - 15} -77q15-11 30 1l-4 5q-11-5-23-1Z`, '#ea805f', edge, 2.7);
    }
    shape('M74-74l17-10v27l-17 9Z', '#ffc274', edge, 3);
    shape('M80-74v19m-5-4l15-8', '', '#a35d43', 2.2);
    shape('M-39 0q18 8 43 3l11 8q-40 4-63-3Z', '#ffe09a', '#955d48', 2.1);
  });
  for (const [x,y,s] of [[816,391,.92],[1065,400,1.18],[1120,391,.77],[787,469,.77],[1180,508,.9],[542,353,.88],[85,564,.86]]) flower(x,y,s, '#ffe341');
  at(1167, 512, .88, () => {
    shape('M-8 1l2-48 8 1 4 48Z', wood, '#63412d', 2.7);
    shape('M-25-46l31 1 15 9L5-28-26-29Z', '#ffe58b', '#8c5839', 3);
    shape('M-18-40l22 1 5 3-5 3-20-1Z', '#d68749');
  });
}

export function paintCelFarmProp(ctx: CanvasRenderingContext2D, object: 'well' | 'scarecrow' | 'farmFence', night: boolean): void {
  const { shape, oval } = painter(ctx, night);
  ctx.lineCap = ctx.lineJoin = 'round';
  const edge = '#5d3e47';
  const oak = night ? '#a5706a' : '#cc8546';
  oval(4, 3, object === 'farmFence' ? 60 : 47, 8, '#2e5a435e');
  if (object === 'well') {
    shape('M-39-24Q0-45 40-23L37-9Q33 4-1 4Q-35 2-40-10Z', night ? '#8194b3' : '#abc7ce', '#4a5e76', 3.3);
    oval(0,-23,40,15,night ? '#a9bcd0' : '#e4e3c5','#4a5e76');
    oval(0,-23,31.5,9.5,night ? '#3975a8' : '#2cbad4','#355f79');
    shape('M-18-22q14-5 30-3m-2 5 10 0m-47 3 7 2', '', '#aafbf3', 2);
    shape('M-34-13q30 15 65 1m-53 2 2 12m20-8 1 12m19-16 2 9', '', '#70879a', 2.7);
    shape('M-24-24l-4-58 9-2 5 58m37 2 2-58 9 1-2 57', oak, edge, 3.4);
    shape('M-28-64h60v8h-60Z', '#dca65f', edge, 2.7);
    shape('M0-57v21m-7-1h14l-2 9h-10Z', '#b97341', '#65404a', 2);
    shape('M-54-75Q-34-87-22-104Q1-99 22-105Q32-88 53-76L49-70Q0-62-51-69Z', night ? '#596fc2' : '#11a4aa', '#403d67', 4);
    shape('M-50-76Q-30-88-19-101Q0-96 18-102Q29-85 50-77Q0-71-50-76Z', night ? '#8095db' : '#54d6c8');
    shape('M-33-72Q-24-86-16-99m6 30 4-27m20 26-2-29m21 25q-10-14-12-23', '', night ? '#5568ae' : '#148c9f', 2.25);
    shape('M-53-72Q0-65 51-74', '', '#ffcd6c', 3);
  } else if (object === 'scarecrow') {
    shape('M-4 1l3-65 7 1-3 64Z', oak, edge, 3);
    shape('M-33-32Q-13-35-9-52Q4-45 13-53Q27-45 38-38L33-27L16-33L21-18Q0-10-19-19L-12-33L-29-24Z', night ? '#a75c9a' : '#ee6559', edge, 3.4);
    shape('M-11-49Q5-43 14-49L13-40L5-38L0-28l-7-4 4-8Z', '#4bbed0', '#337596', 2.2);
    oval(1,-59,13,13,night ? '#e9ad88' : '#ffd191',edge);
    shape('M-22-61Q-13-67-10-76L-5-83L10-84L18-72L27-65Q5-54-22-61Z', '#f3b645', '#754645', 3.5);
    shape('M-11-70Q0-67 15-73', '', '#d57a41', 3.1);
    shape('M-5-60h1m9-1h1m-8 6q3 3 6 0', '', '#68404d', 2.15);
  } else {
    shape('M-58-21l116 0m-116 10h116', '', edge, 8);
    shape('M-58-22l116 0m-116 10h116', '', '#dca360', 4);
    for (let x = -56; x <= 56; x += 28) {
      shape(`M${x - 4} 1V-29l4-5 5 5V1Z`, oak, edge, 2.6);
      shape(`M${x - 1} -26v16`, '', '#ffe299', 1.65);
    }
  }
}

export function paintCelOpening(ctx: CanvasRenderingContext2D, night: boolean): void {
  const { flower, leaf, oval, at, shape } = painter(ctx, night);
  for (const [x,y,s] of [[18,651,2.65],[145,676,1.85],[1202,670,2.44],[1290,610,2.8]]) {
    leaf(x, y, s);
    flower(x + 14, y - 64, s * 1.1, '#ffdb48');
  }
  at(203, 601, .97, () => {
    oval(0,0,91,18,'#36795380');
    shape('M-70-39Q-72-76-40-82Q-20-99 3-85Q37-95 55-72Q91-60 75-25Q59 8 4 1Q-56 7-70-39Z', '#ff873a', '#783f36', 5);
    shape('M-28-70Q-53-40-27-6M-2-77Q-23-42 3-1M30-70Q51-45 30-4', '', '#c74b40', 3.5);
    shape('M-15-82Q-17-103 10-115L20-104Q5-94 9-81Z', '#6cba42','#355f39',3.4);
    shape('M-63-43Q-55-66-47-64m12-2q-10 12-13 25m76-31q10 6 13 14', '', '#ffc863', 5.2);
  });
}

export function paintCelBed(ctx: CanvasRenderingContext2D, rx: number, ry: number, index: number, wet: boolean, open: boolean, night: boolean): void {
  const { shape, oval } = painter(ctx, night);
  const shear = index < 2 ? 14 : 18;
  const wrap = `M${-rx + shear} ${-ry + 3}Q${-rx + shear + 1} ${-ry - 1} ${-rx + shear + 8} ${-ry - 1}H${rx - 10}Q${rx} ${-ry - 1} ${rx + 1} ${-ry + 5}L${rx - shear + 2} ${ry - 4}Q${rx - shear + 2} ${ry + 2} ${rx - shear - 6} ${ry + 2}H${-rx + 5}Q${-rx - 4} ${ry + 1} ${-rx} ${ry - 5}Z`;
  const colors = open ? wet ? ['#5b3b5d','#836085','#cd8eae'] : night ? ['#714e61','#aa6f60','#d99378'] : ['#784127','#bc6b37','#ee9c54']
    : night ? ['#456b65','#719275','#9daf72'] : ['#618036','#93ad49','#cade62'];
  oval(1, ry - 1, rx + 1, 9, night ? '#305b576a' : '#517d3464');
  ctx.save();
  ctx.translate(0, 5);
  shape(wrap, colors[0], colors[0], 4);
  ctx.restore();
  shape(wrap, colors[1], colors[0], 3.4);
  ctx.save();
  ctx.clip(new Path2D(wrap));
  for (let row = 0; row < 4; row++) {
    const y = -ry + 8 + row * (2 * ry - 14) / 3;
    shape(`M${-rx} ${y + 2}Q${-rx*.45} ${y - 3} 0 ${y}T${rx} ${y + 1}`, '', colors[0], 5);
    shape(`M${-rx} ${y - 1}Q${-rx*.36} ${y - 6} 0 ${y - 3}T${rx} ${y - 1}`, '', colors[2], 2.25);
  }
  for (let i = 0; i < 16; i++) {
    const x = -rx + 14 + (i * 31 + index * 11) % (rx * 2 - 31);
    const y = -ry + 7 + (i * 7) % (ry * 2 - 11);
    oval(x,y,2.2 + i % 3,.95,colors[i % 2 ? 2 : 0]);
  }
  if (!open) paintCelBedLock(ctx, night);
  ctx.restore();
}

export function paintCelBedLock(ctx: CanvasRenderingContext2D, night: boolean): void {
  const { shape, oval } = painter(ctx, night);
  shape('M-8-2v-4q0-8 8-8t8 8v4', '', night ? '#b8a588' : '#fff1a9', 3.2);
  shape('M-12-4Q0-7 12-4L10 9Q0 12-10 9Z', night ? '#ba976d' : '#ffd358', '#745238', 2.4);
  oval(0, 2, 2.1, 2.5, '#745238');
}
