import type { TrackerState } from '../types/tracker';
import {
  DEFAULT_MAX_CALS,
  DEFAULT_STATE,
  STORAGE_KEY,
  loadTrackerState,
  saveTrackerState,
} from './tracker';

const DB_NAME = 'mytracker_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracker_store';
const STATE_KEY = 'current_state';

function normalizeState(raw: unknown): TrackerState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_STATE };
  }
  const parsed = raw as Partial<TrackerState>;
  const rawMax = Number(parsed.maxCals);
  return {
    pesos: parsed.pesos && typeof parsed.pesos === 'object' ? parsed.pesos : {},
    agua: parsed.agua && typeof parsed.agua === 'object' ? parsed.agua : {},
    catalogo: Array.isArray(parsed.catalogo) ? parsed.catalogo : [],
    comidas: parsed.comidas && typeof parsed.comidas === 'object' ? parsed.comidas : {},
    maxCals: Number.isFinite(rawMax) && rawMax >= 100 ? Math.round(rawMax) : DEFAULT_MAX_CALS,
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Error abriendo IndexedDB'));
  });
}

export async function loadFromIndexedDB(): Promise<TrackerState> {
  try {
    const db = await openDatabase();
    const existing = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(STATE_KEY);
      getReq.onsuccess = () => resolve(getReq.result);
      getReq.onerror = () => reject(getReq.error);
    });
    db.close();

    if (existing !== undefined) {
      return normalizeState(existing);
    }

    // Migración automática desde localStorage (mytracker_v1) si existe data previa
    const legacy = loadTrackerState();
    const hasLegacyData =
      Object.keys(legacy.pesos).length > 0 ||
      Object.keys(legacy.agua).length > 0 ||
      legacy.catalogo.length > 0 ||
      Object.keys(legacy.comidas).length > 0;

    if (hasLegacyData) {
      await saveToIndexedDB(legacy);
      return legacy;
    }

    return { ...DEFAULT_STATE };
  } catch {
    return loadTrackerState();
  }
}

export async function saveToIndexedDB(state: TrackerState): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Respaldo silencioso en localStorage si IndexedDB falla en modo restringido
    saveTrackerState(state);
  }
}

export function exportTrackerDataJSON(state: TrackerState): string {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  const payload = {
    app: 'HábitosPesoTracker',
    storage: 'IndexedDB',
    legacyKey: STORAGE_KEY,
    exportedAt: now.toISOString(),
    data: state,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const filename = `habitospesotracker-backup-${stamp}.json`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}
