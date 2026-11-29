export const DIRECTIONS = ['down', 'left', 'right', 'up'] as const;
export type Direction = typeof DIRECTIONS[number];
export const STEP_FRAMES = 8;
export const CELL = { width: 88, height: 104, foot: 96 };
export const HERO_COAT = { light: '#58cabb', base: '#157e7c', dark: '#124e58' };

type Coat = typeof HERO_COAT;
type Style = 'hero' | 'keeper' | 'seller' | 'buyer' | 'dealer';
export type Pose = 'idle' | 'blink' | 'ride' | 'stretch' | number;

const INK = '#39241f';
const SKIN = '#ffcb99';
const SKIN_SHADE = '#e68964';
const IVORY = { light: '#fff6d9', base: '#f3dcb9', dark: '#caa27f' };
const PLANTER = { light: '#a0c967', base: '#608843', dark: '#375b39' };
const PLUM = { light: '#d784b4', base: '#853c72', dark: '#52254e' };
const BROWN = { light: '#be7549', base: '#81472e', dark: '#522d24' };
const SILVER = { light: '#f4deb6', base: '#c9ad8f', dark: '#886c5e' };
const BLACK = { light: '#8d5b63', base: '#513840', dark: '#382831' };

export function villagerFrame(direction: Direction, pose: Pose): string {
  return `${direction}-${pose}`;
}

export function paintVillager(context: CanvasRenderingContext2D, direction: Direction, pose: Pose, coat: Coat, style: Style): void {
  const profile = direction === 'left' || direction === 'right';
  const back = direction === 'up';
  const hero = style === 'hero';
  const keeper = style === 'keeper';
  const buyer = style === 'buyer';
  const seller = style === 'seller';
  const dealer = style === 'dealer';
  const marketOveralls = buyer && coat.base === '#ad7953';
  const overalls = hero || marketOveralls;
  const clothes = keeper ? PLANTER : dealer ? PLUM : coat;
  const sleeves = overalls ? IVORY : clothes;
  const hair = keeper ? SILVER : dealer ? BLACK : BROWN;
  const walking = typeof pose === 'number';
  const stretching = pose === 'stretch';
  const riding = pose === 'ride';
  const phase = walking ? pose / STEP_FRAMES * Math.PI * 2 : 0;
  const swing = walking ? Math.cos(phase) : stretching ? .64 : 0;
  const lift = walking ? Math.sin(phase) : stretching ? .97 : 0;
  const bob = Math.abs(lift) * 3;

  function shape(contour: string, fill: string, width = 2.8) {
    const path = new Path2D(contour);
    context.fillStyle = fill;
    context.fill(path);
    if (width) {
      context.lineWidth = width;
      context.strokeStyle = INK;
      context.stroke(path);
    }
  }

  function line(contour: string, stroke: string, width: number) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.stroke(new Path2D(contour));
  }

  function oval(x: number, y: number, rx: number, ry: number, fill: string) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
  }

  function leg(side: number) {
    const hip = side * (profile ? 5 : 8.5);
    const stride = walking && !profile ? side * swing : 0;
    const toe = profile ? hip + side * swing * 12 + (riding ? 6 : 0) : hip + side * (riding ? 8 : 3) + stride * 2.7;
    const heel = (riding ? -13 : -5) - Math.max(0, side * lift) * (stretching ? 15 : 8);
    const knee = (hip + toe) / 2 + (profile ? 3 : stride * 1.8);
    const trouser = `M${hip} ${-26 - bob}Q${knee} -16 ${toe} ${heel - 2}`;
    line(trouser, INK, 15);
    line(trouser, side < 0 ? clothes.dark : clothes.base, 10);
    context.save();
    context.translate(toe, heel);
    if (!profile && side < 0) context.scale(-1, 1);
    const boot = dealer ? '#78384f' : keeper ? '#81583d' : '#925238';
    const vamp = profile ? 'M-6-6Q-3-8 2-5Q10-5 12 0Q13 5 4 5H-5Q-9 3-6-6Z'
      : back ? 'M-6-5Q0-8 6-5Q10 0 7 4H-6Q-9 2-6-5Z'
        : 'M-6-6Q0-9 6-5Q10-3 10 1Q10 5 4 5H-5Q-9 4-8 0Z';
    shape(vamp, boot);
    shape(profile ? 'M-7 1Q1 3 12 1L11 4Q3 6-5 4Z' : 'M-8 1Q0 4 9 1L7 4Q0 5-6 4Z', '#60372b', 0);
    line(back ? 'M-3-3Q0-4 4-3' : 'M1-3Q5-3 7-1', '#e5a476', 1.65);
    context.restore();
  }

  function arm(side: number) {
    const shoulder = side * (profile ? 7 : 15);
    const x = profile ? shoulder - side * swing * 11 + (riding ? 12 : 0) + (stretching && side > 0 ? 6 : 0)
      : shoulder + side * (stretching ? 12 : riding ? 4 : 6);
    const y = stretching ? -43 - side * 12 : -32 - side * lift * 6 - (riding ? 11 : 0);
    const elbow = (shoulder + x) / 2 - (profile ? 3 : 0);
    const sleeve = `M${shoulder} -47Q${elbow} ${(-47 + y) / 2 + 2} ${x} ${y}`;
    line(sleeve, INK, 15);
    line(sleeve, side < 0 ? sleeves.dark : sleeves.base, 10);
    if (side > 0) line(`M${shoulder + 2} -46Q${elbow + 3} ${(-47 + y) / 2} ${x + 1} ${y - 1}`, sleeves.light, 2.3);
    context.save();
    context.translate(x, y);
    if (side < 0 && !profile) context.scale(-1, 1);
    shape('M-5-1Q-4-5 0-4Q3-7 5-4L5-1Q9 2 6 7Q2 11-3 8Q-8 6-5-1Z', SKIN, 2.5);
    shape('M-5 4Q0 8 6 4Q5 9 0 9Q-4 9-5 4Z', SKIN_SHADE, 0);
    line('M-1 0Q1-2 3 0', '#a75848', 1.2);
    context.restore();
    return { x, y };
  }

  function tunic() {
    const body = profile ? 'M-14-45Q-12-54-2-55Q13-55 15-43L18-24Q15-18 1-19Q-14-18-18-23Z'
      : 'M-15-47Q-12-54 0-55Q12-54 15-47L20-24Q18-19 0-19Q-18-19-20-24Z';
    shape(body, overalls ? IVORY.base : clothes.base, 3.3);
    shape('M-16-40Q-11-31 1-30Q10-29 17-32L19-24Q17-20 0-20Q-15-20-18-24Z', overalls ? IVORY.dark : clothes.dark, 0);
    if (overalls || keeper || seller) {
      const bib = profile ? 'M-11-50L-7-49-4-41 4-41 7-50 11-47 10-37 16-30 17-23Q3-17-16-23L-15-31-9-38Z'
        : 'M-15-50L-10-52-6-42H7L11-52 16-49 12-39 13-32 18-29 19-23Q2-17-18-23L-18-29-13-33-12-40Z';
      const apron = seller ? { base: '#e7b66e', dark: '#ad774d', light: '#ffe098' } : clothes;
      shape(bib, apron.base, 2.2);
      shape('M-16-28Q-3-23 16-28L17-23Q0-18-17-23Z', apron.dark, 0);
      if (!back) {
        shape('M-6-36H7L8-30Q3-25-4-28Z', apron.dark, 1.65);
        line('M-4-34L5-34', apron.light, 1.5);
        oval(profile ? 7 : -9, -40, 2.15, 2.15, '#ffd36c');
        if (!profile) oval(9, -40, 2.15, 2.15, '#ffd36c');
      } else {
        shape('M-5-43L0-39 6-43 8-40 0-33-7-40Z', apron.dark, 1.65);
      }
    } else if (!back) {
      shape(profile ? 'M-8-53L10-51 14-45 6-39Z' : 'M-13-51L0-46 12-52 16-47 1-38-15-47Z', dealer ? '#f6c46e' : '#ffda9b', 2.1);
      if (dealer) {
        line('M2-39L4-23M5-33l5-1M6-27l5-1', '#f6c46e', 2.1);
        line('M-13-29l5-4', clothes.light, 2.6);
      }
    } else if (dealer) {
      line('M-9-47Q0-41 10-47M-13-27Q0-24 13-27', '#f6c46e', 2.1);
    }
  }

  function talismanBag() {
    const hip = profile ? -12 : back ? -15 : 15;
    line(`M${profile ? 7 : -hip * .7} -49Q${hip * .4} -39 ${hip} -32`, INK, 5.2);
    line(`M${profile ? 7 : -hip * .7} -49Q${hip * .4} -39 ${hip} -32`, '#c78d4e', 2.4);
    context.save();
    context.translate(hip, -31 + lift * 1.4);
    context.rotate(lift * .13);
    shape('M-8-3Q-3-7 6-5Q10-2 10 7Q9 12 0 12Q-9 11-10 6Z', '#ffc64c');
    shape('M-9 4Q0 9 9 5Q9 12 1 12Q-8 12-9 7Z', '#e58832', 0);
    shape('M-8-3Q-2-6 7-4L6 1Q1 6-5 3Z', '#ffe287', 1.7);
    line('M1 3L1 8M-1 6h4', '#a85027', 1.4);
    context.restore();
  }

  function basket(x: number, y: number) {
    context.save();
    context.translate(profile ? Math.min(x + 6, 27) : Math.min(x + 5, 26), y + 10);
    context.rotate(swing * .16);
    line('M-8 0Q-9-12 0-12Q9-12 8 0', INK, 4.4);
    line('M-8 0Q-9-12 0-12Q9-12 8 0', '#dca263', 2.2);
    shape('M-12-2Q0-5 12-2L9 8Q2 13-8 9Z', '#cd8a52', 2.6);
    shape('M-11-2Q0-5 11-2L10 2Q3 1-1 5L-3 0-10 2Z', '#fff0cb', 1.7);
    line('M-6 5L-5 9M0 6v4M6 4L5 9', '#955436', 1.35);
    context.restore();
  }

  function eye(x: number, y: number, size: number) {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    if (pose === 'blink') {
      line('M-5 1Q0 4 5 0', INK, 2.4);
    } else {
      shape('M-6-2Q-5-7 0-7Q5-7 6-2Q7 5 3 7Q-2 9-5 5Q-7 2-6-2Z', '#fff9e7', 2.15);
      oval(profile ? 2.05 : .8, .7, 3.7, 5.3, dealer ? '#834665' : '#8c5537');
      oval(profile ? 2.35 : 1.1, .25, 2.6, 4.4, INK);
      oval(profile ? .8 : -.35, -2.1, 1.65, 1.9, '#fffdf4');
      oval(profile ? 3.95 : 2.35, 3.05, .8, .85, '#fff2cf');
    }
    context.restore();
  }

  function forelock() {
    if (hero) {
      const swoop = back ? 'M-22-64Q-31-69-27-79Q-24-85-14-86Q-22-91-16-91Q-2-94 10-87Q22-88 25-77Q29-70 23-63L13-58 6-61 0-56-10-61-18-58Z'
        : profile ? 'M-21-64Q-28-67-28-76Q-27-85-13-86Q-18-90-15-91Q0-94 11-88Q21-89 24-81Q26-77 23-73Q13-75 8-77Q9-72 3-70Q2-72-1-73Q-5-66-12-66L-16-61Z'
          : 'M-23-68Q-31-72-28-80Q-26-86-16-87Q-23-90-19-92Q-11-94 1-89Q13-93 24-85Q30-81 28-73Q25-67 19-66L17-73Q11-73 6-76Q-7-70-19-73L-19-67Z';
      shape(swoop, hair.base, 3.25);
      shape(back ? 'M-25-72Q-17-66 1-68Q17-64 25-73Q24-63 14-59L6-62 0-58-10-62-18-60Z'
        : 'M-26-76Q-17-79-6-78Q10-77 22-80Q25-76 23-73Q10-75 9-76Q4-70-1-71L0-75Q-12-70-19-73L-23-68Z', hair.dark, 0);
      shape('M-24-79Q-15-88 2-87Q12-86 17-82Q4-84-6-81Q-15-77-24-79Z', hair.light, 0);
      line('M-16-83Q-9-87-2-86', '#efad6b', 1.6);
      return;
    }
    const lock = back ? 'M-23-66Q-26-85-7-87Q9-91 21-81Q26-74 22-64L17-58 10-61 3-57-6-60-15-57-21-61Z'
      : profile ? 'M-20-64Q-27-75-19-82Q-8-90 7-87Q17-87 22-76L17-73Q11-72 7-79Q4-72-2-71L-4-75Q-10-69-14-63Z'
        : 'M-22-66Q-28-76-19-83Q-7-88 2-86Q12-91 20-82Q26-76 23-65L17-66Q16-77 11-78Q6-72-3-71L-1-77Q-8-72-17-75L-17-66Z';
    shape(lock, hair.base, 3.05);
    line('M-16-79Q-11-84-3-83M5-84Q10-84 14-81', hair.light, 2.6);
  }

  function headband() {
    const band = back ? 'M-23-73Q-2-67 24-72L23-66Q0-60-23-67Z'
      : profile ? 'M-25-74Q-14-76 3-76Q17-76 23-79L24-74Q17-71 2-71L-24-68Z'
        : 'M-25-75Q-11-77 1-75Q14-75 24-78L25-72Q11-68 0-70Q-12-72-23-68Z';
    if (back || profile) {
      const knot = profile ? -22 : -11;
      shape(`M${knot} -70q-12-3-14 6q5-3 10-1q-6 5-6 10q9-2 12-9Z`, '#e44732', 2.3);
    }
    shape(band, '#ee5037', 2.2);
    line(back ? 'M-19-69Q0-65 17-68' : 'M-20-73Q-10-75-4-73', '#ff9a5a', 1.7);
  }

  function workHat() {
    if (seller) {
      if (profile || back) {
        shape('M-22-79Q-33-80-32-71Q-27-72-23-74Q-29-71-26-65Q-19-69-18-76Z', '#d56a58', 2.4);
      }
      shape('M-23-76Q-24-83-16-86Q-16-91-8-90Q2-94 10-89Q24-88 25-78L20-73Q4-76-21-71Z', '#f2a477', 3.1);
      shape('M-23-76Q-3-82 25-78L20-73Q1-76-21-71Z', '#c56656', 1.9);
      line('M-15-83Q-7-89 1-86M8-86l5 1', '#ffd5a5', 2.3);
      return;
    }
    shape('M-34-74Q-34-79-22-81Q-16-83-12-89Q-7-94 4-92Q14-93 21-83Q33-81 35-76Q36-71 19-70Q-5-68-28-71Z', '#f9c86a', 3.1);
    shape('M-33-75Q-6-74 32-77Q34-74 30-73Q8-68-28-71Z', '#c98c48', 0);
    line('M-22-78Q0-75 23-79', '#c98c48', 2.1);
    line('M-11-87Q-4-91 4-89M-28-75l7 1M15-75l7-1', '#fff0aa', 1.7);
    shape('M-14-85Q2-82 17-86L21-82Q7-77-18-81Z', '#618148', 1.85);
  }

  function face() {
    const head = profile ? 'M-22-68Q-23-85 0-86Q18-86 23-69L28-64Q30-60 25-57Q24-51 13-48Q1-44-12-51Q-22-55-22-68Z'
      : 'M-23-70Q-23-87 0-87Q23-87 23-70Q26-56 16-50Q1-43-14-49Q-26-53-23-70Z';
    if (!profile) {
      shape('M-19-67Q-27-74-30-66Q-32-58-22-56Z', SKIN, 2.7);
      shape('M19-67Q27-74 30-66Q32-58 22-56Z', SKIN, 2.7);
      line('M-27-64q3-2 5 2M27-64q-3-2-5 2', SKIN_SHADE, 1.8);
    }
    shape(head, back ? hair.dark : SKIN, 3.25);
    if (!back) {
      shape(profile ? 'M-20-68Q-14-70-14-61Q-7-48 12-50Q20-51 25-56Q20-48 8-47Q-12-47-18-57Z'
        : 'M-22-64Q-14-60-15-55Q-2-47 16-53L23-59Q21-48 4-46Q-13-46-20-54Z', SKIN_SHADE, 0);
    }
    context.save();
    context.translate(0, 2.5);
    forelock();
    if (keeper || seller) workHat();
    context.restore();
    if (hero) {
      headband();
      if (!back) {
        shape(profile ? 'M-12-80Q2-85 20-81Q24-79 23-75Q15-77 12-76Q5-73-4-74L0-78Q-6-76-12-77Z'
          : 'M-21-80Q-8-89 9-85Q20-84 24-77Q17-79 13-77Q4-71-8-71Q-5-73-4-76Q-15-72-21-80Z', hair.base, 2.55);
        line(profile ? 'M-8-80Q1-83 10-82' : 'M-15-81Q-6-86 4-84', hair.light, 2.1);
      }
    }
    if (back) return;

    const faceX = profile ? 16 : 0;
    const eyeY = keeper ? -62.5 : -63;
    const eyeSize = keeper ? .86 : dealer ? .94 : 1;
    if (profile) {
      line(dealer ? 'M7-70Q13-74 20-71' : 'M7-72Q13-76 20-73', INK, 2.1);
      eye(13, eyeY, eyeSize);
      shape('M-15-66Q-20-69-21-63Q-22-57-15-57Q-11-58-12-62Z', SKIN, 2.4);
      line('M-18-62q1-2 4 0', SKIN_SHADE, 1.6);
      oval(7, -55.5, 4.3, 2.05, '#f28b77');
    } else {
      line(dealer ? 'M-17-70Q-12-74-6-70M5-70Q12-75 17-72' : 'M-17-71Q-12-75-6-72M5-71Q11-75 16-72', INK, 2.1);
      eye(-10, eyeY, eyeSize);
      eye(10, eyeY - (dealer ? 1 : 0), eyeSize);
      oval(-16, -55, 4.2, 2, '#f28b77');
      oval(16, -55, 4.2, 2, '#f28b77');
      line('M-2-57Q2-60 4-57', '#ad624e', 1.6);
    }
    if (keeper) {
      shape(profile ? 'M6-56Q16-54 25-59Q26-54 21-51Q17-43 10-45Q5-46 6-56Z'
        : 'M-13-56Q-6-52 0-56Q8-52 14-56Q16-49 11-46Q7-42 2-46Q-4-42-8-46Q-16-48-13-56Z', '#e9d5b2', 2.4);
      line(`M${faceX - 3} -52q3 2 6-1`, INK, 1.65);
      line(`M${faceX - 7} -51l1 3`, '#fff1d1', 1.5);
    } else if (hero || buyer) {
      shape(`M${faceX - 4} -53q5 2 9-1q-2 7-6 5q-2-1-3-4Z`, '#793b39', 1.45);
      line(`M${faceX} -52l2-.4`, '#fff0d2', 1.25);
    } else {
      line(`M${faceX - 4} -53q5 3 9-2`, INK, 1.65);
    }
  }

  context.save();
  context.translate(CELL.width / 2, CELL.foot);
  if (direction === 'left') context.scale(-1, 1);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  const nearLeg = profile || back ? 1 : lift > 0 ? 1 : -1;
  leg(-nearLeg);
  leg(nearLeg);
  context.translate(0, -bob);
  arm(-1);
  tunic();
  if (hero && profile) talismanBag();
  const hand = arm(1);
  if (hero && !profile) talismanBag();
  if (buyer && !marketOveralls) basket(hand.x, hand.y);
  face();
  context.restore();
}
