import { Award, Play, RotateCcw } from 'lucide-react';
import { AUDIT_CASES, formatRupiah } from '../data/auditCases';

interface PauseModalProps {
  solvedCount: number;
  score: number;
  onResume: () => void;
  onRestart: () => void;
}

export function PauseModal({ solvedCount, score, onResume, onRestart }: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-zinc-950/35 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-zinc-900">Audit Dijeda</h2>
        <p className="mt-1.5 text-sm text-zinc-600">
          Progres sementara: <span className="font-mono-tabular font-semibold">{solvedCount}/4</span>{' '}
          temuan terverifikasi · Skor <span className="font-mono-tabular font-semibold">{score}</span>
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>Lanjutkan Audit</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Ulangi Dari Awal</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryModalProps {
  score: number;
  mistakes: number;
  onRestart: () => void;
  onInspectDiorama: () => void;
}

export function VictoryModal({
  score,
  mistakes,
  onRestart,
  onInspectDiorama,
}: VictoryModalProps) {
  const netSalesImpact = AUDIT_CASES.reduce((acc, c) => acc + c.salesImpact, 0);
  const netArImpact = AUDIT_CASES.reduce((acc, c) => acc + c.arImpact, 0);
  const accuracy = Math.max(25, Math.round((4 / (4 + mistakes)) * 100));

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-zinc-950/35 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        <div className="flex items-center gap-3 border-b border-zinc-200 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-700">Laporan Audit Final · FY 2023</p>
            <h2 className="text-lg font-bold text-zinc-900">
              Seluruh Temuan Siklus Penjualan Selesai
            </h2>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <div className="text-xs text-zinc-500">Skor Audit</div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-zinc-900">{score}</div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <div className="text-xs text-zinc-500">Akurasi Jurnal</div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-zinc-900">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <div className="text-xs text-zinc-500">Koreksi Penjualan</div>
            <div className="font-mono-tabular mt-1 text-sm font-bold text-red-700">
              {formatRupiah(netSalesImpact)}
            </div>
          </div>
        </div>

        {/* Posting Schedule */}
        <div className="mt-4 rounded-xl border border-zinc-200">
          <div className="border-b border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-700">
            Ikhtisar Jurnal Penyesuaian (AJE) Terposting
          </div>
          <div className="divide-y divide-zinc-100">
            {AUDIT_CASES.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-zinc-900">
                    {item.ajeCode} · {item.docNumber} ({item.customerName})
                  </div>
                  <div className="text-zinc-500 truncate">{item.resolutionNote}</div>
                </div>
                <div className="font-mono-tabular font-semibold text-zinc-900 shrink-0">
                  {formatRupiah(item.adjustmentValue)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-bold text-zinc-900">
            <span>Dampak Bersih Piutang Usaha (Net AR)</span>
            <span className="font-mono-tabular text-red-700">{formatRupiah(netArImpact)}</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onInspectDiorama}
            className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 cursor-pointer"
          >
            Lihat Diorama 3D
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Audit Ulang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
