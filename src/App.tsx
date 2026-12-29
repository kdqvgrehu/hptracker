/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Droplets,
  Scale,
  Utensils,
} from 'lucide-react';
import { AguaModule } from './components/AguaModule';
import { ComidasModule } from './components/ComidasModule';
import { TactileToast } from './components/HardwarePrimitives';
import { PesoModule } from './components/PesoModule';
import { PWAInstallButton } from './components/PWAInstallButton';
import type { CategoryFilter, MealCategory, TabId, TrackerState } from './types/tracker';
import { exportTrackerDataJSON, loadFromIndexedDB, saveToIndexedDB } from './utils/db';
import { DEFAULT_STATE, getTodayStr, shiftDate } from './utils/tracker';

const TABS: {
  id: TabId;
  label: string;
  Icon: typeof Utensils;
}[] = [
  { id: 'comidas', label: 'Comidas', Icon: Utensils },
  { id: 'peso', label: 'Peso', Icon: Scale },
  { id: 'agua', label: 'Agua', Icon: Droplets },
];

export default function App() {
  const [state, setState] = useState<TrackerState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('comidas');
  const [activeDate, setActiveDate] = useState<string>(() => getTodayStr());
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('todos');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    let active = true;
    loadFromIndexedDB().then((loaded) => {
      if (!active) return;
      setState(loaded);
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void saveToIndexedDB(state);
  }, [isHydrated, state]);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) return;
    const color =
      activeTab === 'comidas'
        ? '#5b4029'
        : activeTab === 'peso'
          ? '#e6e8ec'
          : '#14171c';
    metaTheme.setAttribute('content', color);
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== undefined) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== undefined) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const handleSetDate = useCallback((dateStr: string) => {
    if (dateStr) setActiveDate(dateStr);
  }, []);

  const handleExportData = useCallback(() => {
    const filename = exportTrackerDataJSON(state);
    showToast(`Exportado: ${filename}`);
  }, [showToast, state]);

  const handleAddMealToDay = useCallback(
    (id: string, comment: string) => {
      const meal = state.catalogo.find((m) => m.id === id);
      if (!meal) return;
      setState((prev) => {
        const currentDay = prev.comidas[activeDate] || [];
        return {
          ...prev,
          comidas: {
            ...prev.comidas,
            [activeDate]: [
              ...currentDay,
              {
                uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
                name: meal.name,
                cals: meal.cals,
                category: meal.category,
                comment,
              },
            ],
          },
        };
      });
      showToast(`Agregado: ${meal.name}`);
    },
    [activeDate, showToast, state.catalogo]
  );

  const handleRemoveMealFromDay = useCallback(
    (uid: string) => {
      setState((prev) => {
        const currentDay = prev.comidas[activeDate] || [];
        return {
          ...prev,
          comidas: {
            ...prev.comidas,
            [activeDate]: currentDay.filter((item) => item.uid !== uid),
          },
        };
      });
      showToast('Comida eliminada');
    },
    [activeDate, showToast]
  );

  const handleCreateCatalogMeal = useCallback(
    (name: string, cals: number, category: MealCategory) => {
      setState((prev) => ({
        ...prev,
        catalogo: [
          ...prev.catalogo,
          {
            id: Date.now().toString(36),
            name,
            cals,
            category,
          },
        ],
      }));
      showToast('Platillo guardado en catálogo');
    },
    [showToast]
  );

  const handleUpdateCatalogMeal = useCallback(
    (id: string, name: string, cals: number, category: MealCategory) => {
      setState((prev) => ({
        ...prev,
        catalogo: prev.catalogo.map((m) =>
          m.id === id ? { ...m, name, cals, category } : m
        ),
      }));
      showToast('Platillo actualizado');
    },
    [showToast]
  );

  const handleDeleteCatalogMeal = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        catalogo: prev.catalogo.filter((m) => m.id !== id),
      }));
      showToast('Platillo eliminado del catálogo');
    },
    [showToast]
  );

  const handleUpdateMealComment = useCallback(
    (uid: string, comment: string) => {
      setState((prev) => {
        const currentDay = prev.comidas[activeDate] || [];
        return {
          ...prev,
          comidas: {
            ...prev.comidas,
            [activeDate]: currentDay.map((item) =>
              item.uid === uid ? { ...item, comment } : item
            ),
          },
        };
      });
      showToast(comment ? 'Nota guardada' : 'Nota eliminada');
    },
    [activeDate, showToast]
  );

  const handleSavePeso = useCallback(
    (val: number) => {
      if (Number.isNaN(val) || val <= 0) {
        showToast('Ingresa un peso válido');
        return;
      }
      setState((prev) => ({
        ...prev,
        pesos: {
          ...prev.pesos,
          [activeDate]: val,
        },
      }));
      showToast(`Peso guardado: ${val.toFixed(1)} kg`);
    },
    [activeDate, showToast]
  );

  const handleDeletePeso = useCallback(() => {
    setState((prev) => {
      const nextPesos = { ...prev.pesos };
      delete nextPesos[activeDate];
      return {
        ...prev,
        pesos: nextPesos,
      };
    });
    showToast('Registro de peso borrado');
  }, [activeDate, showToast]);

  const handleIncrementAgua = useCallback(() => {
    setState((prev) => ({
      ...prev,
      agua: {
        ...prev.agua,
        [activeDate]: (prev.agua[activeDate] || 0) + 1,
      },
    }));
    showToast('+1L Mountain Gear');
  }, [activeDate, showToast]);

  const handleDecrementAgua = useCallback(() => {
    setState((prev) => ({
      ...prev,
      agua: {
        ...prev.agua,
        [activeDate]: Math.max(0, (prev.agua[activeDate] || 0) - 1),
      },
    }));
  }, [activeDate]);

  const isToday = activeDate === getTodayStr();
  const isLightWorld = activeTab === 'peso';
  const isWarmWorld = activeTab === 'comidas';
  const tabIndex = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );
  const trackTransform = `translate3d(-${tabIndex * (100 / 3)}%, 0, 0)`;

  const handleSelectTab = useCallback((id: TabId) => {
    setActiveTab(id);
    if (window.scrollY > 36) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-[100dvh] w-full flex justify-center">
      <div className="relative w-full max-w-[430px] min-h-[100dvh] flex flex-col overflow-x-clip shadow-[0_0_80px_rgba(0,0,0,0.55)]">
        {/* Fondo deslizante sincronizado entre los 3 mundos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-0"
        >
          <div
            className="flex h-full w-[300%] world-slide-track"
            style={{ transform: trackTransform }}
          >
            <div className="w-1/3 h-full shrink-0 world-wood-table" />
            <div className="w-1/3 h-full shrink-0 world-scale-surface" />
            <div className="w-1/3 h-full shrink-0 world-thermos-stage" />
          </div>
        </div>

        {/* Header neumórfico adaptado a cada mundo */}
        <header className="relative pt-ios-safe px-4 pt-3 pb-1.5 space-y-2.5 z-20">
          <div className="flex items-center justify-between gap-2">
            <h1
              className={`font-display text-lg font-semibold tracking-tight truncate transition-colors duration-300 ${
                isLightWorld
                  ? 'text-[#1e2126]'
                  : 'text-[#fbf8f3] [text-shadow:0_1px_4px_rgba(0,0,0,0.4)]'
              }`}
            >
              HábitosPesoTracker
            </h1>

            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton
                buttonClassName={
                  isLightWorld
                    ? 'neu-scale-btn'
                    : isWarmWorld
                      ? 'neu-warm-btn'
                      : 'neu-dark-btn'
                }
              />

              <button
                type="button"
                onClick={handleExportData}
                title="Exportar toda la información en JSON"
                className={`tap-press px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 min-h-[36px] shrink-0 whitespace-nowrap ${
                  isLightWorld
                    ? 'neu-scale-btn'
                    : isWarmWorld
                      ? 'neu-warm-btn'
                      : 'neu-dark-btn'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar</span>
              </button>
            </div>
          </div>

          {/* Selector de día neumórfico hundido */}
          <div
            className={`flex items-center gap-1.5 rounded-2xl p-1.5 transition-[background,box-shadow] duration-300 ${
              isLightWorld
                ? 'neu-scale-inset'
                : isWarmWorld
                  ? 'neu-warm-segmented'
                  : 'neu-dark-well'
            }`}
          >
            <button
              type="button"
              onClick={() => handleSetDate(shiftDate(activeDate, -1))}
              aria-label="Día anterior"
              className={`tap-press w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isLightWorld
                  ? 'neu-scale-btn'
                  : isWarmWorld
                    ? 'neu-warm-btn'
                    : 'neu-dark-btn'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <input
              type="date"
              value={activeDate}
              onChange={(e) => handleSetDate(e.target.value)}
              aria-label="Seleccionar fecha"
              className={`flex-1 min-w-0 font-instrument text-xs font-semibold bg-transparent focus:outline-none text-center px-1 transition-colors duration-300 ${
                isLightWorld ? 'text-[#1e2126] date-input-light' : 'text-[#f8f3eb]'
              }`}
            />

            <button
              type="button"
              onClick={() => handleSetDate(shiftDate(activeDate, 1))}
              aria-label="Día siguiente"
              className={`tap-press w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isLightWorld
                  ? 'neu-scale-btn'
                  : isWarmWorld
                    ? 'neu-warm-btn'
                    : 'neu-dark-btn'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleSetDate(getTodayStr())}
              className={`tap-press ml-0.5 px-3 h-9 rounded-xl text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                isToday
                  ? isLightWorld
                    ? 'neu-scale-primary'
                    : isWarmWorld
                      ? 'neu-espresso-btn'
                      : 'btn-pearl'
                  : isLightWorld
                    ? 'neu-scale-btn'
                    : isWarmWorld
                      ? 'neu-warm-btn'
                      : 'neu-dark-btn'
              }`}
            >
              Hoy
            </button>
          </div>
        </header>

        <main className="relative z-10 flex-1 overflow-x-clip">
          {!isHydrated ? (
            <div className="flex items-center justify-center py-24">
              <p
                className={`text-xs ${
                  isLightWorld ? 'text-[#646a75]' : 'text-white/65'
                }`}
              >
                Cargando...
              </p>
            </div>
          ) : (
            <div
              className="flex items-start w-[300%] world-slide-track"
              style={{ transform: trackTransform }}
            >
              <div
                aria-hidden={activeTab !== 'comidas'}
                inert={activeTab !== 'comidas'}
                className={`w-1/3 shrink-0 world-panel ${
                  activeTab === 'comidas'
                    ? 'opacity-100 scale-100'
                    : 'opacity-75 scale-[0.985] pointer-events-none max-h-[100dvh] overflow-hidden'
                }`}
              >
                <ComidasModule
                  activeDate={activeDate}
                  mealsToday={state.comidas[activeDate] || []}
                  catalog={state.catalogo}
                  activeCategory={activeCategory}
                  onCategoryChange={setActiveCategory}
                  onAddMealToDay={handleAddMealToDay}
                  onRemoveMealFromDay={handleRemoveMealFromDay}
                  onUpdateMealComment={handleUpdateMealComment}
                  onCreateCatalogMeal={handleCreateCatalogMeal}
                  onUpdateCatalogMeal={handleUpdateCatalogMeal}
                  onDeleteCatalogMeal={handleDeleteCatalogMeal}
                />
              </div>

              <div
                aria-hidden={activeTab !== 'peso'}
                inert={activeTab !== 'peso'}
                className={`w-1/3 shrink-0 world-panel ${
                  activeTab === 'peso'
                    ? 'opacity-100 scale-100'
                    : 'opacity-75 scale-[0.985] pointer-events-none max-h-[100dvh] overflow-hidden'
                }`}
              >
                <PesoModule
                  activeDate={activeDate}
                  pesos={state.pesos}
                  onSelectDate={handleSetDate}
                  onSavePeso={handleSavePeso}
                  onDeletePeso={handleDeletePeso}
                />
              </div>

              <div
                aria-hidden={activeTab !== 'agua'}
                inert={activeTab !== 'agua'}
                className={`w-1/3 shrink-0 world-panel ${
                  activeTab === 'agua'
                    ? 'opacity-100 scale-100'
                    : 'opacity-75 scale-[0.985] pointer-events-none max-h-[100dvh] overflow-hidden'
                }`}
              >
                <AguaModule
                  activeDate={activeDate}
                  agua={state.agua}
                  onSelectDate={handleSetDate}
                  onIncrement={handleIncrementAgua}
                  onDecrement={handleDecrementAgua}
                />
              </div>
            </div>
          )}
        </main>

        {/* Barra inferior flotante neumórfica opaca con indicador deslizante */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-ios-safe z-30 pointer-events-none">
          <nav
            aria-label="Navegación principal"
            className={`relative pointer-events-auto rounded-full p-1.5 grid grid-cols-3 ${
              isLightWorld
                ? 'neu-dock-light'
                : isWarmWorld
                  ? 'neu-dock-warm'
                  : 'neu-dock-dark'
            }`}
          >
            {/* Indicador hundido deslizante */}
            <div
              aria-hidden="true"
              className={`dock-indicator pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-12px)/3)] rounded-full ${
                isLightWorld
                  ? 'neu-scale-inset'
                  : isWarmWorld
                    ? 'neu-warm-well'
                    : 'neu-dark-well'
              }`}
              style={{ transform: `translate3d(${tabIndex * 100}%, 0, 0)` }}
            />

            {TABS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative z-10 tap-press rounded-full py-2 px-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] cursor-pointer transition-colors duration-300 ${
                    isActive
                      ? isLightWorld
                        ? 'text-[#171a1e]'
                        : isWarmWorld
                          ? 'text-[#231b14]'
                          : 'text-[#6ed4f2]'
                      : isLightWorld
                        ? 'text-[#6a707c] hover:text-[#1e2126]'
                        : isWarmWorld
                          ? 'text-[#6c5e4e] hover:text-[#231b14]'
                          : 'text-[#8e97a6] hover:text-white'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.3 : 1.8} />
                  <span className="text-[10px] font-semibold tracking-[0.01em]">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <TactileToast message={toastMessage} />
      </div>
    </div>
  );
}
