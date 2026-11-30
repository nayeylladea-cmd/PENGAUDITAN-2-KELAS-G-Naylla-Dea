import { ArrowRight } from 'lucide-react';

interface TitleOverlayProps {
  onStart: () => void;
}

export function TitleOverlay({ onStart }: TitleOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10">
      {/* Top-Left Bespoke Inline SVG Title Lockup over calm negative space */}
      <div className="pointer-events-auto max-w-lg rounded-2xl border border-zinc-200 bg-white/95 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="2" width="36" height="36" rx="8" fill="#18181b" />
            <path d="M10 26L20 31L30 26V14L20 9L10 14V26Z" fill="#f7f7f5" stroke="#18181b" strokeWidth="1.5" />
            <path d="M10 14L20 19L30 14" stroke="#18181b" strokeWidth="1.5" />
            <path d="M20 19V31" stroke="#18181b" strokeWidth="1.5" />
            <circle cx="29" cy="11" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
          <div>
            <p className="text-xs font-medium text-zinc-500">
              Simulasi Audit Siklus Penjualan · FY 2023
            </p>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">
              PT Nusantara Utama Distribusi
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-zinc-600 text-balance">
          Inspeksi diorama 3D gudang, kredit, dan penagihan untuk menemukan empat salah saji material
          serta menyusun Jurnal Penyesuaian (AJE) sesuai Standar Audit.
        </p>

        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Mulai Audit</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs text-zinc-500 whitespace-nowrap">
            Tekan Enter atau klik Mulai
          </span>
        </div>
      </div>

      {/* Bottom Flat Control Hint Line */}
      <div className="flex justify-center">
        <div className="rounded-lg border border-zinc-200 bg-white/95 px-4 py-2 text-xs font-medium text-zinc-600 shadow-sm whitespace-nowrap">
          Klik Objek 3D · Seret Putar Kamera · Gulir Zoom · 1–4 Pilih Zona · R Reset Tampilan
        </div>
      </div>
    </div>
  );
}
