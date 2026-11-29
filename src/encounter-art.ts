const encounterArt = import.meta.glob<string>('../assets/game/ui/encounter/*.webp', { eager: true, query: '?url', import: 'default' });

export function encounterImage(name: string, className: string): string {
  const source = encounterArt[`../assets/game/ui/encounter/${name}.webp`];
  return source ? `<img class="${className}" src="${source}" alt="" draggable="false">` : '';
}
