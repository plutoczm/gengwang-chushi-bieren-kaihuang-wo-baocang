import type { RumorProp } from './rumors';

const artwork = import.meta.glob<string>('../assets/game/props/rumors/*.webp', { eager: true, query: '?url', import: 'default' });

export function rumorPicture(prop: RumorProp): string | undefined {
  return artwork[`../assets/game/props/rumors/${prop}.webp`];
}

const drawings = new Map<RumorProp, HTMLCanvasElement>();

export function rumorDrawing(prop: RumorProp): HTMLCanvasElement | undefined {
  const cached = drawings.get(prop);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 112;
  const pen = canvas.getContext('2d')!;
  pen.lineJoin = pen.lineCap = 'round';
  const ink = '#694c48';
  const rect = (x: number, y: number, width: number, height: number, radius: number, color: string) => {
    pen.beginPath();
    pen.roundRect(x, y, width, height, radius);
    pen.fillStyle = color;
    pen.fill();
    pen.lineWidth = 3;
    pen.strokeStyle = ink;
    pen.stroke();
  };
  const line = (color: string, width: number, points: number[]) => {
    pen.beginPath();
    pen.moveTo(points[0], points[1]);
    for (let index = 2; index < points.length; index += 2) pen.lineTo(points[index], points[index + 1]);
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke();
  };

  switch (prop) {
    case 'cut-tray':
      rect(12, 42, 88, 45, 12, '#c98956');
      for (const y of [49, 65]) {
        for (const x of [23, 43, 63, 83]) rect(x, y, 13, 12, 3, '#e5bb6a');
      }
      line('#ffe7a7', 3, [20, 82, 86, 82]);
      break;
    case 'photo-frame':
      rect(10, 22, 92, 68, 9, '#c48861');
      rect(19, 30, 74, 52, 4, '#c6e5ce');
      line('#78a283', 7, [23, 72, 43, 51, 54, 64, 68, 48, 89, 68]);
      line('#fff4b6', 5, [75, 38, 76, 39]);
      for (const x of [26, 80]) line('#fff4d4', 2, [x, 36, x, 46]);
      break;
    case 'footprint-board':
      rect(13, 34, 86, 56, 14, '#cb9660');
      for (const [x, y] of [[37, 60], [64, 47]]) {
        pen.beginPath();
        pen.ellipse(x, y + 12, 8, 14, .46, 0, Math.PI * 2);
        pen.fillStyle = '#fce1ab';
        pen.fill();
        line('#fce1ab', 7, [x + 7, y - 5, x + 9, y - 8]);
      }
      break;
    case 'length-ruler':
      rect(8, 42, 96, 34, 8, '#f1c65c');
      for (let x = 17; x <= 95; x += 8) line(ink, 2, [x, 45, x, x % 3 === 0 ? 62 : 55]);
      break;
    case 'cat-banner':
      line(ink, 6, [36, 95, 36, 23, 84, 23]);
      rect(39, 25, 49, 47, 6, '#ae91c8');
      line('#ffeab6', 4, [49, 60, 59, 43, 65, 55, 76, 40]);
      break;
    case 'blank-plan':
      rect(17, 26, 78, 63, 5, '#edd7a5');
      rect(12, 24, 10, 67, 5, '#bf9368');
      rect(90, 24, 10, 67, 5, '#bf9368');
      for (const y of [44, 58, 72]) line('#b79373', 2, [29, y, 64, y]);
      line('#86a29a', 4, [68, 68, 74, 74, 85, 55]);
      break;
    case 'lucky-ribbon':
      rect(29, 24, 54, 57, 16, '#d96562');
      line('#fbd685', 4, [44, 31, 40, 53, 45, 74]);
      line('#fbd685', 4, [68, 31, 72, 53, 67, 74]);
      line('#a74d4f', 6, [55, 78, 56, 95]);
      line('#fbd685', 5, [47, 81, 65, 81]);
      break;
    default:
      return undefined;
  }
  drawings.set(prop, canvas);
  return canvas;
}
