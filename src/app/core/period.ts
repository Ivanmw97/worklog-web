export type Preset = 'all' | 'thisMonth' | 'lastMonth';

export interface Period {
  from: string;
  to: string;
}

export function presetPeriod(preset: Preset, today: Date): Period {
  if (preset === 'all') {
    return { from: '', to: '' };
  }
  const month = today.getMonth() - (preset === 'lastMonth' ? 1 : 0);
  return {
    from: toIso(new Date(today.getFullYear(), month, 1)),
    to: toIso(new Date(today.getFullYear(), month + 1, 0)),
  };
}

// toISOString pasaría a UTC y podría cambiar de día.
function toIso(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
