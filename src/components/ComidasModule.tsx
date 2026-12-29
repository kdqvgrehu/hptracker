import { useState, type FormEvent } from 'react';
import { Check, MessageSquarePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type {
  CatalogMeal,
  CategoryFilter,
  LoggedMeal,
  MealCategory,
} from '../types/tracker';
import { CATEGORY_LABELS, formatShortDate } from '../utils/tracker';

interface ComidasModuleProps {
  activeDate: string;
  mealsToday: LoggedMeal[];
  catalog: CatalogMeal[];
  activeCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  onAddMealToDay: (id: string, comment: string) => void;
  onRemoveMealFromDay: (uid: string) => void;
  onUpdateMealComment: (uid: string, comment: string) => void;
  onCreateCatalogMeal: (name: string, cals: number, category: MealCategory) => void;
  onUpdateCatalogMeal: (id: string, name: string, cals: number, category: MealCategory) => void;
  onDeleteCatalogMeal: (id: string) => void;
  maxCals: number;
  onUpdateMaxCals: (nextMax: number) => void;
}

const FILTER_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'principal', label: 'Principal' },
  { id: 'snack', label: 'Snack' },
  { id: 'bebida', label: 'Bebida' },
];

export function ComidasModule({
  activeDate,
  mealsToday,
  catalog,
  activeCategory,
  onCategoryChange,
  onAddMealToDay,
  onRemoveMealFromDay,
  onUpdateMealComment,
  onCreateCatalogMeal,
  onUpdateCatalogMeal,
  onDeleteCatalogMeal,
  maxCals,
  onUpdateMaxCals,
}: ComidasModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [mealName, setMealName] = useState('');
  const [mealCals, setMealCals] = useState('');
  const [mealCategory, setMealCategory] = useState<MealCategory>('principal');

  // Edición de nota en "Consumido hoy"
  const [editingNoteUid, setEditingNoteUid] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  // Edición inline en "Catálogo rápido"
  const [editingCatalogId, setEditingCatalogId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatCals, setEditCatCals] = useState('');
  const [editCatCategory, setEditCatCategory] = useState<MealCategory>('principal');

  // Edición inline de límite máximo de kcal desde "Estado del plato"
  const [isEditingMaxCals, setIsEditingMaxCals] = useState(false);
  const [maxCalsDraft, setMaxCalsDraft] = useState('');

  const safeMaxCals = Math.max(100, Math.round(Number(maxCals) || 2000));
  const totalCals = mealsToday.reduce((sum, item) => sum + (Number(item.cals) || 0), 0);
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredCatalog = catalog.filter((m) => {
    const matchCat = activeCategory === 'todos' || m.category === activeCategory;
    const matchSearch = !normalizedSearch || m.name.toLowerCase().includes(normalizedSearch);
    return matchCat && matchSearch;
  });

  const platePct = Math.min(1, totalCals / safeMaxCals);
  const r = 74;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - platePct);

  // Gamificación: el plato se ensucia progresivamente según el % del límite configurado
  const ratio = totalCals / safeMaxCals;
  const dirtyLevel =
    totalCals === 0
      ? 0
      : ratio <= 0.35
        ? 1
        : ratio <= 0.65
          ? 2
          : ratio <= 1
            ? 3
            : 4;

  const formattedMaxShort =
    safeMaxCals % 1000 === 0 ? `${safeMaxCals / 1000}k` : `${safeMaxCals}`;

  const dirtyMeta = [
    { label: 'Impecable', tone: 'wood-engraved-muted' },
    { label: 'Con migas', tone: 'wood-engraved-muted' },
    { label: 'Con salsa', tone: 'wood-engraved' },
    { label: 'Muy usado', tone: 'wood-engraved font-semibold' },
    { label: `¡Plato suciazo! (+${formattedMaxShort})`, tone: 'wood-engraved-alert font-bold' },
  ][dirtyLevel];

  const ringColor = dirtyLevel === 4 ? '#c93e30' : '#4a3827';

  const handleAddFromCatalog = (id: string) => {
    onAddMealToDay(id, commentInput.trim());
    setCommentInput('');
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = mealName.trim();
    if (!trimmed) return;
    onCreateCatalogMeal(trimmed, Number(mealCals) || 0, mealCategory);
    setMealName('');
    setMealCals('');
  };

  const startEditNote = (item: LoggedMeal) => {
    setEditingNoteUid(item.uid);
    setEditingNoteText(item.comment || '');
  };

  const saveEditNote = (uid: string) => {
    onUpdateMealComment(uid, editingNoteText.trim());
    setEditingNoteUid(null);
    setEditingNoteText('');
  };

  const cancelEditNote = () => {
    setEditingNoteUid(null);
    setEditingNoteText('');
  };

  const startEditCatalog = (m: CatalogMeal) => {
    setEditingCatalogId(m.id);
    setEditCatName(m.name);
    setEditCatCals(String(m.cals ?? 0));
    setEditCatCategory(m.category);
  };

  const saveEditCatalog = (id: string) => {
    const trimmed = editCatName.trim();
    if (!trimmed) return;
    onUpdateCatalogMeal(id, trimmed, Math.max(0, Number(editCatCals) || 0), editCatCategory);
    setEditingCatalogId(null);
  };

  const cancelEditCatalog = () => {
    setEditingCatalogId(null);
  };

  return (
    <section aria-label="Comidas" className="px-4 pt-3 pb-28 space-y-5">
      {/* Encabezado tallado/grabado directamente en la madera */}
      <div className="px-0.5 pt-1">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-[1.45rem] font-semibold tracking-tight wood-engraved">
            Mesa diaria
          </h2>
          <p className="font-instrument text-[11px] font-medium wood-engraved-muted tabular-nums">
            {formatShortDate(activeDate)} · {mealsToday.length}{' '}
            {mealsToday.length === 1 ? 'plato' : 'platos'}
          </p>
        </div>
      </div>

      {/* Mesa puesta: cubiertos estilo Cutipol (acero cepillado + mango mate) + plato */}
      <div className="flex flex-col items-center gap-3 py-1">
        <div className="flex items-center justify-center gap-2.5 sm:gap-4 w-full">
          {/* Tenedor moderno Cutipol (izquierda) */}
          <svg
            viewBox="0 0 64 260"
            className={`neu-cutlery w-[2.85rem] h-[12.5rem] shrink-0 transition-transform duration-300 ${
              dirtyLevel === 4 ? '-rotate-[4deg] translate-y-1' : '-rotate-[1deg]'
            }`}
            aria-hidden="true"
          >
            <defs>
              {/* Acero inoxidable cepillado con luz cenital-izquierda */}
              <linearGradient id="steelFork" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9fa4ab" />
                <stop offset="18%" stopColor="#eef0f2" />
                <stop offset="38%" stopColor="#ffffff" />
                <stop offset="62%" stopColor="#cfd3d9" />
                <stop offset="86%" stopColor="#a7acb3" />
                <stop offset="100%" stopColor="#7a7f87" />
              </linearGradient>
              <linearGradient id="steelSlot" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6c7179" />
                <stop offset="100%" stopColor="#c9cdd3" />
              </linearGradient>
              {/* Mango cilíndrico matte alabastro/cerámica */}
              <linearGradient id="handleIvory" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#c6bfb4" />
                <stop offset="22%" stopColor="#f7f4ef" />
                <stop offset="44%" stopColor="#ffffff" />
                <stop offset="72%" stopColor="#e6e0d6" />
                <stop offset="100%" stopColor="#afa79a" />
              </linearGradient>
              {/* Collarín metálico de unión (bolster) */}
              <linearGradient id="bolsterRing" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#868b92" />
                <stop offset="30%" stopColor="#f4f5f6" />
                <stop offset="70%" stopColor="#b9bec5" />
                <stop offset="100%" stopColor="#686d74" />
              </linearGradient>
            </defs>

            {/* Cabeza y cuello fino del tenedor en acero */}
            <path
              d="M17 18 C17 13 21.2 13 21.2 18 L21.2 68 C21.2 71.5 24.4 71.5 24.4 68 L24.4 18 C24.4 13 28.4 13 28.4 18 L28.4 68 C28.4 71.5 31.6 71.5 31.6 68 L31.6 18 C31.6 13 35.6 13 35.6 18 L35.6 68 C35.6 71.5 38.8 71.5 38.8 68 L38.8 18 C38.8 13 43 13 43 18 L43 72 C43 90 36.2 98 33.4 109 L33.4 142 L26.6 142 L26.6 109 C23.8 98 17 90 17 72 Z"
              fill="url(#steelFork)"
            />

            {/* Biseles suaves internos de la copa del tenedor */}
            <path
              d="M20 72 C21.5 87 26.5 93 29.2 104 L30.8 104 C33.5 93 38.5 87 40 72 C37 82 32.5 87 30 87 C27.5 87 23 82 20 72 Z"
              fill="url(#steelSlot)"
              opacity="0.38"
            />
            {/* Destello metálico en el cuello */}
            <rect x="28.3" y="106" width="1.6" height="34" rx="0.8" fill="rgba(255,255,255,0.85)" />
            {/* Sutiles reflejos en cada diente */}
            <rect x="18.2" y="19" width="1.1" height="48" rx="0.5" fill="rgba(255,255,255,0.75)" />
            <rect x="25.5" y="19" width="1.1" height="48" rx="0.5" fill="rgba(255,255,255,0.8)" />
            <rect x="32.7" y="19" width="1.1" height="48" rx="0.5" fill="rgba(255,255,255,0.75)" />
            <rect x="39.8" y="19" width="1.1" height="48" rx="0.5" fill="rgba(255,255,255,0.65)" />

            {/* Collarín metálico de precisión */}
            <rect x="25.6" y="139.5" width="8.8" height="5" rx="2" fill="url(#bolsterRing)" />

            {/* Mango esbelto y cónico mate alabastro (Cutipol / escandinavo) */}
            <path
              d="M25.6 144.5 L34.4 144.5 L36.8 232 C37.2 241.5 34.4 247 30 247 C25.6 247 22.8 241.5 23.2 232 Z"
              fill="url(#handleIvory)"
            />
            {/* Brillo especular longitudinal sobre el mango */}
            <path
              d="M27.8 148 L26.2 232 C26.1 236.5 26.8 240.5 28 242"
              fill="none"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Sutil remate inferior */}
            <ellipse cx="30" cy="242" rx="4.2" ry="1.8" fill="rgba(140,130,116,0.16)" />

            {/* Salsa sutil en los dientes si el plato está muy usado */}
            {dirtyLevel >= 3 && (
              <g className="plate-dirt-layer" opacity={dirtyLevel === 4 ? 0.92 : 0.45}>
                <ellipse cx="20.5" cy="30" rx="3.8" ry="11" fill="#9f2f1f" opacity="0.68" />
                <ellipse cx="34.5" cy="24" rx="4.4" ry="9" fill="#6f3e19" opacity="0.6" />
                <circle cx="29" cy="48" r="3.2" fill="#c77b24" opacity="0.58" />
              </g>
            )}
          </svg>

          {/* Plato de cerámica alabastro mate con capas progresivas de suciedad */}
          <div className="modern-plate relative w-[13.25rem] h-[13.25rem] shrink-0 rounded-full p-4 flex items-center justify-center overflow-hidden">
            {/* Capa SVG orgánica de suciedad / salsa / migas en el borde del plato */}
            <svg
              viewBox="0 0 220 220"
              className="pointer-events-none absolute inset-0 w-full h-full z-[1]"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="sauceTomato" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#9f2f1f" stopOpacity="0.88" />
                  <stop offset="70%" stopColor="#b84227" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#c45635" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="sauceBrown" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#5e3416" stopOpacity="0.85" />
                  <stop offset="68%" stopColor="#7c491f" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#8c5a2b" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="oilGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#c9912a" stopOpacity="0.62" />
                  <stop offset="72%" stopColor="#d9a43d" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#e2b453" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Nivel 1 (1–700 kcal): unas miguitas y gotita mínima de aceite */}
              <g className="plate-dirt-layer" opacity={dirtyLevel >= 1 ? 1 : 0}>
                <ellipse cx="44" cy="70" rx="11" ry="7" fill="url(#oilGlow)" />
                <circle cx="176" cy="148" r="2.2" fill="#8f6333" opacity="0.65" />
                <circle cx="164" cy="162" r="1.7" fill="#6b4420" opacity="0.6" />
                <circle cx="55" cy="168" r="2" fill="#9c6c39" opacity="0.55" />
                <circle cx="168" cy="56" r="1.8" fill="#7c5228" opacity="0.5" />
              </g>

              {/* Nivel 2 (701–1300 kcal): manchitas de salsa y especias en el borde */}
              <g className="plate-dirt-layer" opacity={dirtyLevel >= 2 ? 1 : 0}>
                <ellipse
                  cx="36"
                  cy="128"
                  rx="20"
                  ry="12"
                  transform="rotate(-24 36 128)"
                  fill="url(#sauceTomato)"
                  opacity="0.55"
                />
                <ellipse
                  cx="178"
                  cy="76"
                  rx="18"
                  ry="10"
                  transform="rotate(32 178 76)"
                  fill="url(#oilGlow)"
                  opacity="0.72"
                />
                <circle cx="182" cy="112" r="2.4" fill="#4f3318" opacity="0.6" />
                <circle cx="48" cy="48" r="2.3" fill="#3a4a24" opacity="0.62" />
                <circle cx="144" cy="30" r="1.9" fill="#593618" opacity="0.55" />
                <circle cx="76" cy="186" r="2.1" fill="#3a4a24" opacity="0.58" />
                <circle cx="152" cy="178" r="2.6" fill="#994324" opacity="0.5" />
              </g>

              {/* Nivel 3 (1301–2000 kcal): brochazos de salsa y migas marcadas */}
              <g className="plate-dirt-layer" opacity={dirtyLevel >= 3 ? 1 : 0}>
                <path
                  d="M28 84 Q18 118 38 152 Q52 170 46 144 Q32 118 44 88 Z"
                  fill="url(#sauceTomato)"
                  opacity="0.78"
                />
                <ellipse
                  cx="178"
                  cy="142"
                  rx="26"
                  ry="16"
                  transform="rotate(-38 178 142)"
                  fill="url(#sauceBrown)"
                  opacity="0.72"
                />
                <ellipse
                  cx="106"
                  cy="24"
                  rx="28"
                  ry="13"
                  transform="rotate(-8 106 24)"
                  fill="url(#oilGlow)"
                  opacity="0.75"
                />
                <ellipse cx="142" cy="192" rx="19" ry="11" fill="url(#sauceTomato)" opacity="0.58" />
                <circle cx="192" cy="96" r="3" fill="#6b3416" opacity="0.72" />
                <circle cx="28" cy="146" r="2.8" fill="#5e2a12" opacity="0.7" />
                <circle cx="88" cy="196" r="3.2" fill="#824d22" opacity="0.65" />
                <circle cx="132" cy="22" r="2.7" fill="#3f4d24" opacity="0.68" />
                <circle cx="64" cy="36" r="2.4" fill="#5b2c12" opacity="0.65" />
              </g>

              {/* Nivel 4 (> 2000 kcal): ¡SUCIAZO MAL! salsas encimadas, rayas y migas por todo el borde */}
              <g className="plate-dirt-layer" opacity={dirtyLevel >= 4 ? 1 : 0}>
                <ellipse
                  cx="110"
                  cy="22"
                  rx="44"
                  ry="19"
                  transform="rotate(5 110 22)"
                  fill="url(#sauceTomato)"
                  opacity="0.92"
                />
                <ellipse
                  cx="192"
                  cy="110"
                  rx="24"
                  ry="42"
                  transform="rotate(8 192 110)"
                  fill="url(#sauceBrown)"
                  opacity="0.88"
                />
                <ellipse
                  cx="34"
                  cy="128"
                  rx="26"
                  ry="40"
                  transform="rotate(-14 34 128)"
                  fill="url(#sauceBrown)"
                  opacity="0.85"
                />
                <ellipse
                  cx="98"
                  cy="196"
                  rx="48"
                  ry="20"
                  transform="rotate(-4 98 196)"
                  fill="url(#sauceTomato)"
                  opacity="0.9"
                />
                <ellipse
                  cx="166"
                  cy="48"
                  rx="28"
                  ry="18"
                  transform="rotate(34 166 48)"
                  fill="url(#oilGlow)"
                  opacity="0.9"
                />
                <ellipse
                  cx="52"
                  cy="54"
                  rx="24"
                  ry="15"
                  transform="rotate(-36 52 54)"
                  fill="url(#sauceTomato)"
                  opacity="0.78"
                />
                {/* Salpicaduras y migas densas */}
                <circle cx="152" cy="18" r="4" fill="#8e281a" opacity="0.82" />
                <circle cx="176" cy="64" r="4.5" fill="#4f270f" opacity="0.85" />
                <circle cx="196" cy="156" r="5" fill="#992d1e" opacity="0.8" />
                <circle cx="164" cy="186" r="4.2" fill="#5e3416" opacity="0.82" />
                <circle cx="68" cy="188" r="4.6" fill="#703816" opacity="0.8" />
                <circle cx="24" cy="100" r="3.8" fill="#8a2c1c" opacity="0.84" />
                <circle cx="44" cy="164" r="3.5" fill="#4f280e" opacity="0.78" />
                <circle cx="76" cy="24" r="3.3" fill="#593312" opacity="0.76" />
                <circle cx="198" cy="82" r="2.6" fill="#3a4c21" opacity="0.82" />
                <circle cx="22" cy="138" r="2.8" fill="#2e3b18" opacity="0.82" />
                <circle cx="122" cy="202" r="2.9" fill="#3a4c21" opacity="0.8" />
                <circle cx="88" cy="16" r="2.4" fill="#2d3a18" opacity="0.8" />
                {/* Pequeñas rayas de salsa */}
                <path
                  d="M42 40 Q72 18 112 28"
                  fill="none"
                  stroke="#7e2819"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.48"
                />
                <path
                  d="M180 154 Q146 198 100 190"
                  fill="none"
                  stroke="#5e3214"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  opacity="0.46"
                />
              </g>
            </svg>

            <div className="modern-plate-well relative z-[2] w-full h-full rounded-full flex flex-col items-center justify-center text-center px-3">
              {/* Un halo sutil dentro del pozo si se pasó de 2k */}
              {dirtyLevel === 4 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full opacity-55"
                  style={{
                    background:
                      'radial-gradient(circle at 20% 24%, rgba(168,62,36,0.22) 0%, transparent 40%), radial-gradient(circle at 84% 78%, rgba(112,62,24,0.24) 0%, transparent 42%)',
                  }}
                />
              )}

              <svg
                viewBox="0 0 168 168"
                className="pointer-events-none absolute inset-0 w-full h-full -rotate-90 p-1.5"
                aria-hidden="true"
              >
                <circle
                  cx="84"
                  cy="84"
                  r={r}
                  fill="none"
                  stroke="rgba(68, 54, 38, 0.12)"
                  strokeWidth="3.5"
                />
                {totalCals > 0 && (
                  <circle
                    cx="84"
                    cy="84"
                    r={r}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth={dirtyLevel === 4 ? '4' : '3.5'}
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
                  />
                )}
              </svg>

              <span className="relative text-[11px] font-medium text-[#7e7264]">Calorías</span>
              <p
                className={`relative font-display text-[3.15rem] font-semibold leading-none mt-0.5 ${
                  dirtyLevel === 4 ? 'text-[#8c271c]' : 'text-[#1e1812]'
                }`}
              >
                {totalCals}
              </p>
              <span className="relative font-instrument text-[10px] font-medium text-[#8a7d6d] mt-1">
                kcal
              </span>
            </div>
          </div>

          {/* Cuchillo moderno Cutipol (derecha) */}
          <svg
            viewBox="0 0 64 260"
            className={`neu-cutlery w-[2.85rem] h-[12.5rem] shrink-0 transition-transform duration-300 ${
              dirtyLevel === 4 ? 'rotate-[4deg] translate-y-1' : 'rotate-[1deg]'
            }`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="steelBlade" x1="0" y1="0" x2="1" y2="0.06">
                <stop offset="0%" stopColor="#9aa0a8" />
                <stop offset="22%" stopColor="#f3f4f6" />
                <stop offset="42%" stopColor="#ffffff" />
                <stop offset="56%" stopColor="#d2d6dc" />
                <stop offset="85%" stopColor="#b2b7be" />
                <stop offset="100%" stopColor="#7a7f87" />
              </linearGradient>
              <linearGradient id="bladeEdge" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#c7cbd2" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="knifeHandleIvory" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#c6bfb4" />
                <stop offset="22%" stopColor="#f7f4ef" />
                <stop offset="44%" stopColor="#ffffff" />
                <stop offset="72%" stopColor="#e6e0d6" />
                <stop offset="100%" stopColor="#afa79a" />
              </linearGradient>
              <linearGradient id="knifeBolster" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#868b92" />
                <stop offset="30%" stopColor="#f4f5f6" />
                <stop offset="70%" stopColor="#b9bec5" />
                <stop offset="100%" stopColor="#686d74" />
              </linearGradient>
            </defs>

            {/* Hoja estilizada de cuchillo de mesa moderno (curva suave hacia el plato) */}
            <path
              d="M36 14 C25.5 22 21 56 22 104 L24.5 141 L37.5 141 L39 102 C39.6 64 40 24 36 14 Z"
              fill="url(#steelBlade)"
            />
            {/* Bisel luminoso del filo izquierdo */}
            <path
              d="M33.2 21 C26.2 31 23.4 61 24.5 104 L25.6 138 L29.2 138 L28 104 C27 65 29.2 35 34.8 24 Z"
              fill="url(#bladeEdge)"
            />
            {/* Línea de lomo pulido */}
            <path
              d="M35.8 18 C38.2 34 38.4 68 37.2 138"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Collarín metálico de precisión */}
            <rect x="24" y="139.5" width="14" height="5" rx="2.2" fill="url(#knifeBolster)" />

            {/* Mango esbelto y cónico mate alabastro a juego con el tenedor */}
            <path
              d="M25.2 144.5 L36.8 144.5 L38.6 232 C38.9 241.5 35.8 247 31 247 C26.2 247 23.1 241.5 23.4 232 Z"
              fill="url(#knifeHandleIvory)"
            />
            <path
              d="M27.8 148 L26.2 232 C26.1 236.5 26.8 240.5 28 242"
              fill="none"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <ellipse cx="31" cy="242" rx="4.4" ry="1.8" fill="rgba(140,130,116,0.16)" />

            {/* Salsa sutil en el filo si el plato está muy cargado */}
            {dirtyLevel >= 3 && (
              <g className="plate-dirt-layer" opacity={dirtyLevel === 4 ? 0.92 : 0.45}>
                <ellipse
                  cx="26.5"
                  cy="64"
                  rx="4.4"
                  ry="20"
                  transform="rotate(-3 26.5 64)"
                  fill="#9d351e"
                  opacity="0.65"
                />
                <circle cx="29" cy="96" r="3.4" fill="#6b3b16" opacity="0.58" />
              </g>
            )}
          </svg>
        </div>

        {/* Estado grabado directamente en la madera — tocable para cambiar el límite de kcal */}
        <button
          type="button"
          onClick={() => {
            if (isEditingMaxCals) {
              setIsEditingMaxCals(false);
            } else {
              setMaxCalsDraft(String(safeMaxCals));
              setIsEditingMaxCals(true);
            }
          }}
          aria-expanded={isEditingMaxCals}
          title="Toca para modificar el máximo de kcal"
          className={`tap-press inline-flex items-center gap-1.5 text-xs tracking-wide tabular-nums cursor-pointer px-2.5 py-1 rounded-xl ${dirtyMeta.tone}`}
        >
          <span>
            Estado del plato · {dirtyMeta.label} · máx {safeMaxCals}
          </span>
          <Pencil className="w-3 h-3 opacity-75 shrink-0" />
        </button>

        {isEditingMaxCals && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(maxCalsDraft);
              if (!Number.isFinite(parsed) || parsed < 100) return;
              onUpdateMaxCals(parsed);
              setIsEditingMaxCals(false);
            }}
            className="neu-warm-card rounded-2xl p-3 flex items-center gap-2 w-full max-w-[300px]"
          >
            <input
              type="number"
              min="100"
              step="50"
              autoFocus
              required
              value={maxCalsDraft}
              onChange={(e) => setMaxCalsDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setIsEditingMaxCals(false);
              }}
              placeholder="2000"
              aria-label="Límite máximo de kcal diarias"
              className="neu-warm-well font-instrument flex-1 min-w-0 text-xs px-3 py-2 rounded-xl text-center focus:outline-none"
            />
            <span className="text-[11px] font-medium text-[#6b5d4e] shrink-0">kcal</span>
            <button
              type="submit"
              className="neu-espresso-btn tap-press px-3 py-2 rounded-xl text-[11px] font-semibold flex items-center gap-1 min-h-[34px] shrink-0"
            >
              <Check className="w-3 h-3" />
              <span>OK</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditingMaxCals(false)}
              aria-label="Cancelar"
              className="neu-warm-btn tap-press w-8 h-8 rounded-xl flex items-center justify-center text-[#6b5d4e] shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>

      {/* Consumido hoy — tarjeta cerámica neumórfica opaca */}
      <div className="neu-warm-card rounded-[1.75rem] p-4 space-y-3">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="text-sm font-semibold text-[#231d17]">Consumido hoy</h3>
          <span className="font-instrument text-[11px] font-medium text-[#746656]">
            {totalCals} kcal
          </span>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto px-1 py-1 ios-scroll">
          {mealsToday.length === 0 ? (
            <p className="text-xs text-[#7c6f5f] text-center py-4">
              Sin comidas registradas este día.
            </p>
          ) : (
            mealsToday.map((item) => {
              const isEditingNote = editingNoteUid === item.uid;
              return (
                <div
                  key={item.uid}
                  className="neu-warm-item px-3.5 py-2.5 rounded-2xl space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => (isEditingNote ? cancelEditNote() : startEditNote(item))}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                      aria-label={`Editar nota de ${item.name}`}
                    >
                      <p className="text-[13px] font-semibold text-[#1f1913] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#736656] tabular-nums">
                        {CATEGORY_LABELS[item.category]} · {item.cals || 0} kcal
                      </p>
                      {item.comment ? (
                        <p className="text-[11px] text-[#5e4d3b] italic mt-0.5 break-words">
                          “{item.comment}”
                        </p>
                      ) : !isEditingNote ? (
                        <p className="text-[10px] text-[#9b8d7d] mt-0.5">
                          + Agregar nota
                        </p>
                      ) : null}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => (isEditingNote ? cancelEditNote() : startEditNote(item))}
                        aria-label={item.comment ? `Editar nota de ${item.name}` : `Agregar nota a ${item.name}`}
                        title={item.comment ? 'Editar nota' : 'Agregar nota'}
                        className={`tap-press w-8 h-8 rounded-full flex items-center justify-center ${
                          isEditingNote
                            ? 'neu-espresso-btn'
                            : 'neu-warm-btn text-[#5e4d3b]'
                        }`}
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveMealFromDay(item.uid)}
                        aria-label={`Eliminar ${item.name}`}
                        className="neu-warm-btn tap-press w-8 h-8 rounded-full flex items-center justify-center text-[#b83d30]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditingNote && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveEditNote(item.uid);
                      }}
                      className="space-y-2 pt-0.5"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') cancelEditNote();
                        }}
                        placeholder="Ej. lo comí por ansiedad, salí a la calle, con mucho aceite..."
                        aria-label={`Nota para ${item.name}`}
                        className="neu-warm-well w-full text-xs px-3 py-2 rounded-xl focus:outline-none"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={cancelEditNote}
                          className="neu-warm-btn tap-press px-3 py-1.5 rounded-xl text-[11px] font-semibold text-[#6b5d4e] min-h-[32px]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="neu-espresso-btn tap-press px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 min-h-[32px]"
                        >
                          <Check className="w-3 h-3" />
                          <span>Guardar</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Selector de categoría neumórfico tallado */}
      <div
        className="neu-warm-segmented rounded-2xl p-1.5 grid grid-cols-4 gap-1.5"
        role="group"
        aria-label="Filtrar categoría"
      >
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeCategory === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onCategoryChange(opt.id)}
              className={`tap-press rounded-xl py-2 text-xs font-semibold min-h-[40px] cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-b from-[#f5efe6] to-[#e4dbd0] text-[#211b15] shadow-[0_3px_8px_rgba(18,10,4,0.42),inset_0_1px_0_rgba(255,255,255,0.92)]'
                  : 'text-[#e8d9c4]/85 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Catálogo rápido */}
      <div className="neu-warm-card rounded-[1.75rem] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#231d17]">Catálogo rápido</h3>
          <div className="relative w-36">
            <Search
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#807362] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar"
              aria-label="Buscar comida en el catálogo"
              className="neu-warm-well w-full text-xs pl-8 pr-3 py-2 rounded-xl focus:outline-none"
            />
          </div>
        </div>

        <input
          type="text"
          value={commentInput}
          onChange={(e) => setCommentInput(e.target.value)}
          placeholder="Nota opcional (ej. sin arroz, doble porción)"
          aria-label="Comentario opcional al agregar"
          className="neu-warm-well w-full text-xs px-3 py-2.5 rounded-xl focus:outline-none"
        />

        <div className="space-y-2 max-h-64 overflow-y-auto px-1 py-1 ios-scroll">
          {filteredCatalog.length === 0 ? (
            <p className="text-xs text-[#7c6f5f] text-center py-3">
              No hay platillos en el catálogo todavía.
            </p>
          ) : (
            filteredCatalog.map((m) => {
              const isEditing = editingCatalogId === m.id;
              return (
                <div
                  key={m.id}
                  className="neu-warm-item px-3.5 py-2.5 rounded-2xl"
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveEditCatalog(m.id);
                      }}
                      className="space-y-2"
                    >
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          autoFocus
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') cancelEditCatalog();
                          }}
                          placeholder="Nombre del platillo"
                          aria-label="Editar nombre del platillo"
                          className="neu-warm-well flex-1 min-w-0 text-xs px-3 py-2 rounded-xl focus:outline-none"
                        />
                        <input
                          type="number"
                          min="0"
                          value={editCatCals}
                          onChange={(e) => setEditCatCals(e.target.value)}
                          placeholder="kcal"
                          aria-label="Editar calorías"
                          className="neu-warm-well font-instrument w-20 text-xs px-2.5 py-2 rounded-xl text-right focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={editCatCategory}
                          onChange={(e) => setEditCatCategory(e.target.value as MealCategory)}
                          aria-label="Editar categoría del platillo"
                          className="neu-warm-well flex-1 min-w-0 text-xs px-2.5 py-2 rounded-xl focus:outline-none"
                        >
                          <option value="principal">Principal</option>
                          <option value="snack">Snack</option>
                          <option value="bebida">Bebida</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCatalogMeal(m.id);
                            setEditingCatalogId(null);
                          }}
                          aria-label={`Eliminar ${m.name} del catálogo`}
                          title="Eliminar del catálogo"
                          className="neu-warm-btn tap-press w-9 h-9 rounded-xl flex items-center justify-center text-[#b83d30] shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={cancelEditCatalog}
                          className="neu-warm-btn tap-press px-3 py-1.5 rounded-xl text-[11px] font-semibold text-[#6b5d4e] min-h-[32px]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="neu-espresso-btn tap-press px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 min-h-[32px]"
                        >
                          <Check className="w-3 h-3" />
                          <span>Guardar</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#1f1913] truncate">{m.name}</p>
                        <p className="text-[11px] text-[#736656] tabular-nums">
                          {CATEGORY_LABELS[m.category]} · {m.cals || 0} kcal
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditCatalog(m)}
                          aria-label={`Editar ${m.name}`}
                          title="Editar platillo"
                          className="neu-warm-btn tap-press w-9 h-9 rounded-xl flex items-center justify-center text-[#5e4d3b]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddFromCatalog(m.id)}
                          className="neu-espresso-btn tap-press px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 min-h-[38px]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Agregar</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Nuevo platillo */}
      <form onSubmit={handleFormSubmit} className="neu-warm-card rounded-[1.75rem] p-4 space-y-2.5">
        <h3 className="text-sm font-semibold text-[#231d17]">Nuevo platillo</h3>
        <div className="flex gap-2">
          <input
            type="text"
            required
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            placeholder="Nombre (ej. Pollo a la plancha)"
            aria-label="Nombre del platillo"
            className="neu-warm-well flex-1 min-w-0 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={mealCals}
            onChange={(e) => setMealCals(e.target.value)}
            placeholder="kcal"
            aria-label="Calorías"
            className="neu-warm-well font-instrument w-20 text-xs px-2.5 py-2.5 rounded-xl text-right focus:outline-none"
          />
        </div>
        <div className="flex gap-2 items-center">
          <select
            value={mealCategory}
            onChange={(e) => setMealCategory(e.target.value as MealCategory)}
            aria-label="Categoría del platillo"
            className="neu-warm-well flex-1 text-xs px-3 py-2.5 rounded-xl focus:outline-none"
          >
            <option value="principal">Plato principal</option>
            <option value="snack">Snack</option>
            <option value="bebida">Bebida</option>
          </select>
          <button
            type="submit"
            className="neu-espresso-btn tap-press px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[42px]"
          >
            Guardar
          </button>
        </div>
      </form>
    </section>
  );
}
