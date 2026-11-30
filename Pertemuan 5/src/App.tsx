import { useCallback, useEffect, useState } from 'react';
import { Award, FileText, Pause, Volume2, VolumeX } from 'lucide-react';
import {
  AUDIT_CASES,
  type AjeOption,
  type AnomalyId,
} from './data/auditCases';
import { soundEngine } from './audio/soundEngine';
import {
  DioramaCanvas,
  HERO_CAMERA_POS,
  HERO_CAMERA_TARGET,
  type BurstCommand,
  type CameraCommand,
} from './components/DioramaCanvas';
import { TitleOverlay } from './components/TitleOverlay';
import { BottomControlDock } from './components/BottomControlDock';
import { AuditModal } from './components/AuditModal';
import { PauseModal, VictoryModal } from './components/GameModals';

type GamePhase = 'title' | 'playing' | 'paused' | 'victory';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [activeId, setActiveId] = useState<AnomalyId | null>(null);
  const [modalOpenId, setModalOpenId] = useState<AnomalyId | null>(null);
  const [hoveredId, setHoveredId] = useState<AnomalyId | null>(null);
  const [solvedIds, setSolvedIds] = useState<Set<AnomalyId>>(() => new Set());
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<
    Record<string, { isCorrect: boolean; message: string }>
  >({});
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [muted, setMuted] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand>({
    nonce: 0,
    position: HERO_CAMERA_POS,
    target: HERO_CAMERA_TARGET,
  });
  const [burstCommand, setBurstCommand] = useState<BurstCommand | null>(null);

  const resetCamera = useCallback(() => {
    soundEngine.playCameraSwoosh();
    setActiveId(null);
    setCameraCommand((prev) => ({
      nonce: prev.nonce + 1,
      position: HERO_CAMERA_POS,
      target: HERO_CAMERA_TARGET,
    }));
  }, []);

  const focusAndInspect = useCallback((id: AnomalyId) => {
    const targetCase = AUDIT_CASES.find((c) => c.id === id);
    if (!targetCase) return;
    soundEngine.playSelect();
    setActiveId(id);
    setModalOpenId(id);
    setCameraCommand((prev) => ({
      nonce: prev.nonce + 1,
      position: [
        targetCase.focusTarget[0] + targetCase.cameraOffset[0],
        targetCase.focusTarget[1] + targetCase.cameraOffset[1],
        targetCase.focusTarget[2] + targetCase.cameraOffset[2],
      ],
      target: targetCase.focusTarget,
    }));
  }, []);

  const startAudit = useCallback(() => {
    soundEngine.playSelect();
    setPhase('playing');
    setCameraCommand((prev) => ({
      nonce: prev.nonce + 1,
      position: HERO_CAMERA_POS,
      target: HERO_CAMERA_TARGET,
    }));
  }, []);

  const restartAudit = useCallback(() => {
    soundEngine.playSelect();
    setSolvedIds(new Set());
    setSelectedOptions({});
    setFeedbackMap({});
    setScore(0);
    setMistakes(0);
    setActiveId(null);
    setModalOpenId(null);
    setExplodeAmount(0);
    setPhase('playing');
    setCameraCommand((prev) => ({
      nonce: prev.nonce + 1,
      position: HERO_CAMERA_POS,
      target: HERO_CAMERA_TARGET,
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectOption = useCallback(
    (caseId: AnomalyId, option: AjeOption) => {
      if (solvedIds.has(caseId)) return;

      setSelectedOptions((prev) => ({ ...prev, [caseId]: option.id }));
      setFeedbackMap((prev) => ({
        ...prev,
        [caseId]: { isCorrect: option.isCorrect, message: option.feedback },
      }));

      if (option.isCorrect) {
        soundEngine.playStampSuccess();
        const nextSolved = new Set(solvedIds);
        nextSolved.add(caseId);
        setSolvedIds(nextSolved);
        setScore((s) => s + 250);
        setBurstCommand((prev) => ({
          nonce: (prev?.nonce ?? 0) + 1,
          anomalyId: caseId,
          colorHex: 0x10b981,
        }));

        if (nextSolved.size === AUDIT_CASES.length) {
          window.setTimeout(() => {
            soundEngine.playVictoryFanfare();
            setModalOpenId(null);
            setPhase('victory');
          }, 750);
        }
      } else {
        soundEngine.playErrorBuzz();
        setMistakes((m) => m + 1);
        setScore((s) => Math.max(0, s - 50));
      }
    },
    [solvedIds]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startAudit();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (modalOpenId) {
          setModalOpenId(null);
        } else if (phase === 'playing') {
          setPhase('paused');
        } else if (phase === 'paused') {
          setPhase('playing');
        }
        return;
      }

      if (phase !== 'playing') return;

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetCamera();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setDockCollapsed((c) => !c);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const found = AUDIT_CASES.find((c) => c.hotkey === e.key);
        if (found) {
          e.preventDefault();
          focusAndInspect(found.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, modalOpenId, startAudit, resetCamera, focusAndInspect]);

  const activeModalCase = modalOpenId
    ? AUDIT_CASES.find((c) => c.id === modalOpenId) ?? null
    : null;
  const focusedCase = activeId ? AUDIT_CASES.find((c) => c.id === activeId) ?? null : null;
  const allSolved = solvedIds.size === AUDIT_CASES.length;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#f7f7f5]">
      {/* Isolated Full-Viewport 3D WebGL Diorama */}
      <DioramaCanvas
        phase={phase}
        activeId={activeId}
        solvedIds={solvedIds}
        explodeAmount={explodeAmount}
        cameraCommand={cameraCommand}
        burstCommand={burstCommand}
        onSelectAnomaly={focusAndInspect}
        onHoverAnomaly={setHoveredId}
      />

      {/* Title Screen Shell */}
      {phase === 'title' && <TitleOverlay onStart={startAudit} />}

      {/* Minimal Perimeter HUD (No backdrop-blur, >=85% viewport unobstructed) */}
      {phase !== 'title' && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-4">
          {/* Top-Left Compact Status Cluster */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white/95 px-4 py-2.5 shadow-sm">
            <div className="text-xs font-bold text-zinc-900 whitespace-nowrap">
              PT Nusantara Utama Distribusi
            </div>
            <span className="text-zinc-300" aria-hidden="true">
              |
            </span>
            <div className="font-mono-tabular text-xs font-medium text-zinc-600 whitespace-nowrap">
              Temuan:{' '}
              <span className="font-bold text-zinc-900">
                {solvedIds.size}/{AUDIT_CASES.length}
              </span>
            </div>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <div className="font-mono-tabular text-xs font-medium text-zinc-600 whitespace-nowrap">
              Skor: <span className="font-bold text-zinc-900">{score}</span>
            </div>

            {focusedCase && !modalOpenId && phase === 'playing' && (
              <>
                <span className="text-zinc-300" aria-hidden="true">
                  |
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpenId(focusedCase.id)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Buka {focusedCase.docNumber}</span>
                </button>
              </>
            )}
          </div>

          {/* Top-Right Compact Utility Controls */}
          <div className="pointer-events-auto flex items-center gap-2">
            {allSolved && phase === 'playing' && (
              <button
                type="button"
                onClick={() => setPhase('victory')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-sm transition-colors hover:bg-emerald-100 whitespace-nowrap cursor-pointer"
              >
                <Award className="h-4 w-4" />
                <span>Laporan Audit Final</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleMute}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white/95 text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 cursor-pointer"
              aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
              title={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setPhase(phase === 'paused' ? 'playing' : 'paused')}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white/95 text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 cursor-pointer"
              aria-label="Jeda Audit (Esc)"
              title="Jeda Audit (Esc)"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </header>
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      {phase === 'playing' && (
        <BottomControlDock
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          activeId={activeId}
          hoveredId={hoveredId}
          solvedIds={solvedIds}
          explodeAmount={explodeAmount}
          onChangeExplode={setExplodeAmount}
          onSelectZone={focusAndInspect}
          onResetView={resetCamera}
        />
      )}

      {/* Kertas Kerja Audit Modal */}
      {phase === 'playing' && activeModalCase && (
        <AuditModal
          auditCase={activeModalCase}
          isSolved={solvedIds.has(activeModalCase.id)}
          selectedOptionId={selectedOptions[activeModalCase.id] ?? null}
          lastFeedback={feedbackMap[activeModalCase.id] ?? null}
          onSelectOption={(opt) => handleSelectOption(activeModalCase.id, opt)}
          onClose={() => setModalOpenId(null)}
        />
      )}

      {/* Pause Modal */}
      {phase === 'paused' && (
        <PauseModal
          solvedCount={solvedIds.size}
          score={score}
          onResume={() => setPhase('playing')}
          onRestart={restartAudit}
        />
      )}

      {/* Victory / Laporan Audit Final Modal */}
      {phase === 'victory' && (
        <VictoryModal
          score={score}
          mistakes={mistakes}
          onRestart={restartAudit}
          onInspectDiorama={() => {
            setPhase('playing');
            resetCamera();
          }}
        />
      )}
    </main>
  );
}
