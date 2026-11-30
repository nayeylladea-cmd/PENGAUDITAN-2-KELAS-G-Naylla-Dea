import { CheckCircle2, ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';
import { AUDIT_CASES, type AnomalyId } from '../data/auditCases';

interface BottomControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeId: AnomalyId | null;
  hoveredId: AnomalyId | null;
  solvedIds: Set<AnomalyId>;
  explodeAmount: number;
  onChangeExplode: (value: number) => void;
  onSelectZone: (id: AnomalyId) => void;
  onResetView: () => void;
}

export function BottomControlDock({
  collapsed,
  onToggleCollapse,
  activeId,
  hoveredId,
  solvedIds,
  explodeAmount,
  onChangeExplode,
  onSelectZone,
  onResetView,
}: BottomControlDockProps) {
  const hoveredCase = hoveredId ? AUDIT_CASES.find((c) => c.id === hoveredId) : null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center px-3">
      {/* Subtle Hover Indicator above dock (never blocks 3D center) */}
      {hoveredCase && (
        <div className="mb-2 rounded-lg border border-zinc-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-zinc-800 shadow-sm">
          <span>{hoveredCase.docNumber}</span>
          <span className="mx-1.5 text-zinc-400">·</span>
          <span>{hoveredCase.department}</span>
          <span className="mx-1.5 text-zinc-400">·</span>
          <span className="text-zinc-500">Klik untuk periksa</span>
        </div>
      )}

      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white/95 px-3 py-1 text-xs font-medium text-zinc-700 shadow-sm transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 whitespace-nowrap cursor-pointer"
        aria-expanded={!collapsed}
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Tampilkan Kontrol (H)</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Sembunyikan Kontrol (H)</span>
          </>
        )}
      </button>

      {/* Collapsible Unified Control Dock */}
      <div
        className={`pointer-events-auto w-full max-w-[920px] rounded-xl border border-zinc-200 bg-white/96 p-2.5 shadow-md transition-all duration-200 ${
          collapsed ? 'translate-y-[140%] opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Zone Tabs (4 Anomalies) */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:flex lg:items-center">
            {AUDIT_CASES.map((item) => {
              const isSelected = activeId === item.id;
              const isSolved = solvedIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectZone(item.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-zinc-900 cursor-pointer ${
                    isSelected
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: isSolved ? '#10b981' : item.accentHex }}
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular font-semibold truncate whitespace-nowrap">
                      {item.hotkey}. {item.docNumber}
                    </span>
                  </div>
                  {isSolved && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-emerald-400' : 'text-emerald-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Exploded View Slider + Reset View */}
          <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-2 lg:border-t-0 lg:border-l lg:pl-3 lg:pt-0">
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 whitespace-nowrap">
              <Layers className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
              <span>Bedah Layer</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(explodeAmount * 100)}
                onChange={(e) => onChangeExplode(Number(e.target.value) / 100)}
                className="w-24 accent-zinc-900 cursor-pointer"
                aria-label="Bedah Layer Diorama"
              />
              <span className="font-mono-tabular w-8 text-right text-zinc-500">
                {Math.round(explodeAmount * 100)}%
              </span>
            </label>

            <button
              type="button"
              onClick={onResetView}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors duration-150 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset (R)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
