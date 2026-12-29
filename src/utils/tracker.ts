import type { TrackerState } from '../types/tracker';

export const STORAGE_KEY = 'mytracker_v1';
export const DEFAULT_MAX_CALS = 2000;

export const DEFAULT_STATE: TrackerState = {
  pesos: {},
  agua: {},
  catalogo: [],
  comidas: {},
  maxCals: DEFAULT_MAX_CALS,
};

export function loadTrackerState(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    const rawMax = Number(parsed.maxCals);
    return {
      pesos: parsed.pesos && typeof parsed.pesos === 'object' ? parsed.pesos : {},
      agua: parsed.agua && typeof parsed.agua === 'object' ? parsed.agua : {},
      catalogo: Array.isArray(parsed.catalogo) ? parsed.catalogo : [],
      comidas: parsed.comidas && typeof parsed.comidas === 'object' ? parsed.comidas : {},
      maxCals: Number.isFinite(rawMax) && rawMax >= 100 ? Math.round(rawMax) : DEFAULT_MAX_CALS,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveTrackerState(state: TrackerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota si localStorage no está disponible
  }
}

export function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-PE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
}

export interface WeightPrediction {
  predicted: number;
  rateWeek: number;
  slope: number;
  intercept: number;
  entries: { date: string; t: number; y: number }[];
  targetT: number;
}

export function computeWeightPrediction(
  pesos: Record<string, number>,
  targetStr: string
): WeightPrediction | null {
  if (!targetStr) return null;

  const entries = Object.entries(pesos)
    .map(([date, val]) => ({
      date,
      t: new Date(`${date}T00:00:00`).getTime() / 86400000,
      y: Number(val),
    }))
    .filter((e) => Number.isFinite(e.y))
    .sort((a, b) => a.t - b.t);

  if (entries.length < 2) return null;

  const n = entries.length;
  const sumX = entries.reduce((s, e) => s + e.t, 0);
  const sumY = entries.reduce((s, e) => s + e.y, 0);
  const sumXY = entries.reduce((s, e) => s + e.t * e.y, 0);
  const sumXX = entries.reduce((s, e) => s + e.t * e.t, 0);
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return null;

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const targetT = new Date(`${targetStr}T00:00:00`).getTime() / 86400000;
  const predicted = intercept + slope * targetT;
  const rateWeek = slope * 7;

  return { predicted, rateWeek, slope, intercept, entries, targetT };
}

export function getLast14Days(): string[] {
  const today = getTodayStr();
  return Array.from({ length: 14 }, (_, i) => shiftDate(today, -i));
}

export const CATEGORY_LABELS: Record<'principal' | 'snack' | 'bebida', string> = {
  principal: 'Plato principal',
  snack: 'Snack',
  bebida: 'Bebida',
};
