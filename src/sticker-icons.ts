import type { Area } from './save';

export const STICKER_ICON_SIZE = 48;

export function paintStickerIcon(context: CanvasRenderingContext2D, area: Area): void {
  const ink = '#39241f';

  function shape(contour: string, color: string, width = 2.8) {
    const path = new Path2D(contour);
    context.fillStyle = color;
    context.fill(path);
    if (width) {
      context.lineWidth = width;
      context.strokeStyle = ink;
      context.stroke(path);
    }
  }

  function line(contour: string, color: string, width = 2) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke(new Path2D(contour));
  }

  context.save();
  context.lineCap = 'round';
  context.lineJoin = 'round';

  switch (area) {
    case 'farm':
      shape('M5 34L12 25H34L43 34L39 41H9Z', '#c97843');
      shape('M6 34L13 27H34L42 34L37 37H12Z', '#eda353', 0);
      line('M12 33Q25 28 36 33M15 37L17 39M32 36L35 38', '#9b5339');
      line('M23 32Q24 21 23 17', ink, 4);
      line('M23 30Q24 23 23 19', '#8ab556', 1.8);
      shape('M24 24Q8 25 7 12Q20 11 24 24Z', '#69a955');
      shape('M23 22Q23 8 39 6Q40 21 23 22Z', '#92c656');
      line('M15 17l6 4M28 17q2-5 7-7', '#d9e881', 2.15);
      break;
    case 'ranch':
      shape('M8 22L24 10L40 22V39H8Z', '#db7156');
      shape('M5 22L20 8Q24 5 27 8L43 22L39 25L24 13L9 25Z', '#f2b767');
      line('M10 21L22 10', '#ffe09a');
      shape('M17 39V27Q24 22 31 27V39Z', '#77424e');
      shape('M6 36H14V31H18V42H6ZM33 36H39V31H43V42H33Z', '#ffe4b0', 2.35);
      line('M20 31l8 5M27 31l-7 5', '#d39376', 1.8);
      break;
    case 'market':
      shape('M9 19H39L36 40H12Z', '#dc9158');
      shape('M14 20H34V34H14Z', '#774133', 1.9);
      shape('M15 34Q11 27 17 26Q23 24 23 33Z', '#eb7056', 1.8);
      shape('M24 33Q21 26 28 24Q34 25 32 33Z', '#89b654', 1.8);
      shape('M8 33H40L37 40H11Z', '#f4bc74', 2.3);
      shape('M10 9H38L44 21Q41 26 36 22Q30 27 24 22Q18 27 12 22Q7 26 4 21Z', '#f8d981');
      shape('M16 10H23L21 21Q18 25 13 22ZM29 10H35L36 21Q32 25 27 22Z', '#ee7450', 0);
      line('M13 12H20M28 12h6', '#fff5c9', 1.8);
      break;
    case 'build':
      shape('M17 24L22 22L38 36Q42 41 37 43Q35 44 31 41L17 28Z', '#cb8051');
      line('M24 27L35 38', '#f5b879', 1.8);
      shape('M6 20L18 8Q21 5 24 8L34 18Q36 21 33 24L21 35Q19 38 15 35L6 26Q3 23 6 20Z', '#7ca4a5');
      shape('M7 20L18 9Q21 6 24 9L33 18L27 20L19 12L9 23Z', '#bee0d5', 0);
      line('M10 16L25 31M23 8L35 20', '#456876', 2.15);
      break;
    case 'shop':
      line('M16 19C13 4 34 4 32 19', ink, 6);
      line('M16 19C13 4 34 4 32 19', '#e9965a', 2.75);
      shape('M10 16Q23 14 38 16L42 39Q42 42 37 42H11Q6 42 6 38Z', '#edb95f');
      shape('M33 16H38L42 39Q42 42 37 42H30L34 37Z', '#d5864d', 0);
      shape('M18 25Q24 19 30 25Q36 31 29 36Q22 41 17 35Q13 30 18 25Z', '#8bc696', 2.1);
      shape('M22 28H27L28 33H22Z', '#fbde7f', 1.7);
      line('M12 22l-2 10M20 25l2-1', '#ffe7a2', 1.8);
      break;
    case 'gamble':
      shape('M12 10Q24 6 36 10L40 34H8Z', '#8d4975');
      shape('M16 11Q19 10 22 11L19 30L11 33Z', '#c47ca1', 0);
      shape('M8 31Q24 27 40 31L41 37Q24 43 7 37Z', '#e6aa62');
      line('M12 34Q23 32 28 33', '#ffe49f');
      shape('M27 26L36 24L43 31L40 40L31 43L24 36Z', '#fff1c9');
      shape('M35 33L43 31L40 40L31 43Z', '#e5b58b', 1.65);
      line('M27 26L35 33L31 43', ink, 1.65);
      line('M33 28h.1M30 31h.1M30 36h.1M38 36h.1', '#a64e4e', 2.15);
      break;
  }

  context.restore();
}
