import { useEffect, useState } from 'react';
import { Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import {
  computeWeightPrediction,
  formatShortDate,
  getLast14Days,
  getTodayStr,
  shiftDate,
} from '../utils/tracker';

interface PesoModuleProps {
  activeDate: string;
  pesos: Record<string, number>;
  onSelectDate: (dateStr: string) => void;
  onSavePeso: (weight: number) => void;
  onDeletePeso: () => void;
}

export function PesoModule({
  activeDate,
  pesos,
  onSelectDate,
  onSavePeso,
  onDeletePeso,
}: PesoModuleProps) {
  const recordedWeight = pesos[activeDate];
  const [inputValue, setInputValue] = useState(
    recordedWeight !== undefined ? String(recordedWeight) : ''
  );
  const [predictDate, setPredictDate] = useState(() => shiftDate(getTodayStr(), 7));

  useEffect(() => {
    setInputValue(recordedWeight !== undefined ? String(recordedWeight) : '');
  }, [activeDate, recordedWeight]);

  const prediction = computeWeightPrediction(pesos, predictDate);
  const last14 = getLast14Days();

  const handleSave = () => {
    onSavePeso(parseFloat(inputValue));
  };

  const renderSparkline = () => {
    if (!prediction) return null;
    const allPoints = [
      ...prediction.entries.map((e) => ({ t: e.t, y: e.y })),
      { t: prediction.targetT, y: prediction.predicted },
    ];
    const minT = Math.min(...allPoints.map((p) => p.t));
    const maxT = Math.max(...allPoints.map((p) => p.t));
    const minY = Math.min(...allPoints.map((p) => p.y));
    const maxY = Math.max(...allPoints.map((p) => p.y));
    const rangeT = maxT - minT || 1;
    const rangeY = Math.max(maxY - minY, 0.5);

    const w = 240;
    const h = 48;
    const padX = 10;
    const padY = 9;

    const toX = (t: number) => padX + ((t - minT) / rangeT) * (w - padX * 2);
    const toY = (y: number) => h - padY - ((y - minY) / rangeY) * (h - padY * 2);

    const lineStart = { x: toX(minT), y: toY(prediction.intercept + prediction.slope * minT) };
    const lineEnd = { x: toX(maxT), y: toY(prediction.intercept + prediction.slope * maxT) };
    const lastEntry = prediction.entries[prediction.entries.length - 1];

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-12 mt-2" aria-hidden="true">
        <line
          x1={lineStart.x}
          y1={lineStart.y}
          x2={lineEnd.x}
          y2={lineEnd.y}
          stroke="rgba(34, 38, 45, 0.16)"
          strokeWidth="1.25"
          strokeDasharray="3 3"
        />
        {prediction.entries.length > 1 && (
          <polyline
            fill="none"
            stroke="#22262d"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={prediction.entries.map((e) => `${toX(e.t)},${toY(e.y)}`).join(' ')}
          />
        )}
        {prediction.entries.map((e) => (
          <circle key={e.date} cx={toX(e.t)} cy={toY(e.y)} r="2.8" fill="#22262d" />
        ))}
        <line
          x1={toX(lastEntry.t)}
          y1={toY(lastEntry.y)}
          x2={toX(prediction.targetT)}
          y2={toY(prediction.predicted)}
          stroke="#2fa89d"
          strokeWidth="1.6"
          strokeDasharray="2.5 2.5"
        />
        <circle
          cx={toX(prediction.targetT)}
          cy={toY(prediction.predicted)}
          r="3.8"
          fill="#2fa89d"
          stroke="#e6e8ec"
          strokeWidth="1.8"
        />
      </svg>
    );
  };

  return (
    <section aria-label="Peso" className="px-4 pt-3 pb-28 space-y-5">
      <div className="flex items-baseline justify-between px-0.5">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1e2126]">
          Balanza
        </h2>
        <p className="text-xs font-medium text-[#646a75] tabular-nums">
          {formatShortDate(activeDate)} · {recordedWeight !== undefined ? 'Guardado' : 'Sin registro'}
        </p>
      </div>

      {/* Balanza de baño inteligente original (neumorfismo puro con 4 almohadillas y visor OLED) */}
      <div className="scale-platform rounded-[2.5rem] p-5 space-y-5">
        {/* Par superior de almohadillas metálicas de contacto */}
        <div className="grid grid-cols-2 gap-4 px-2">
          <div aria-hidden="true" className="scale-electrode h-5 rounded-full" />
          <div aria-hidden="true" className="scale-electrode h-5 rounded-full" />
        </div>

        {/* Visor LED oscuro hundido en la parte superior central (estilo balanza real) */}
        <div className="scale-led-window rounded-[1.5rem] px-5 py-5 text-center space-y-1">
          <div className="flex items-center justify-between text-[10px] font-instrument uppercase tracking-[0.18em] text-white/45">
            <span>{recordedWeight !== undefined ? 'Registrado' : 'Listo'}</span>
            <span>kg</span>
          </div>

          <input
            type="number"
            step="0.1"
            min="0"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
            placeholder="--.-"
            aria-label="Peso actual en kilogramos"
            className="font-display w-full text-center text-[4.5rem] font-semibold tracking-[-0.03em] leading-none bg-transparent text-[#f8fafc] placeholder-white/20 focus:outline-none py-1"
          />

          {/* Línea central calibrada bajo la cifra */}
          <div className="flex items-center justify-center gap-1 pt-1" aria-hidden="true">
            <span className="w-8 h-[1.5px] rounded-full bg-white/15" />
            <span className="w-2 h-2 rounded-full bg-[#44d6c8] shadow-[0_0_8px_rgba(68,214,200,0.8)]" />
            <span className="w-8 h-[1.5px] rounded-full bg-white/15" />
          </div>
        </div>

        {/* Par inferior de almohadillas metálicas */}
        <div className="grid grid-cols-2 gap-4 px-2">
          <div aria-hidden="true" className="scale-electrode h-5 rounded-full" />
          <div aria-hidden="true" className="scale-electrode h-5 rounded-full" />
        </div>

        {/* Acciones táctiles neumórficas */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="neu-scale-primary tap-press flex-1 py-3.5 rounded-2xl text-[13px] font-semibold min-h-[50px]"
          >
            Guardar peso
          </button>
          <button
            type="button"
            onClick={onDeletePeso}
            aria-label="Borrar peso"
            className="neu-vermilion-btn tap-press px-4 py-3.5 rounded-2xl text-[13px] font-semibold flex items-center justify-center gap-1.5 min-h-[50px]"
          >
            <Trash2 className="w-4 h-4" />
            <span>Borrar</span>
          </button>
        </div>
      </div>

      {/* Predictor por tendencia — tarjeta neumórfica */}
      <div className="neu-scale-card rounded-[1.75rem] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#1e2126]">Tendencia</h3>
          <input
            type="date"
            value={predictDate}
            onChange={(e) => setPredictDate(e.target.value)}
            aria-label="Fecha objetivo para proyección de peso"
            className="neu-scale-inset date-input-light font-instrument text-[11px] font-medium text-[#1e2126] px-2.5 py-1.5 rounded-xl focus:outline-none"
          />
        </div>

        <div className="neu-scale-inset rounded-2xl px-4 py-3.5 text-center">
          {prediction ? (
            <div>
              <p className="text-[11px] font-medium text-[#646a75]">
                Proyección para {formatShortDate(predictDate)}
              </p>
              <p className="font-display text-4xl font-semibold text-[#171a1e] leading-tight mt-0.5">
                {prediction.predicted.toFixed(1)} kg
              </p>
              <p className="text-[11px] font-medium text-[#4a515c] flex items-center justify-center gap-1 mt-0.5 tabular-nums">
                {prediction.rateWeek >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5 text-[#c84336]" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5 text-[#228b81]" />
                )}
                <span>
                  {prediction.rateWeek >= 0 ? '+' : ''}
                  {prediction.rateWeek.toFixed(2)} kg/semana
                </span>
              </p>
              {renderSparkline()}
            </div>
          ) : (
            <p className="text-xs font-medium text-[#606772] leading-relaxed">
              Agrega al menos 2 registros en días distintos para calcular tu proyección.
            </p>
          )}
        </div>
      </div>

      {/* Historial de 14 días */}
      <div className="neu-scale-card rounded-[1.75rem] p-4 space-y-2.5">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="text-sm font-semibold text-[#1e2126]">Últimos 14 días</h3>
          <span className="font-instrument text-[11px] font-medium text-[#646a75]">
            {last14.filter((d) => pesos[d] !== undefined).length}/14
          </span>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto px-1 py-1 ios-scroll">
          {last14.map((d) => {
            const w = pesos[d];
            const isSelected = d === activeDate;
            if (w !== undefined) {
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSelectDate(d)}
                  className={`tap-press w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] min-h-[44px] ${
                    isSelected ? 'neu-scale-primary' : 'neu-scale-btn'
                  }`}
                >
                  <span className="font-medium">{formatShortDate(d)}</span>
                  <span
                    className={`font-instrument font-semibold ${
                      isSelected ? 'text-[#62e0d4]' : 'text-[#1e857b]'
                    }`}
                  >
                    {Number(w).toFixed(1)} kg
                  </span>
                </button>
              );
            }

            return (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDate(d)}
                className={`scale-missing-row tap-press w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-semibold min-h-[44px] cursor-pointer ${
                  isSelected ? 'ring-2 ring-[#1e2126] ring-offset-2 ring-offset-[#e6e8ec]' : ''
                }`}
              >
                <span>{formatShortDate(d)}</span>
                <span className="font-instrument text-[11px] tracking-[0.04em]">
                  Sin pesar
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
