import { CheckCircle2, FileSearch, X } from 'lucide-react';
import { formatRupiah, type AjeOption, type AuditCase } from '../data/auditCases';

interface AuditModalProps {
  auditCase: AuditCase;
  isSolved: boolean;
  selectedOptionId: string | null;
  lastFeedback: { isCorrect: boolean; message: string } | null;
  onSelectOption: (option: AjeOption) => void;
  onClose: () => void;
}

export function AuditModal({
  auditCase,
  isSolved,
  selectedOptionId,
  lastFeedback,
  onSelectOption,
  onClose,
}: AuditModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-zinc-950/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-modal-title"
    >
      <div className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-mono-tabular font-semibold text-zinc-800">
                {auditCase.docNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{auditCase.department}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-zinc-700">{auditCase.categoryLabel}</span>
            </div>
            <h2 id="audit-modal-title" className="mt-1 text-lg font-bold text-zinc-900">
              {auditCase.customerName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 cursor-pointer"
            aria-label="Tutup Kertas Kerja"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Evidence Dossier */}
        <div className="mt-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
            <FileSearch className="h-4 w-4 text-zinc-500" />
            <span>{auditCase.evidenceTitle}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-zinc-700">{auditCase.summary}</p>

          <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
            {auditCase.evidenceItems.map((ev) => (
              <div key={ev.label}>
                <div className="text-[11px] font-medium text-zinc-500">{ev.label}</div>
                <div className="font-mono-tabular mt-0.5 text-xs font-semibold text-zinc-900">
                  {ev.value}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 text-xs text-zinc-500">
            Rujukan Standar: <span className="font-medium text-zinc-700">{auditCase.auditStandard}</span>
          </div>
        </div>

        {/* AJE Selection */}
        <div className="mt-5 border-t border-zinc-200 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900">
              Pilih Jurnal Penyesuaian ({auditCase.ajeCode})
            </h3>
            {isSolved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Terverifikasi</span>
              </span>
            )}
          </div>

          <div className="mt-3 space-y-2.5">
            {auditCase.ajeOptions.map((option) => {
              const isChosen = selectedOptionId === option.id;
              const showCorrect = isSolved && option.isCorrect;
              const showWrong = isChosen && !option.isCorrect;

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isSolved}
                  onClick={() => onSelectOption(option)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-zinc-900 ${
                    showCorrect
                      ? 'border-emerald-600 bg-emerald-50'
                      : showWrong
                        ? 'border-red-400 bg-red-50'
                        : 'border-zinc-200 bg-white hover:border-zinc-400 hover:bg-zinc-50'
                  } ${isSolved ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900">{option.label}</span>
                    <span className="font-mono-tabular text-xs font-bold text-zinc-900">
                      {formatRupiah(option.amount)}
                    </span>
                  </div>
                  <div className="font-mono-tabular mt-2 grid grid-cols-2 gap-2 text-xs text-zinc-700">
                    <div>
                      <span className="text-zinc-400">Dr: </span>
                      <span className="font-medium">{option.debit}</span>
                    </div>
                    <div>
                      <span className="text-zinc-400">Cr: </span>
                      <span className="font-medium">{option.credit}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {lastFeedback && (
            <div
              className={`mt-3 rounded-xl border p-3 text-xs leading-relaxed ${
                lastFeedback.isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {lastFeedback.message}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 cursor-pointer"
          >
            {isSolved ? 'Lanjut ke Diorama' : 'Tutup Sementara'}
          </button>
        </div>
      </div>
    </div>
  );
}
