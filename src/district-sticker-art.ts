import type { Area } from './save';

/** Baked props in village world coordinates. Only contact shadows reach the walkable foreground. */
export function paintDistrictBuildings(
  ctx: CanvasRenderingContext2D, area: Exclude<Area, 'farm'>, day: boolean, teahouses: number, sitesOnly = false,
): void {
  const ink = day ? '#27203c' : '#1a1b36';
  const cream = day ? '#fff1b8' : '#cfb4b1';
  const gold = day ? '#ffcb38' : '#efa845';
  const orange = day ? '#ff8936' : '#dd6545';
  const red = day ? '#ff5364' : '#dc3b67';
  const berry = day ? '#ed4aba' : '#bf46a6';
  const purple = day ? '#8a53ef' : '#704bc9';
  const violet = day ? '#533396' : '#49388d';
  const cyan = day ? '#2ce4f0' : '#34aace';
  const teal = day ? '#02a8af' : '#087c9e';
  const lime = day ? '#c4f746' : '#8ccf55';
  const green = day ? '#66ca3b' : '#4ca056';
  const wood = day ? '#b55b37' : '#87425d';
  const dark = day ? '#503252' : '#322746';
  const shine = day ? '#fff8dc' : '#f8d2a9';
  const glass = day ? '#9ff2ff' : '#ffd36b';

  function shape(data: string, fill: string | null, width = 3.5, stroke = ink): void {
    const path = new Path2D(data);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (width) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }

  function box(x: number, y: number, w: number, h: number, radius: number, fill: string, width = 3.5): void {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function ellipse(x: number, y: number, rx: number, ry: number, fill: string, width = 2.4): void {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function at(x: number, y: number, scale: number, draw: () => void): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }

  function shadow(y: number, rx: number): void {
    ellipse(3, y, rx, 9, day ? '#42274832' : '#17173255', 0);
  }

  function step(width: number): void {
    const half = width / 2;
    shape(`M${-half} -2l10-14h${width - 20}l10 14v3q0 3-5 3h${10 - width}q-5 0-5-3Z`, teal);
    shape(`M${-half} -2l10-14h${width - 20}l10 14Z`, cream, 2.6);
    shape(`M${15 - half} -9H${half - 15}`, null, 2, shine);
  }

  function crate(x: number, y: number, width: number, color = orange): void {
    at(x, y, width / 32, () => {
      shape('M0-19l8-7h28l-5 8-2 18H2Z', color, 3);
      shape('M0-19l8-7h28l-5 8Z', cream, 2.3);
      shape('M31-18l5-8-2 19-5 7Z', wood, 2.3);
      shape('M5-14h21M7-3l16-11', null, 2.2, wood);
    });
  }

  function jar(x: number, y: number, scale: number, color: string): void {
    at(x, y, scale, () => {
      shape('M-7-23H7Q7-19 12-17Q17-11 12-4Q9 2-7 0Q-16-1-15-11Q-15-18-7-19Z', color, 3);
      box(-8, -25, 16, 6, 3, cream, 2.5);
      shape('M-10-12q-2 4 0 6', null, 2, shine);
      ellipse(6, -9, 3, 3, cream, 0);
    });
  }

  function lantern(x: number, y: number, scale = 1): void {
    at(x, y, scale, () => {
      if (!day) ellipse(0, 10, 23, 22, '#ffb74438', 0);
      shape('M0 0v10m0 17v9', null, 3);
      shape('M-8 9Q-18 18-9 26Q0 31 9 26Q18 18 8 9Z', red, 2.8);
      ellipse(-3, 17, 3, 6, orange, 0);
      shape('M-7 9H7M-6 28H6M0 32v5', null, 2.4, gold);
    });
  }

  type Emblem = 'fruit' | 'pot' | 'cloth' | 'tea' | 'goods' | 'dice' | 'hoof';
  function emblem(x: number, y: number, scale: number, icon: Emblem, color = cream): void {
    at(x, y, scale, () => {
      box(-20, -15, 40, 30, 9, color);
      switch (icon) {
        case 'fruit':
          shape('M0-2Q-13-7-12 3Q-8 14 0 9Q9 13 12 3Q13-6 0-2Z', red, 2.3);
          shape('M0-2Q0-12 9-10Q8-4 0-2Z', green, 2.1);
          break;
        case 'pot':
          shape('M-5-6h10q2 4 5 5q5 11-10 10q-14 1-10-10q3-1 5-5Z', teal, 2.1);
          shape('M-6-7H6', null, 2.5);
          break;
        case 'cloth':
          shape('M-11-5l6-6q5 6 10 0l6 6-4 5-3-2v11h-8v-11l-3 2Z', berry, 2);
          break;
        case 'tea':
          shape('M-11-2h16q1 10-7 11q-8-1-9-11Zm16 1q10-3 8 3q-2 4-9 3', teal, 2.2);
          shape('M-3-6q4-3 0-6M-13 10H9', null, 2);
          break;
        case 'goods':
          shape('M0-11l11 7v9L0 11-11 5v-9Z', gold, 2.2);
          shape('M-11-4L0 2l11-6M0 2v9M-5-8L6-2', null, 1.6);
          break;
        case 'dice':
          box(-10, -10, 20, 20, 5, shine, 2.3);
          for (const pip of [-5, 0, 5]) ellipse(pip, pip, 1.6, 1.6, violet, 0);
          break;
        case 'hoof':
          shape('M-10-8l5 1q-4 11 5 11q9 0 5-11l5-1q6 18-10 19q-16-1-10-19Z', orange, 2);
          break;
      }
    });
  }

  function booth(x: number, y: number, scale: number, cloth: string, trim: string, icon: 'fruit' | 'pot' | 'cloth'): void {
    at(x, y, scale, () => {
      shadow(-2, 77);
      shape('M-66-78H62l7 51-136 2Z', dark);
      box(-64, -92, 12, 87, 4, orange);
      box(53, -92, 12, 87, 4, wood);
      box(-64, -39, 128, 33, 6, trim);
      shape('M-65-34h130l-4 10q-62 9-122 0Z', cream, 2.7);
      shape('M-54-12q48 5 103-1', null, 2.7, shine);
      if (icon === 'fruit') {
        for (const [px, color] of [[-16, red], [14, lime], [44, orange]] as const) {
          ellipse(px, -44, 14, 5, wood);
          ellipse(px - 6, -48, 5, 5, color);
          ellipse(px + 5, -49, 6, 6, color);
          ellipse(px, -54, 5, 5, color);
          shape(`M${px} -58l4-3`, null, 2, green);
        }
      } else if (icon === 'pot') {
        jar(-35, -42, .82, purple);
        jar(-8, -42, 1.04, orange);
        jar(22, -42, .78, cyan);
        jar(43, -42, .62, berry);
      } else {
        box(-43, -51, 46, 9, 4, berry, 2.5);
        box(-40, -58, 36, 8, 4, cyan, 2.5);
        box(12, -54, 40, 12, 4, lime, 2.5);
        box(18, -62, 32, 9, 4, gold, 2.5);
      }
      shape('M-84-76Q-79-91-65-109Q-60-115-52-117Q0-126 53-117Q62-115 67-109Q78-93 85-76Q2-65-84-76Z', cloth, 4.5);
      shape('M-52-117Q-61-95-63-74l24 2 4-48Zm38-4-3 51 31 1-1-53Zm48 2 5 47 25-2-14-44Z', cream, 0);
      shape('M-44-112Q-17-118 20-116m15 1 16 2', null, 3, shine);
      shape('M-84-76Q-2-67 85-76l-1 9q-8 13-22 3q-12 14-26 3q-12 13-24 2q-12 13-25 0q-13 11-25-2q-13 11-25-3q-13 9-20-3Z', cloth, 3.7);
      emblem(0, -89, .66, icon);
      if (!day) lantern(70, -64, .64);
    });
  }

  function market(): void {
    booth(914, 366, .78, purple, berry, 'cloth');
    booth(1082, 384, .76, orange, gold, 'pot');
    booth(704, 388, .90, berry, purple, 'cloth');
    booth(449, 395, .86, cyan, teal, 'pot');
    booth(237, 405, 1, red, orange, 'fruit');
    crate(105, 391, 29, lime);
    crate(120, 397, 32);
    jar(342, 397, .90, cyan);
  }

  // Shared eaves shape with an exaggerated ridge and upturned corners.
  function roof(top: number, scale: number, main: string, low: string, bright: string): void {
    at(0, top, scale, () => {
      shape('M-129 77Q-111 74-96 49L-56 8Q-45-4-24-1Q3 4 27 0Q51-4 61 10l44 49q11 12 27 14q6 2 3 8q-5 10-20 12Q0 102-116 91q-17-2-19-9q-2-4 6-5Z', main, 4.5);
      shape('M-133 80Q-84 84-42 82Q38 79 73 83Q115 87 134 77q4 8-14 15Q0 104-117 91q-13-2-16-11Z', low, 3.3);
      shape('M-100 62Q-4 72 106 63M-79 40Q10 49 84 41', null, 2.9, low);
      for (const x of [-69, -35, 1, 37, 71]) {
        shape(`M${x * .64} 8Q${x * .84} 45 ${x} 78`, null, 2.9, low);
      }
      shape('M-88 48l22-24q12-15 26-17m9 0 20 2', null, 3.4, bright);
      shape('M-121 85q13 3 24 2m14 1 17 1m111 1 21 1m16 1 13-1', null, 2.3, bright);
    });
  }

  function teaHouse(x: number, y: number, scale: number): void {
    at(x, y, scale, () => {
      shadow(2, 104);
      shape('M-92-9v-105l31-31H60l34 31V-9Z', orange, 4.5);
      shape('M-87-104H87v19H-87Z', wood, 0);
      step(187);
      shape('M-30-10v-65q0-24 30-25q30 1 30 25v65Z', teal, 4.5);
      shape('M-18-17v-58q0-13 18-14q18 1 18 14v58Z', dark, 2.8);
      shape('M-12-81h24v35h-24Z', glass, 2.6);
      shape('M0-81v35m-12-19h24', null, 2.3);
      for (const px of [-72, 72]) {
        box(px - 13, -73, 26, 37, 9, glass);
        shape(`M${px} -71v34m-10-17h20`, null, 2.5);
      }
      roof(-172, .82, teal, dark, cyan);
      shape('M-39-175q5-10 16-10q17 3 30 0q16-5 32 9l-3 15H-36Z', lime, 3.8);
      emblem(0, -106, .80, 'tea', lime);
      lantern(-52, -91, .72);
      lantern(52, -91, .72);
      jar(76, -12, .82, cyan);
      jar(-76, -12, .72, lime);
    });
  }

  function beam(path: string): void {
    shape(path, null, 10);
    shape(path, null, 5.3, orange);
  }

  function scaffold(x: number, y: number, scale: number): void {
    at(x, y, scale, () => {
      shadow(1, 79);
      shape('M-84-6l17-17 140-2 12 17v8H-84Z', wood, 3.8);
      shape('M-84-6l17-17 140-2 12 17Z', cream, 3);
      shape('M-64-15l12-6m89 7 9-9m10 15 8-9', null, 2.3, orange);
      beam('M-64-18l59-55M-10-17l75-59M-67-13l2-68 61 1-1 67m74-4-3-66m-137 9 147-2M-70-41l143-2');
      box(-74, -84, 150, 10, 4, gold, 3.1);
      for (const px of [-65, -4, 66]) shape(`M${px - 4} -78l8 8m-8 0 8-8`, null, 2.2, cream);
      shape('M-65-87q14 1 27-9l-2 14q-12 6-25 3Z', cyan, 2.6);
      crate(31, -7, 25, lime);
      crate(52, -10, 22);
    });
  }

  function construction(): void {
    const sites = [[340, 398, 1], [583, 383, .74], [799, 358, .69], [170, 350, .58], [478, 315, .52], [674, 305, .52]];
    for (let i = sites.length - 1; i >= 0; i--) {
      if (i > teahouses) continue;
      const [x, y, scale] = sites[i];
      if (i < teahouses) teaHouse(x, y, scale);
      else scaffold(x, y, scale);
    }
    if (sitesOnly) return;
    scaffold(1016, 377, 1.12);
    at(476, 397, .76, () => {
      shadow(1, 43);
      beam('M-38-30v29m76-29v29M-37-12H37');
      shape('M-48-28l15-24h80L57-32 44-23h-92Z', wood);
      shape('M-48-28l15-24h80l10 20-13 4Z', gold, 3);
      shape('M-30-32l9-15h53l-7 15Z', cyan, 2.2);
      shape('M-15-35l4-8 28-1-4 9Zm1-4h27', null, 1.6, shine);
      ellipse(35, -43, 5, 4, cream);
    });
    crate(115, 400, 31);
    crate(142, 400, 23, lime);
    crate(1107, 393, 31, gold);
  }

  function shop(): void {
    at(450, 399, 1, () => {
      shadow(2, 130);
      shape('M-120-7v-132l24-21H97l24 21V-7Z', teal, 4.6);
      shape('M-110-17v-110h220v110Z', dark);
      step(250);
      shape('M-31-14v-77q0-22 31-24q31 2 31 24v77Z', gold, 4.4);
      shape('M-20-15v-75q0-14 20-15q20 1 20 15v75Z', teal, 3);
      box(-12, -93, 24, 38, 6, glass, 2.8);
      shape('M0-92v36m-11-18H11', null, 2.3);
      ellipse(10, -40, 3, 3, gold);
      for (const [x, color] of [[-70, purple], [70, orange]] as const) {
        box(x - 37, -109, 74, 81, 7, wood);
        box(x - 32, -105, 64, 69, 5, dark, 2.5);
        jar(x - 19, -74, .67, color);
        jar(x, -74, .82, lime);
        jar(x + 19, -74, .69, cyan);
        box(x - 35, -76, 70, 7, 3, orange, 2.3);
        crate(x - 30, -38, 25, gold);
        jar(x + 4, -38, .85, color);
        jar(x + 22, -38, .62, cyan);
        box(x - 37, -40, 74, 12, 4, cream, 2.8);
      }
      box(-120, -131, 11, 113, 5, cyan);
      box(109, -131, 11, 112, 5, cyan);
      roof(-192, .98, cyan, teal, shine);
      shape('M-47-182l19-15h55l19 15 3 21H-50Z', lime, 3.8);
      emblem(0, -152, 1.16, 'goods', gold);
      lantern(-96, -108, .72);
      lantern(96, -108, .72);
      crate(-110, -8, 25, lime);
    });
  }

  function gamble(): void {
    at(450, 398, 1, () => {
      shadow(3, 130);
      shape('M-122-10v-119H122v119Z', dark, 4.5);
      shape('M-48-56v-46q0-19 48-19q48 0 48 19v46Z', violet, 3.2);
      ellipse(0, -84, 25, 20, day ? gold : '#f9a456', 3);
      shape('M-24-85h48m-24-17v36m-18-28 36 19m0-19-36 19', null, 2.2, wood);
      step(249);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        box(111, -129, 13, 116, 5, orange);
        shape('M34-126h86v84q-13-4-27 7L81-57q-10 7-26 2q12-16 5-37q-6-14-26-34Z', red, 4);
        shape('M49-121q29 20 21 56m0-55q29 20 26 66m1-68q14 24 12 65', null, 3.3, berry);
        shape('M58-64q16 5 24-2q12 10 26 6', null, 4, gold);
        ctx.restore();
      }
      shape('M-53-40v24m106-24v24', null, 9);
      shape('M-53-37v19m106-19v19', null, 4.7, orange);
      shape('M-69-35l13-23H56l13 23v8q-69 8-138 0Z', wood, 3.8);
      shape('M-69-35l13-23H56l13 23q-69 7-138 0Z', green, 3.4);
      shape('M-58-38l8-16H50l8 16Z', null, 2.5, gold);
      for (const [x, color] of [[-35, berry], [-21, orange], [32, purple], [46, cyan]] as const) {
        ellipse(x, -42, 6, 2.9, gold, 1.7);
        ellipse(x, -45, 6, 2.9, color, 1.7);
      }
      box(-9, -53, 12, 12, 3, shine, 2.2);
      box(5, -55, 10, 10, 3, cream, 2.2);
      for (const [x, y] of [[-5, -50], [-2, -45], [10, -50]]) ellipse(x, y, 1, 1, ink, 0);
      roof(-193, .98, purple, violet, '#f2a2ff');
      shape('M-53-107Q0-95 53-107l-9 13Q0-82-44-94Z', red, 3.5);
      emblem(0, -117, 1.04, 'dice', gold);
      lantern(-104, -103, .86);
      lantern(104, -103, .86);
    });
  }

  function fence(x1: number, y1: number, x2: number, y2: number, sections: number, color: string): void {
    for (const rise of [9, 21]) {
      const rail = `M${x1} ${y1 - rise}L${x2} ${y2 - rise}`;
      shape(rail, null, 8);
      shape(rail, null, 4.3, color);
    }
    for (let i = 0; i <= sections; i++) {
      const x = x1 + (x2 - x1) * i / sections;
      const y = y1 + (y2 - y1) * i / sections;
      box(x - 4.5, y - 29, 9, 30, 4, i % 2 ? color : cream, 2.8);
      ellipse(x - .5, y - 21, 1.2, 1.2, wood, 0);
    }
  }

  function hay(x: number, y: number, scale: number): void {
    at(x, y, scale, () => {
      shadow(0, 24);
      shape('M-21-9q-1-15 9-17h23q12 2 12 14Q22 0 6 0h-22q-8 0-5-9Z', gold, 3);
      ellipse(12, -13, 11, 12, orange);
      shape('M16-18q-9-5-10 4q-1 6 6 6q4 0 4-5q0-3-4-2M-16-19l17-1m-18 6 14-1m-12 9h14', null, 1.9, wood);
    });
  }

  function ranch(): void {
    for (const [left, right, top, bottom, gate, color] of [
      [138, 389, 302, 383, 310, lime], [409, 607, 317, 397, 503, cyan], [850, 1166, 292, 390, 1003, orange],
    ] as const) {
      fence(left + 22, top, right - 17, top - 5, 6, color);
      fence(left + 22, top, left, bottom, 3, color);
      fence(right - 17, top - 5, right, bottom - 3, 3, color);
      const frontY = (x: number) => bottom - (x - left) * 3 / (right - left);
      fence(left, bottom, gate - 34, frontY(gate - 34), 3, color);
      fence(gate + 34, frontY(gate + 34), right, bottom - 3, 2, color);
    }
    hay(231, 356, .85);
    hay(449, 366, .68);
    hay(920, 363, .88);
    hay(1071, 351, .72);
    at(700, 397, 1, () => {
      shadow(0, 95);
      shape('M-90-4v-76q10-45 88-58q78 8 91 53v81Z', orange, 4.5);
      shape('M61-102l28 17v81H61Z', wood, 3.3);
      shape('M-85-83H85v18q-88-11-170 0Z', wood, 0);
      step(186);
      for (const px of [-64, 62]) {
        box(px - 13, -63, 26, 26, 7, glass);
        shape(`M${px} -61v22m-11-11h22`, null, 2.5);
      }
      shape('M-35-12v-57q0-18 35-21q35 3 35 21v57Z', dark, 4.4);
      shape('M-31-14v-51q0-16 31-18q31 2 31 18v51Z', red, 3.4);
      shape('M-31-49H31M0-81v67m-28-3L-3-45m6 27 25-26', null, 4, cream);
      shape('M0-81v67', null, 2.7);
      ellipse(-6, -43, 2, 2, gold, 1.4);
      ellipse(6, -43, 2, 2, gold, 1.4);
      roof(-136, .78, lime, green, shine);
      emblem(0, -102, 1, 'hoof', cream);
      if (!day) lantern(77, -67, .66);
    });
    hay(801, 397, .8);
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const districts = { market, build: construction, shop, gamble, ranch };
  districts[area]();
  ctx.restore();
}
