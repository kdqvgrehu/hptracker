import { Minus, Plus } from 'lucide-react';
import { formatShortDate, getLast14Days } from '../utils/tracker';

interface AguaModuleProps {
  activeDate: string;
  agua: Record<string, number>;
  onSelectDate: (dateStr: string) => void;
  onIncrement: () => void;
  onDecrement: () => void;
}

const GOAL_LITERS = 4;

export function AguaModule({
  activeDate,
  agua,
  onSelectDate,
  onIncrement,
  onDecrement,
}: AguaModuleProps) {
  const count = agua[activeDate] || 0;
  const fillRatio = Math.min(1, count / GOAL_LITERS);
  const last14 = getLast14Days();

  return (
    <section aria-label="Agua" className="px-4 pt-3 pb-28 space-y-5">
      <div className="flex items-baseline justify-between px-0.5">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f4f6f8]">
          Hidratación
        </h2>
        <p className="text-xs font-medium text-[#9aa4b2] tabular-nums">
          {formatShortDate(activeDate)} · {count.toFixed(1)}/{GOAL_LITERS} L
        </p>
      </div>

      {/* Termo completo Mountain Gear negro mate */}
      <div className="flex flex-col items-center w-full max-w-[320px] mx-auto pt-1">
        <div className="mg-handle-arch w-40 h-14 rounded-t-[1.5rem] rounded-b-sm px-3.5 pt-2.5 pb-1 flex items-center justify-center">
          <div className="mg-handle-cutout w-full h-full rounded-[0.8rem]" />
        </div>

        <div className="mg-lid-base relative w-44 h-10 rounded-b-md -mt-[1px] flex items-end justify-center pb-1 z-10">
          <div
            aria-hidden="true"
            className="w-14 h-5 rounded bg-gradient-to-b from-[#08090b] via-[#17191d] to-[#262a30] border border-black/80 shadow-[inset_0_2px_5px_rgba(0,0,0,0.85)]"
          />
        </div>

        <div className="mg-steel-ring w-[10.4rem] h-4 -mt-[1px] z-10" />
        <div className="mg-bottle-shoulder w-full h-9 rounded-t-[2.75rem] -mt-[1px]" />

        <div className="mg-bottle-body relative w-full overflow-hidden flex flex-col items-center justify-between pt-9 pb-7 px-6 min-h-[385px]">
          <div
            aria-hidden="true"
            className="mg-liquid absolute left-0 right-0 bottom-0 h-full pointer-events-none"
            style={{ transform: `scaleY(${fillRatio})` }}
          >
            {count > 0 && (
              <>
                <span className="mg-bubble absolute left-[20%] bottom-10 w-1.5 h-1.5 rounded-full bg-white/45" />
                <span
                  className="mg-bubble absolute left-[46%] bottom-16 w-1.5 h-1.5 rounded-full bg-white/35"
                  style={{ animationDelay: '1.6s' }}
                />
                <span
                  className="mg-bubble absolute left-[72%] bottom-8 w-2 h-2 rounded-full bg-white/40"
                  style={{ animationDelay: '3.1s' }}
                />
              </>
            )}
          </div>

          {count > 0 && (
            <div
              aria-hidden="true"
              className="mg-meniscus pointer-events-none absolute left-0 right-0 h-2 transition-[bottom] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ bottom: `calc(${fillRatio * 100}% - 4px)` }}
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-9 bottom-16 flex flex-col justify-between items-end font-instrument text-[9px] font-medium text-white/40 z-10"
          >
            <span>4L —</span>
            <span>3L —</span>
            <span>2L —</span>
            <span>1L —</span>
          </div>

          {/* Lectura hundida neumórfica oscura integrada al termo */}
          <div className="mg-readout-inset relative z-10 w-full max-w-[210px] rounded-[1.75rem] px-5 py-5 text-center">
            <span className="text-[11px] font-medium text-white/60">Meta diaria 4L</span>
            <p className="font-display text-[3.85rem] font-semibold leading-none text-white mt-1.5">
              {count}
              <span className="text-2xl font-normal text-white/40 ml-1">/{GOAL_LITERS}</span>
            </p>
            <p className="font-instrument text-[11px] font-medium text-[#7ddaf5] mt-1.5">
              {count.toFixed(1)} L tomados
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-6 my-5">
            <button
              type="button"
              onClick={onDecrement}
              aria-label="Restar 1 litro de agua"
              className="neu-dark-btn tap-press w-14 h-14 rounded-full flex items-center justify-center"
            >
              <Minus className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onIncrement}
              aria-label="Sumar 1 litro de agua"
              className="btn-pearl tap-press w-[4.25rem] h-[4.25rem] rounded-full flex items-center justify-center"
            >
              <Plus className="w-7 h-7 stroke-[2.2]" />
            </button>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-2 pt-2 opacity-80 select-none">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-[#b8bcc2]"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="11" y="2" width="2" height="20" rx="0.5" />
              <rect x="6" y="4" width="1.8" height="16" rx="0.5" transform="rotate(-12 6 12)" />
              <rect x="16.2" y="4" width="1.8" height="16" rx="0.5" transform="rotate(12 17 12)" />
              <rect x="2.5" y="11" width="19" height="2" rx="0.5" />
            </svg>
            <span className="font-display italic font-semibold tracking-[0.12em] text-sm leading-none text-[#c5c9cf]">
              MOUNTAIN GEAR
            </span>
          </div>
        </div>

        <div className="mg-steel-ring w-full h-5 rounded-b-[1.85rem] shadow-[0_18px_36px_rgba(0,0,0,0.72)]" />
      </div>

      {/* Historial de 14 días en neumorfismo oscuro */}
      <div className="neu-dark-card rounded-[1.75rem] p-4 space-y-2.5">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="text-sm font-semibold text-[#f2f4f7]">Últimos 14 días</h3>
          <span className="font-instrument text-[11px] font-medium text-[#7ddaf5]">
            {last14.filter((d) => (agua[d] || 0) >= GOAL_LITERS).length}/14 metas
          </span>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto px-1 py-1 ios-scroll">
          {last14.map((d) => {
            const c = agua[d] || 0;
            const barRatio = Math.min(1, c / GOAL_LITERS);
            const isSelected = d === activeDate;
            return (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDate(d)}
                className={`neu-dark-well tap-press relative w-full overflow-hidden rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-[13px] text-white min-h-[44px] cursor-pointer ${
                  isSelected ? 'ring-1 ring-[#6fd3f2]/80' : ''
                }`}
              >
                <div
                  aria-hidden="true"
                  className="mg-history-fill absolute inset-0 opacity-75 pointer-events-none"
                  style={{ transform: `scaleX(${barRatio})` }}
                />
                <span className="relative z-10 font-medium [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
                  {formatShortDate(d)}
                </span>
                <span className="relative z-10 font-instrument text-xs font-semibold [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
                  {c}/{GOAL_LITERS} L
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
